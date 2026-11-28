import mongoose from 'mongoose';
import Form from '../models/Form.js';
import Response from '../models/Response.js';
import Parameter from '../models/Parameter.js';
import { v4 as uuidv4 } from 'uuid';
import { collectSubmissionMetadata } from '../services/locationService.js';
import { redisGet, redisSet, redisDel } from '../config/redis.js';

// In-memory cache for analytics with TTL
const analyticsMemoryCache = new Map();
const ANALYTICS_CACHE_TTL = 45 * 1000; // 45 seconds

export const invalidateAnalyticsCache = async (formId) => {
  if (!formId) return;
  const formIdStr = String(formId);
  for (const key of analyticsMemoryCache.keys()) {
    if (key.includes(formIdStr)) {
      analyticsMemoryCache.delete(key);
    }
  }
  try {
    await redisDel(`analytics:form:*:${formIdStr}:*`);
    await redisDel(`analytics:form:${formIdStr}:*`);
  } catch (e) {}
};

const ALLOWED_FILE_TYPES = ['image', 'pdf', 'excel'];

const applyPopulate = (query, populateOptions) => {
  if (!populateOptions) {
    return query;
  }

  let populatedQuery = query;

  if (Array.isArray(populateOptions)) {
    populateOptions.forEach((option) => {
      populatedQuery = populatedQuery.populate(option);
    });
  } else {
    populatedQuery = populatedQuery.populate(populateOptions);
  }

  return populatedQuery;
};

const findFormByIdentifier = async (identifier, populateOptions) => {
  let formQuery = applyPopulate(Form.findOne({ id: identifier }), populateOptions);
  let form = await formQuery;

  if (!form && mongoose.Types.ObjectId.isValid(identifier)) {
    formQuery = applyPopulate(Form.findById(identifier), populateOptions);
    form = await formQuery;
  }

  return form;
};

class SectionWeightageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'SectionWeightageError';
  }
}

const WEIGHTAGE_TOLERANCE = 0.01;

const normalizeSectionWeightage = (sections) => {
  if (!Array.isArray(sections)) {
    return 0;
  }

  let total = 0;

  sections.forEach((section, index) => {
    if (!section) {
      return;
    }

    const weightValue = section.weightage ?? 0;
    const weightage = Number(weightValue);

    if (Number.isNaN(weightage)) {
      throw new SectionWeightageError(
        `Section "${section.title || section.id}" has an invalid weightage value: ${weightValue}`
      );
    }

    if (weightage < 0 || weightage > 100) {
      throw new SectionWeightageError(
        `Section "${section.title || section.id}" must have a weightage between 0 and 100. Received: ${weightage}`
      );
    }

    section.weightage = weightage;
    total += weightage;
  });

  if (total > 0 && Math.abs(total - 100) > WEIGHTAGE_TOLERANCE) {
    throw new SectionWeightageError(
      `Section weightage must add up to 100%. Current total: ${total.toFixed(2)}%`
    );
  }

  return total;
};

const extractHierarchyOverridesFromSections = (sections) => {
  const overrides = {};
  if (!Array.isArray(sections)) return overrides;

  const processQuestion = (q) => {
    if (q.id && (q.type || q.customHierarchy || q.selectedHierarchyValues)) {
      overrides[q.id] = {
        ...(q.type ? { type: q.type } : {}),
        ...(q.customHierarchy !== undefined ? { customHierarchy: q.customHierarchy } : {}),
        ...(q.selectedHierarchyValues !== undefined ? { selectedHierarchyValues: q.selectedHierarchyValues } : {})
      };
    }
    if (Array.isArray(q.followUpQuestions)) {
      q.followUpQuestions.forEach(fq => processQuestion(fq));
    }
  };

  sections.forEach(section => {
    if (Array.isArray(section.questions)) {
      section.questions.forEach(q => processQuestion(q));
    }
  });
  return overrides;
};

const applyTenantHierarchyOverrides = (form, targetTenantId) => {
  if (!form || !form.isGlobal || !targetTenantId || !form.tenantHierarchyOverrides) {
    return form;
  }

  const tidStr = targetTenantId.toString();
  let overrides = null;

  if (form.tenantHierarchyOverrides instanceof Map) {
    overrides = form.tenantHierarchyOverrides.get(tidStr);
  } else if (typeof form.tenantHierarchyOverrides === 'object') {
    overrides = form.tenantHierarchyOverrides[tidStr];
  }

  if (!overrides || typeof overrides !== 'object') return form;

  const applyToQuestion = (q) => {
    if (q.id && overrides[q.id]) {
      if (overrides[q.id].type) {
        q.type = overrides[q.id].type;
      }
      if (overrides[q.id].customHierarchy) {
        q.customHierarchy = overrides[q.id].customHierarchy;
      }
      if (overrides[q.id].selectedHierarchyValues) {
        q.selectedHierarchyValues = overrides[q.id].selectedHierarchyValues;
      }
    }
    if (Array.isArray(q.followUpQuestions)) {
      q.followUpQuestions.forEach(fq => applyToQuestion(fq));
    }
  };

  if (Array.isArray(form.sections)) {
    form.sections.forEach(section => {
      if (Array.isArray(section.questions)) {
        section.questions.forEach(q => applyToQuestion(q));
      }
    });
  }
  return form;
};

export const createForm = async (req, res) => {
  try {
    console.log('=== Create Form Request ===');
    console.log('User:', req.user?.email, 'Role:', req.user?.role);
    console.log('Request body keys:', Object.keys(req.body));

    // Determine tenantId based on user role
    let tenantId;
    const isGlobal = req.body.isGlobal === true || req.body.isGlobal === 'true';

    if (req.user.role === 'superadmin') {
      // SuperAdmin can create global forms or forms for a specific tenant
      tenantId = req.body.tenantId;
      console.log('SuperAdmin - tenantId from body:', tenantId);
      if (!tenantId && !isGlobal) {
        return res.status(400).json({
          success: false,
          message: 'tenantId is required for superadmin to create tenant-specific forms'
        });
      }
    } else {
      // Other users use their own tenantId
      tenantId = req.user.tenantId;
      console.log('Regular user - tenantId from user:', tenantId);
      if (!tenantId) {
        return res.status(400).json({
          success: false,
          message: 'User does not have a tenantId assigned'
        });
      }
    }

    // Validate tenantId is a valid ObjectId (only if tenantId is provided)
    if (tenantId && !mongoose.Types.ObjectId.isValid(tenantId)) {
      console.error('Invalid tenantId format:', tenantId);
      return res.status(400).json({
        success: false,
        message: 'Invalid tenantId format. Must be a valid MongoDB ObjectId.'
      });
    }
    console.log('=== DEBUG: Checking suggestion in request ===');
    if (req.body.sections && req.body.sections[0] && req.body.sections[0].questions) {
      req.body.sections[0].questions.forEach((q, idx) => {
        console.log(`Question ${idx}: "${q.text}"`);
        console.log(`  Has suggestion?`, 'suggestion' in q);
        console.log(`  Suggestion value:`, q.suggestion);
      });
    }


    // Check form limits for free plan
    const Tenant = (await import('../models/Tenant.js')).default;
    const tenant = await Tenant.findById(tenantId);
    if (tenant && tenant.subscription && tenant.subscription.plan === 'free') {
      const formCount = await Form.countDocuments({ tenantId });
      const maxForms = tenant.subscription.maxForms || 5;
      if (formCount >= maxForms) {
        return res.status(403).json({
          success: false,
          message: `Your free trial limit of ${maxForms} forms has been reached. Please contact admin to upgrade your plan.`
        });
      }
    }

    const formData = {
      ...req.body,
      id: req.body.id || uuidv4(),
      createdBy: req.user._id,
      tenantId: tenantId,
      isGlobal: isGlobal,
      sharedWithTenants: req.body.sharedWithTenants || [],
      vehicleType: ['2W_BIKE', '3W', '2W_SCOOTER'].includes(req.body.vehicleType)
        ? req.body.vehicleType
        : '2W_BIKE',
    };

    // DEBUG: Check formData before creating form
    console.log('=== DEBUG: formData before Form creation ===');
    console.log('First question suggestion:', formData.sections?.[0]?.questions?.[0]?.suggestion);

    const form = new Form(formData);

    // DEBUG: Check form document before save
    console.log('=== DEBUG: Form document before save ===');
    console.log('First question suggestion in mongoose doc:', form.sections?.[0]?.questions?.[0]?.suggestion);

    try {
      normalizeSectionWeightage(formData.sections);
    } catch (error) {
      if (error instanceof SectionWeightageError) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      throw error;
    }

    console.log('Form data to save:', {
      id: formData.id,
      title: formData.title,
      description: formData.description?.substring(0, 50),
      sectionsCount: formData.sections?.length,
      tenantId: formData.tenantId,
      createdBy: formData.createdBy
    });

    // Normalize question types before form creation (handles spaces/slashes)
    const normalizeQuestionTypes = (question) => {
      const typeMap = {
        // Legacy/UI type names - without spaces/slashes
        'shorttext': 'text', 'shortint': 'text',
        'multiplechoice': 'radio',
        'longtext': 'paragraph', 'longinput': 'paragraph',
        'dropdown': 'select', 'checkboxes': 'checkbox',
        'fileupload': 'file', 'file upload': 'file',

        // Yes/No variations
        'yesnona': 'yesNoNA', 'yesno': 'yesNoNA',

        // Core types - pass through
        'email': 'email', 'url': 'url', 'tel': 'tel',
        'date': 'date', 'time': 'time', 'file': 'file', 'range': 'range',
        'rating': 'rating', 'scale': 'scale', 'radio-grid': 'radio-grid',
        'radiogrid': 'radio-grid', 'checkbox-grid': 'checkbox-grid', 'checkboxgrid': 'checkbox-grid',
        'radio-image': 'radio-image', 'radioimage': 'radio-image',
        'search-select': 'search-select', 'searchselect': 'search-select',
        'number': 'number', 'location': 'location',
        'boolean': 'boolean', 'textarea': 'textarea',
        'text': 'text', 'radio': 'radio', 'paragraph': 'paragraph',
        'select': 'select', 'checkbox': 'checkbox', 'productnpstgwbuckets': 'productNPSTGWBuckets', 'productnpstgrbuckets': 'productNPSTGRBuckets',
        'yesnona': 'yesNoNA',
        'productnpstgwbuckets': 'productNPSTGWBuckets',
        'productnpstgrbuckets': 'productNPSTGRBuckets',
        'servicenpstgrbuckets': 'serviceNPSTGRBuckets',
        'service-nps-tgr-buckets': 'serviceNPSTGRBuckets',
        'servicenpstgwbuckets': 'serviceNPSTGWBuckets',
        'service-nps-tgw-buckets': 'serviceNPSTGWBuckets',
        'custom-hierarchy': 'custom-hierarchy',
        'customhierarchy': 'custom-hierarchy',
        'hierarchical-choice': 'custom-hierarchy',
        'hierarchicalchoice': 'custom-hierarchy',
        'hierarchical multiple choice': 'custom-hierarchy'
      };

      if (question?.type) {
        let normalizedType = String(question.type)
          .toLowerCase()
          .trim()
          .replace(/\s+/g, ' ')
          .replace(/\s*\/\s*/g, '');

        const mappedType = typeMap[normalizedType] || typeMap[normalizedType.replace(/\s/g, '')] || question.type;
        if (question.type !== mappedType) {
          console.log(`Normalizing question type: "${question.type}" → "${mappedType}"`);
        }
        question.type = mappedType;
      }

      if (question?.type === 'file') {
        if (Array.isArray(question.allowedFileTypes)) {
          question.allowedFileTypes = question.allowedFileTypes.filter((type) =>
            ALLOWED_FILE_TYPES.includes(type)
          );
          if (question.allowedFileTypes.length === 0) {
            delete question.allowedFileTypes;
          }
        } else if (question?.allowedFileTypes !== undefined) {
          delete question.allowedFileTypes;
        }
      } else if (question?.allowedFileTypes !== undefined) {
        delete question.allowedFileTypes;
      }

      if (Array.isArray(question?.followUpQuestions)) {
        question.followUpQuestions = question.followUpQuestions.map(fq => normalizeQuestionTypes(fq));
      }
      return question;
    };

    // Normalize all sections
    if (Array.isArray(formData.sections)) {
      formData.sections.forEach(section => {
        if (Array.isArray(section.questions)) {
          section.questions = section.questions.map(q => normalizeQuestionTypes(q));
        }
      });
    }

    // Normalize top-level follow-up questions
    if (Array.isArray(formData.followUpQuestions)) {
      formData.followUpQuestions = formData.followUpQuestions.map(q => normalizeQuestionTypes(q));
    }


    await form.save();

    console.log('Form created successfully with ID:', form.id);
    console.log('🔎 vehicleType on saved doc:', form.vehicleType);       // 👈 add
    console.log('🔎 vehicleType in formData:', formData.vehicleType);


    res.status(201).json({
      success: true,
      message: 'Form created successfully',
      data: { form }
    });


  } catch (error) {
    console.error('=== Create form error ===');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);

    if (error.code === 11000) {
      console.error('Duplicate key error:', error.keyValue);
      return res.status(400).json({
        success: false,
        message: 'Form with this ID already exists'
      });
    }

    // Log the full error for debugging
    if (error.name === 'ValidationError') {
      console.error('Validation error details:', JSON.stringify(error.errors, null, 2));
      const errorDetails = Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message,
        value: error.errors[key].value
      }));
      console.error('Formatted errors:', errorDetails);

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errorDetails
      });
    }

    console.error('Unhandled error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getAllForms = async (req, res) => {
  try {
    const { page = 1, limit = 1000, search, isVisible, isActive, createdBy, isGlobal, skipCounts, summaryOnly } = req.query;

    let query = { ...req.tenantFilter };

    // If not superadmin, also include global forms shared with this tenant
    if (req.user.role !== 'superadmin' && req.user.tenantId && mongoose.Types.ObjectId.isValid(req.user.tenantId)) {
      const tenantId = req.user.tenantId instanceof mongoose.Types.ObjectId
        ? req.user.tenantId
        : new mongoose.Types.ObjectId(String(req.user.tenantId));

      query = {
        $or: [
          { tenantId: tenantId },
          { sharedWithTenants: tenantId }
        ]
      };
    }

    // Filter by global status
    if (isGlobal !== undefined) {
      const isGlobalValue = isGlobal === 'true';
      if (query.$or) {
        // If we already have a tenant filter $or, we need to $and it with isGlobal
        query = {
          $and: [
            { $or: query.$or },
            { isGlobal: isGlobalValue }
          ]
        };
      } else {
        query.isGlobal = isGlobalValue;
      }
    }

    // Search by title or description
    if (search) {
      const searchOr = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];

      if (query.$or) {
        query = {
          $and: [
            { $or: query.$or },
            { $or: searchOr }
          ]
        };
      } else {
        query.$or = searchOr;
      }
    }

    // Filter by visibility
    if (isVisible !== undefined) {
      query.isVisible = isVisible === 'true';
    }

    // Filter by active status
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    // Filter by creator
    if (createdBy) {
      query.createdBy = createdBy;
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 },
      populate: {
        path: 'createdBy',
        select: 'username firstName lastName email'
      }
    };

    let formQuery = Form.find(query);

    if (summaryOnly === 'true') {
      formQuery = formQuery.select('_id id title description isGlobal sharedWithTenants isActive isVisible createdAt createdBy');
    }

    const forms = await formQuery
      .populate(options.populate.path, options.populate.select)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit)
      .lean();

    const total = await Form.countDocuments(query);

    let responseCountsMap = new Map();
    // Skip response count aggregation if requested (e.g. for fast initial global form loading)
    if (skipCounts !== 'true' && forms.length > 0) {
      const formIdsForCounts = [];
      forms.forEach((form) => {
        if (form.id) formIdsForCounts.push(form.id);
        if (form._id) {
          formIdsForCounts.push(form._id.toString());
          if (mongoose.Types.ObjectId.isValid(form._id)) {
            formIdsForCounts.push(form._id);
          }
        }
      });

      if (formIdsForCounts.length > 0) {
        const matchCond = {
          questionId: { $in: formIdsForCounts },
          isSectionSubmit: { $ne: true }
        };

        if (req.tenantFilter && Object.keys(req.tenantFilter).length > 0) {
          Object.assign(matchCond, req.tenantFilter);
        }

        const responseCounts = await Response.aggregate([
          { $match: matchCond },
          {
            $group: {
              _id: "$questionId",
              count: { $sum: 1 }
            }
          }
        ]);

        responseCounts.forEach((item) => {
          responseCountsMap.set(String(item._id), item.count);
        });
      }
    }

    const formsWithCounts = forms.map((form) => {
      let plain = typeof form.toObject === 'function' ? form.toObject({ virtuals: true }) : { ...form };
      if (req.user && req.user.role !== 'superadmin' && req.user.tenantId) {
        plain = applyTenantHierarchyOverrides(plain, req.user.tenantId);
      }
      const lookupIdCustom = form.id ? String(form.id) : "";
      const lookupIdMongo = form._id ? String(form._id) : "";
      const count = responseCountsMap.get(lookupIdCustom) || responseCountsMap.get(lookupIdMongo) || 0;

      return {
        ...plain,
        responseCount: count
      };
    });

    res.json({
      success: true,
      data: {
        forms: formsWithCounts,
        pagination: {
          currentPage: options.page,
          totalPages: Math.ceil(total / options.limit),
          totalForms: total,
          hasNextPage: options.page < Math.ceil(total / options.limit),
          hasPrevPage: options.page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get all forms error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getPublicForms = async (req, res) => {
  try {
    const { tenantSlug } = req.params;

    // If tenantSlug is provided (public customer access), find tenant by slug
    let query = { isActive: true, isVisible: true };

    if (tenantSlug) {
      // Import Tenant model
      const Tenant = mongoose.model('Tenant');
      const tenant = await Tenant.findOne({ slug: tenantSlug, isActive: true });
      if (!tenant) {
        return res.status(404).json({
          success: false,
          message: 'Business not found or inactive'
        });
      }

      query = {
        ...query,
        $or: [
          { tenantId: tenant._id },
          { sharedWithTenants: tenant._id }
        ]
      };
    } else if (req.tenantFilter && req.user && req.user.role !== 'superadmin' && req.user.tenantId && mongoose.Types.ObjectId.isValid(req.user.tenantId)) {
      // Authenticated user - include shared global forms
      const tenantId = req.user.tenantId instanceof mongoose.Types.ObjectId
        ? req.user.tenantId
        : new mongoose.Types.ObjectId(String(req.user.tenantId));

      query = {
        ...query,
        $or: [
          { tenantId: tenantId },
          { sharedWithTenants: tenantId }
        ]
      };
    }

    const forms = await Form.find(query)
      .select('id title description logoUrl imageUrl createdAt tenantId isActive isVisible parentFormId viewType vehicleType')
      .sort({ createdAt: -1 })
      .lean();

    let targetTenantId = null;
    if (tenantSlug) {
      const Tenant = mongoose.model('Tenant');
      const tenant = await Tenant.findOne({ slug: tenantSlug, isActive: true }).lean();
      if (tenant) targetTenantId = tenant._id;
    } else if (req.user && req.user.role !== 'superadmin' && req.user.tenantId) {
      targetTenantId = req.user.tenantId;
    }

    const parentForms = forms.filter((form) => !form.parentFormId);
    const publicForms = parentForms.filter((form) => form.isVisible === true).map(form => {
      let plain = { ...form };
      if (targetTenantId) {
        plain = applyTenantHierarchyOverrides(plain, targetTenantId);
      }
      return plain;
    });

    res.json({
      success: true,
      data: { forms: publicForms }
    });

  } catch (error) {
    console.error('Get public forms error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getFormById = async (req, res) => {
  try {
    const { id, tenantSlug } = req.params;

    const populateOptions = req.populateOptions || {
      path: 'createdBy',
      select: 'username firstName lastName email'
    };

    // Use .lean() directly
    let form = await Form.findOne({ id: id })
      .select('id title description logoUrl imageUrl sections followUpQuestions viewType vehicleType locationEnabled isVisible parentFormId permissions tenantHierarchyOverrides sectionBranching sharedWithTenants tenantId createdAt updatedAt')
      .populate(populateOptions.path, populateOptions.select)
      .lean();
    if (!form && mongoose.Types.ObjectId.isValid(id)) {
      form = await Form.findById(id)
        .select('id title description logoUrl imageUrl sections followUpQuestions viewType vehicleType locationEnabled isVisible parentFormId permissions tenantHierarchyOverrides sectionBranching sharedWithTenants tenantId createdAt updatedAt')
        .populate(populateOptions.path, populateOptions.select)
        .lean();
    }

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Ensure viewType has a default value if missing (Mongoose lean() doesn't include defaults for missing fields)
    if (!form.viewType) {
      form.viewType = 'section-wise';
    }

    // Permission check for authenticated users (not public slug access)
    if (!tenantSlug && req.user && req.user.role !== 'superadmin') {
      const userTenantId = req.user.tenantId.toString();
      const isOwnedByTenant = form.tenantId && form.tenantId.toString() === userTenantId;
      const isSharedWithTenant = form.sharedWithTenants && form.sharedWithTenants.some(tId => tId && tId.toString() === userTenantId);

      if (!isOwnedByTenant && !isSharedWithTenant) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. This form is not available for your organization.'
        });
      }
    }

    // For public access with tenant slug, verify tenant and form visibility
    if (tenantSlug) {
      const Tenant = mongoose.model('Tenant');
      const tenant = await Tenant.findOne({ slug: tenantSlug, isActive: true });

      if (!tenant) {
        return res.status(404).json({
          success: false,
          message: 'Business not found or inactive'
        });
      }

      // Verify form belongs to this tenant or is shared with it
      const isOwnedByTenant = form.tenantId && form.tenantId.toString() === tenant._id.toString();
      const isSharedWithTenant = form.sharedWithTenants && form.sharedWithTenants.some(tId => tId && tId.toString() === tenant._id.toString());

      if (!isOwnedByTenant && !isSharedWithTenant) {
        return res.status(404).json({
          success: false,
          message: 'Form not found'
        });
      }

      // Check if form is visible
      if (!form.isVisible) {
        return res.status(404).json({
          success: false,
          message: 'Form not found'
        });
      }
    }

    // For public access (no req.user and no tenantSlug), check if form is visible
    if (!req.user && !tenantSlug && !form.isVisible) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }



    // Check for invite status if inviteId is provided in query
    if (req.query.inviteId) {
      const FormInvite = mongoose.model('FormInvite');
      const invite = await FormInvite.findOne({
        formId: id,
        inviteId: req.query.inviteId
      });

      if (invite && invite.status === 'responded') {
        return res.status(409).json({
          success: false,
          message: 'ALREADY_SUBMITTED',
          data: {
            email: invite.email,
            submittedAt: invite.respondedAt
          }
        });
      }
    }

    // Apply tenant overrides for global forms if applicable
    let targetTenantId = null;
    if (tenantSlug) {
      const Tenant = mongoose.model('Tenant');
      const tenant = await Tenant.findOne({ slug: tenantSlug, isActive: true });
      if (tenant) targetTenantId = tenant._id;
    } else if (req.user && req.user.role !== 'superadmin' && req.user.tenantId) {
      targetTenantId = req.user.tenantId;
    } else if (req.query.tenantId) {
      targetTenantId = req.query.tenantId;
    }

    if (targetTenantId && form) {
      form = applyTenantHierarchyOverrides(form, targetTenantId);
    }

    if (form) {
      form.sectionBranching = extractBranchingRulesFromForm(form);
    }

    console.log("🚨🚨 [getFormById] form.vehicleType =", form?.vehicleType);
    console.log("🚨🚨 [getFormById] full keys =", form ? Object.keys(form) : "NO FORM");

    res.json({
      success: true,
      data: { form }
    });

  } catch (error) {
    console.error('Get form by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const updateForm = async (req, res) => {
  try {
    const { id } = req.params;
    // 👇 ADD THESE TWO LINES
    console.log('[updateForm] req.body.vehicleType =', req.body.vehicleType);
    console.log('[updateForm] typeof =', typeof req.body.vehicleType);

    // Use the helper function to find form by either custom id or MongoDB _id
    const form = await findFormByIdentifier(id);

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Check permissions
    if (req.user && req.user.role !== 'superadmin') {
      const isCreator = Boolean(form.createdBy && req.user._id && form.createdBy.toString() === req.user._id.toString());
      const formTenantStr = form.tenantId ? form.tenantId.toString() : null;
      const userTenantStr = req.user.tenantId ? req.user.tenantId.toString() : null;
      const isSameTenant = Boolean(formTenantStr && userTenantStr && formTenantStr === userTenantStr);
      const isSharedTenant = Boolean(form.sharedWithTenants && userTenantStr && form.sharedWithTenants.some(tId => tId && tId.toString() === userTenantStr));

      if (!isCreator && !isSameTenant && !isSharedTenant && !form.isGlobal) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only edit forms in your organization or forms you created.'
        });
      }
    }

    // Global form handling for non-superadmin (Tenant Admin / User)
    if (form.isGlobal && req.user.role !== 'superadmin') {

      if (req.body.vehicleType) {
        const allowed = ['2W_BIKE', '3W', '2W_SCOOTER'];
        if (allowed.includes(req.body.vehicleType)) {
          form.vehicleType = req.body.vehicleType;
        }
      } else if (form.vehicleType) {
        // Normalize legacy lowercase to enum value
        const vt = String(form.vehicleType).toUpperCase().replace(/[\s-]+/g, '_');
        if (vt.includes('3W')) form.vehicleType = '3W';
        else if (vt.includes('SCOOTER')) form.vehicleType = '2W_SCOOTER';
        else form.vehicleType = '2W_BIKE';
      } else {
        form.vehicleType = '2W_BIKE';
      }
      if (!req.user.tenantId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Tenant context required to customize global forms.'
        });
      }

      const tidStr = req.user.tenantId.toString();

      let currentOverrides = {};
      if (form.tenantHierarchyOverrides instanceof Map) {
        currentOverrides = form.tenantHierarchyOverrides.get(tidStr) || {};
      } else if (typeof form.tenantHierarchyOverrides === 'object' && form.tenantHierarchyOverrides) {
        currentOverrides = form.tenantHierarchyOverrides[tidStr] || {};
      }

      // Extract question types and customHierarchy overrides from req.body.sections
      if (Array.isArray(req.body.sections)) {
        const processQuestion = (q) => {
          if (q && q.id) {
            currentOverrides[q.id] = {
              ...(currentOverrides[q.id] || {}),
              ...(q.type ? { type: q.type } : {}),
              ...(q.customHierarchy !== undefined ? { customHierarchy: q.customHierarchy } : {}),
              ...(q.selectedHierarchyValues !== undefined ? { selectedHierarchyValues: q.selectedHierarchyValues } : {})
            };
          }
          if (Array.isArray(q?.followUpQuestions)) {
            q.followUpQuestions.forEach(fq => processQuestion(fq));
          }
        };

        req.body.sections.forEach(section => {
          if (Array.isArray(section.questions)) {
            section.questions.forEach(q => processQuestion(q));
          }
        });
      }

      if (!form.tenantHierarchyOverrides) {
        form.tenantHierarchyOverrides = new Map();
      }

      if (form.tenantHierarchyOverrides instanceof Map) {
        form.tenantHierarchyOverrides.set(tidStr, currentOverrides);
      } else {
        form.tenantHierarchyOverrides[tidStr] = currentOverrides;
      }

      form.markModified('tenantHierarchyOverrides');
      await form.save();

      let updatedForm = form.toObject ? form.toObject() : form;
      updatedForm = applyTenantHierarchyOverrides(updatedForm, req.user.tenantId);

      return res.json({
        success: true,
        message: 'Global form tenant customizations saved successfully',
        data: { form: updatedForm }
      });
    }

    // Update form
    const updateData = { ...req.body };
    if (updateData.vehicleType && !['2W_BIKE', '3W', '2W_SCOOTER'].includes(updateData.vehicleType)) {
      delete updateData.vehicleType; // Ignore invalid values
    }

    // Only superadmin can change isGlobal and sharedWithTenants
    if (req.user.role !== 'superadmin') {
      delete updateData.isGlobal;
      delete updateData.sharedWithTenants;
      delete updateData.tenantId;
    } else if (Array.isArray(updateData.sharedWithTenants)) {
      // Ensure sharedWithTenants contains only valid ObjectId strings
      updateData.sharedWithTenants = updateData.sharedWithTenants
        .map(t => typeof t === 'object' && t !== null ? (t._id || t.id || t).toString() : String(t))
        .filter(id => id && id !== 'null' && id !== 'undefined' && mongoose.Types.ObjectId.isValid(id));
    }

    Object.assign(form, updateData);

    try {
      normalizeSectionWeightage(form.sections);
    } catch (error) {
      if (error instanceof SectionWeightageError) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      throw error;
    }

    // Normalize question types before saving (handles spaces/slashes)
    const normalizeQuestionTypes = (question) => {
      const typeMap = {
        // Legacy/UI type names - without spaces/slashes
        'shorttext': 'text', 'shortint': 'text',
        'multiplechoice': 'radio',
        'longtext': 'paragraph', 'longinput': 'paragraph',
        'dropdown': 'select', 'checkboxes': 'checkbox',
        'fileupload': 'file', 'file upload': 'file',

        // Yes/No variations
        'yesnona': 'yesNoNA', 'yesno': 'yesNoNA',

        // Core types - pass through
        'email': 'email', 'url': 'url', 'tel': 'tel',
        'date': 'date', 'time': 'time', 'file': 'file', 'range': 'range',
        'rating': 'rating', 'scale': 'scale', 'radio-grid': 'radio-grid',
        'radiogrid': 'radio-grid', 'checkbox-grid': 'checkbox-grid', 'checkboxgrid': 'checkbox-grid',
        'radio-image': 'radio-image', 'radioimage': 'radio-image',
        'search-select': 'search-select', 'searchselect': 'search-select',
        'number': 'number', 'location': 'location',
        'boolean': 'boolean', 'textarea': 'textarea',
        'text': 'text', 'radio': 'radio', 'paragraph': 'paragraph',
        'select': 'select', 'checkbox': 'checkbox', 'productnpstgwbuckets': 'productNPSTGWBuckets', 'productnpstgrbuckets': 'productNPSTGRBuckets',
        'servicenpstgrbuckets': 'serviceNPSTGRBuckets',
        'service-nps-tgr-buckets': 'serviceNPSTGRBuckets',
        'servicenpstgwbuckets': 'serviceNPSTGWBuckets',
        'service-nps-tgw-buckets': 'serviceNPSTGWBuckets',
        'custom-hierarchy': 'custom-hierarchy',
        'customhierarchy': 'custom-hierarchy',
        'hierarchical-choice': 'custom-hierarchy',
        'hierarchicalchoice': 'custom-hierarchy',
        'hierarchical multiple choice': 'custom-hierarchy'
      };

      if (question?.type) {
        let normalizedType = String(question.type)
          .toLowerCase()
          .trim()
          .replace(/\s+/g, ' ')
          .replace(/\s*\/\s*/g, '');

        question.type = typeMap[normalizedType] || typeMap[normalizedType.replace(/\s/g, '')] || question.type;
      }

      if (question?.type === 'file') {
        if (Array.isArray(question.allowedFileTypes)) {
          question.allowedFileTypes = question.allowedFileTypes.filter((type) =>
            ALLOWED_FILE_TYPES.includes(type)
          );
          if (question.allowedFileTypes.length === 0) {
            delete question.allowedFileTypes;
          }
        } else if (question?.allowedFileTypes !== undefined) {
          delete question.allowedFileTypes;
        }
      } else if (question?.allowedFileTypes !== undefined) {
        delete question.allowedFileTypes;
      }
      if (Array.isArray(question?.followUpQuestions)) {
        question.followUpQuestions = question.followUpQuestions.map(fq => normalizeQuestionTypes(fq));
      }
      return question;
    };

    if (Array.isArray(form.sections)) {
      form.sections.forEach(section => {
        if (Array.isArray(section.questions)) {
          section.questions = section.questions.map(q => normalizeQuestionTypes(q));
        }
      });
    }

    if (Array.isArray(form.followUpQuestions)) {
      form.followUpQuestions = form.followUpQuestions.map(q => normalizeQuestionTypes(q));
    }

    await form.save();

    res.json({
      success: true,
      message: 'Form updated successfully',
      data: { form }
    });

  } catch (error) {
    console.error('Update form error:', error);

    if (error instanceof mongoose.Error.ValidationError) {
      const formattedErrors = Object.values(error.errors || {}).map((err) => ({
        field: err.path,
        message: err.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formattedErrors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const deleteForm = async (req, res) => {
  try {
    const { id } = req.params;

    // Use the helper function to find form by either custom id or MongoDB _id
    const form = await findFormByIdentifier(id);

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Check permissions
    if (form.createdBy && req.user._id && form.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own forms.'
      });
    }

    // For admin, ensure they can only delete forms in their tenant
    if (req.user.role === 'admin' && form.tenantId && req.user.tenantId && form.tenantId.toString() !== req.user.tenantId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete forms in your organization.'
      });
    }

    // Only superadmin can delete global forms
    if (form.isGlobal && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only Superadmin can delete global forms.'
      });
    }

    // Delete related responses
    await Response.deleteMany({ questionId: id });

    // Delete form using the form's _id (MongoDB ObjectId)
    await Form.findByIdAndDelete(form._id);

    res.json({
      success: true,
      message: 'Form and related responses deleted successfully'
    });

  } catch (error) {
    console.error('Delete form error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const updateFormVisibility = async (req, res) => {
  try {
    const { id } = req.params;
    const { isVisible } = req.body;

    // Use the helper function to find form by either custom id or MongoDB _id
    const form = await findFormByIdentifier(id);

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Check permissions
    if (form.createdBy && req.user._id && form.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify your own forms.'
      });
    }

    // For admin, ensure they can only modify forms in their tenant
    if (req.user.role === 'admin' && form.tenantId && req.user.tenantId && form.tenantId.toString() !== req.user.tenantId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify forms in your organization.'
      });
    }

    form.isVisible = isVisible;
    await form.save();

    res.json({
      success: true,
      message: `Form ${isVisible ? 'published' : 'unpublished'} successfully`,
      data: { form }
    });

  } catch (error) {
    console.error('Update form visibility error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const updateFormLocationEnabled = async (req, res) => {
  try {
    const { id } = req.params;
    const { locationEnabled } = req.body;

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (typeof locationEnabled !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Invalid request. locationEnabled must be a boolean.'
      });
    }

    const form = await findFormByIdentifier(id);

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    if (form.createdBy && req.user._id && form.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify your own forms.'
      });
    }

    if (req.user.role === 'admin' && form.tenantId && req.user.tenantId && form.tenantId.toString() !== req.user.tenantId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify forms in your organization.'
      });
    }

    form.locationEnabled = locationEnabled;
    await form.save();

    res.json({
      success: true,
      message: `Form location ${locationEnabled ? 'enabled' : 'disabled'} successfully`,
      data: { form }
    });

  } catch (error) {
    console.error('Update form location toggle error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getFormLocationEnabled = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const form = await findFormByIdentifier(id);

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Check permissions
    if (form.createdBy && req.user._id && form.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own forms.'
      });
    }

    // For admin, ensure they can only view forms in their tenant
    if (req.user.role === 'admin' && form.tenantId && req.user.tenantId && form.tenantId.toString() !== req.user.tenantId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view forms in your organization.'
      });
    }

    res.json({
      success: true,
      data: {
        locationEnabled: form.locationEnabled || false
      }
    });

  } catch (error) {
    console.error('Get form location status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const updateFormActiveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    // Use the helper function to find form by either custom id or MongoDB _id
    const form = await findFormByIdentifier(id);

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Check permissions
    if (form.createdBy && req.user._id && form.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify your own forms.'
      });
    }

    // For admin, ensure they can only modify forms in their tenant
    if (req.user.role === 'admin' && form.tenantId && req.user.tenantId && form.tenantId.toString() !== req.user.tenantId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify forms in your organization.'
      });
    }

    form.isActive = isActive;
    await form.save();

    res.json({
      success: true,
      message: `Form ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: { form }
    });

  } catch (error) {
    console.error('Update form active status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const updateFormViewType = async (req, res) => {
  try {
    const { id } = req.params;
    const { viewType } = req.body;

    console.log(`[updateFormViewType] Attempting to update form ${id} to viewType: ${viewType}`);

    if (!['section-wise', 'question-wise'].includes(viewType)) {
      console.log(`[updateFormViewType] Invalid viewType: ${viewType}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid view type. Must be "section-wise" or "question-wise".'
      });
    }

    const form = await findFormByIdentifier(id);

    if (!form) {
      console.log(`[updateFormViewType] Form not found: ${id}`);
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Check permissions
    if (form.createdBy && req.user._id && form.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify your own forms.'
      });
    }

    // For admin, ensure they can only modify forms in their tenant
    if (req.user.role === 'admin' && form.tenantId && req.user.tenantId && form.tenantId.toString() !== req.user.tenantId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify forms in your organization.'
      });
    }

    form.viewType = viewType;
    await form.save();

    res.json({
      success: true,
      message: `Form view type updated to ${viewType} successfully`,
      data: { form }
    });

  } catch (error) {
    console.error('Update form view type error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const duplicateForm = async (req, res) => {
  try {
    const { id } = req.params;

    // Use the helper function to find form by either custom id or MongoDB _id
    const originalForm = await findFormByIdentifier(id);

    if (!originalForm) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Access check for non-superadmins
    if (req.user.role !== 'superadmin' && !originalForm.isGlobal) {
      const isOwned = originalForm.tenantId && originalForm.tenantId.toString() === req.user.tenantId?.toString();
      const isShared = originalForm.sharedWithTenants && originalForm.sharedWithTenants.some(tId => tId && tId.toString() === req.user.tenantId?.toString());
      if (!isOwned && !isShared) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to duplicate this form'
        });
      }
    }

    // Create duplicate
    const duplicateData = originalForm.toObject();
    delete duplicateData._id;
    delete duplicateData.__v;

    duplicateData.id = uuidv4();
    duplicateData.title = `${duplicateData.title} (Copy)`;
    duplicateData.isVisible = false;
    duplicateData.createdBy = req.user._id;
    duplicateData.createdAt = new Date();
    duplicateData.updatedAt = new Date();

    if (req.user.role === 'superadmin') {
      // Superadmin duplicating a form retains its global status and assigned tenants
      duplicateData.isGlobal = originalForm.isGlobal || false;
      duplicateData.tenantId = originalForm.tenantId || req.user.tenantId;
      duplicateData.sharedWithTenants = originalForm.sharedWithTenants ? [...originalForm.sharedWithTenants] : [];
    } else {
      // Tenant user duplicating ANY form (including global forms):
      // Converts it into a normal non-global form owned by the tenant
      duplicateData.isGlobal = false;
      duplicateData.tenantId = req.user.tenantId || originalForm.tenantId;
      duplicateData.sharedWithTenants = [];
    }

    const duplicateForm = new Form(duplicateData);
    await duplicateForm.save();

    res.status(201).json({
      success: true,
      message: 'Form duplicated successfully',
      data: { form: duplicateForm }
    });

  } catch (error) {
    console.error('Duplicate form error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getFormAnalytics = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      period = 'all',
      startDate,
      endDate,
      status,
      locations
    } = req.query;

    const form = await findFormByIdentifier(id);
    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Permission / tenant check
    if (req.user && req.user.role !== 'superadmin' && req.user.tenantId) {
      const userTenantId = req.user.tenantId instanceof mongoose.Types.ObjectId
        ? req.user.tenantId
        : new mongoose.Types.ObjectId(String(req.user.tenantId));

      const isOwner = form.tenantId && form.tenantId.toString() === userTenantId.toString();
      const isShared = form.sharedWithTenants && form.sharedWithTenants.some(t => t.toString() === userTenantId.toString());

      if (!isOwner && !isShared && !form.isGlobal) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You do not have permission to view analytics for this form.'
        });
      }
    }

    const tenantIdStr = req.user?.tenantId ? String(req.user.tenantId) : (req.user?.role === 'superadmin' ? 'superadmin' : 'all');
    const filterKeyObj = {
      period,
      startDate: startDate || '',
      endDate: endDate || '',
      status: status || '',
      locations: locations || ''
    };
    const filterHash = Buffer.from(JSON.stringify(filterKeyObj)).toString('base64').substring(0, 32);
    const cacheKey = `analytics:form:${tenantIdStr}:${id}:${filterHash}`;

    // 1. Check in-memory cache
    const memEntry = analyticsMemoryCache.get(cacheKey);
    if (memEntry && (Date.now() - memEntry.timestamp < ANALYTICS_CACHE_TTL)) {
      if (req.headers['if-none-match'] === memEntry.etag) {
        return res.status(304).end();
      }
      res.setHeader('ETag', memEntry.etag);
      res.setHeader('Cache-Control', 'public, max-age=15, must-revalidate');
      return res.json({ success: true, data: memEntry.data });
    }

    // 2. Check Redis cache
    const cachedData = await redisGet(cacheKey);
    if (cachedData && cachedData.etag && cachedData.data) {
      analyticsMemoryCache.set(cacheKey, { ...cachedData, timestamp: Date.now() });
      if (req.headers['if-none-match'] === cachedData.etag) {
        return res.status(304).end();
      }
      res.setHeader('ETag', cachedData.etag);
      res.setHeader('Cache-Control', 'public, max-age=15, must-revalidate');
      return res.json({ success: true, data: cachedData.data });
    }

    const questionIds = [id];
    if (form.id) questionIds.push(form.id);
    if (form._id) {
      questionIds.push(form._id.toString());
      if (mongoose.Types.ObjectId.isValid(form._id)) questionIds.push(form._id);
    }

    const baseMatch = {
      questionId: { $in: questionIds },
      isSectionSubmit: { $ne: true },
      ...req.tenantFilter
    };

    if (status && status !== 'all') {
      baseMatch.status = status;
    }

    if (startDate && endDate) {
      baseMatch.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
      };
    } else if (startDate) {
      baseMatch.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(startDate).setHours(23, 59, 59, 999))
      };
    } else if (period && period !== 'all') {
      const now = new Date();
      let periodStart;
      if (period === '7d') periodStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      else if (period === '30d') periodStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      else if (period === '90d') periodStart = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      else if (period === '1y') periodStart = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      if (periodStart) baseMatch.createdAt = { $gte: periodStart };
    }

    if (locations) {
      const locList = Array.isArray(locations) ? locations : locations.split(',').map(s => s.trim()).filter(Boolean);
      if (locList.length > 0) {
        baseMatch.$or = [
          { 'submissionMetadata.location.city': { $in: locList } },
          { 'submissionMetadata.capturedLocation.city': { $in: locList } }
        ];
      }
    }

    // Prepare 7-day range for trend
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const [
      summaryAgg,
      trendAgg,
      locationsAgg,
      answersAgg,
      globalStatsRes
    ] = await Promise.all([
      // 1. Summary: counts by status + latest update timestamp
      Response.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            lastUpdated: { $max: "$createdAt" }
          }
        }
      ]),

      // 2. Trend: count per day in past 7 days
      Response.aggregate([
        {
          $match: {
            ...baseMatch,
            createdAt: { $gte: sevenDaysAgo }
          }
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),

      // 3. Locations: aggregated city/country counts
      Response.aggregate([
        {
          $match: {
            ...baseMatch,
            $or: [
              { "submissionMetadata.location.city": { $exists: true, $ne: "" } },
              { "submissionMetadata.capturedLocation.city": { $exists: true, $ne: "" } }
            ]
          }
        },
        {
          $project: {
            city: { $ifNull: ["$submissionMetadata.location.city", "$submissionMetadata.capturedLocation.city"] },
            country: { $ifNull: ["$submissionMetadata.location.country", "$submissionMetadata.capturedLocation.country"] },
            latitude: { $ifNull: ["$submissionMetadata.location.latitude", "$submissionMetadata.capturedLocation.latitude"] },
            longitude: { $ifNull: ["$submissionMetadata.location.longitude", "$submissionMetadata.capturedLocation.longitude"] }
          }
        },
        {
          $group: {
            _id: { city: "$city", country: "$country" },
            count: { $sum: 1 },
            latitude: { $first: "$latitude" },
            longitude: { $first: "$longitude" }
          }
        },
        {
          $project: {
            _id: 0,
            city: "$_id.city",
            country: "$_id.country",
            count: 1,
            latitude: 1,
            longitude: 1
          }
        },
        { $sort: { count: -1 } },
        { $limit: 100 }
      ]),

      // 4. Pre-aggregated answer counts by question (only projecting answers subdocument)
      Response.aggregate([
        { $match: baseMatch },
        {
          $project: {
            answersArray: {
              $objectToArray: { $ifNull: ["$answers", {}] }
            }
          }
        },
        { $unwind: "$answersArray" },
        {
          $project: {
            qId: "$answersArray.k",
            val: {
              $cond: {
                if: { $isArray: "$answersArray.v" },
                then: "$answersArray.v",
                else: ["$answersArray.v"]
              }
            }
          }
        },
        { $unwind: "$val" },
        {
          $project: {
            qId: 1,
            strVal: {
              $cond: {
                if: { $eq: [{ $type: "$val" }, "object"] },
                then: "[object]",
                else: { $toLower: { $trim: { input: { $toString: "$val" } } } }
              }
            }
          }
        },
        {
          $group: {
            _id: { qId: "$qId", val: "$strVal" },
            count: { $sum: 1 }
          }
        }
      ]),

      // 5. Global form stats if form is global
      form.isGlobal ? (async () => {
        try {
          const matchOrConditions = [];
          if (form.id) matchOrConditions.push({ questionId: form.id });
          if (form._id) {
            matchOrConditions.push({ questionId: form._id.toString() });
            if (mongoose.Types.ObjectId.isValid(form._id)) matchOrConditions.push({ questionId: form._id });
          }
          const agg = await Response.aggregate([
            { $match: { $or: matchOrConditions, isSectionSubmit: { $ne: true } } },
            { $group: { _id: "$tenantId", responseCount: { $sum: 1 }, lastResponse: { $max: "$createdAt" } } }
          ]);
          return agg.map(s => ({
            tenantId: s._id ? String(s._id) : null,
            responseCount: s.responseCount,
            lastResponse: s.lastResponse
          }));
        } catch (e) {
          return [];
        }
      })() : Promise.resolve([])
    ]);

    // Parse summary
    let total = 0;
    let pending = 0;
    let verified = 0;
    let rejected = 0;
    let lastUpdated = null;

    summaryAgg.forEach(item => {
      const c = item.count || 0;
      total += c;
      if (item._id === 'verified') verified += c;
      else if (item._id === 'rejected') rejected += c;
      else pending += c;

      if (item.lastUpdated) {
        if (!lastUpdated || new Date(item.lastUpdated) > new Date(lastUpdated)) {
          lastUpdated = item.lastUpdated;
        }
      }
    });

    // Parse trend
    const trendMap = {};
    trendAgg.forEach(item => {
      trendMap[item._id] = item.count;
    });

    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last7Days.push(d.toISOString().split('T')[0]);
    }

    const countData = last7Days.map(date => trendMap[date] || 0);
    const maxDayCount = Math.max(...countData, 1);
    const percentageData = countData.map(val => Math.round((val / maxDayCount) * 100));
    const totalLast7Days = countData.reduce((a, b) => a + b, 0);

    const trend = {
      last7Days,
      countData,
      percentageData,
      totalLast7Days,
      responseTrend: trendMap
    };

    // Build question answer counts map: Map<qId, Map<answer, count>>
    const questionAnswerCounts = new Map();
    const questionStats = {};

    answersAgg.forEach(item => {
      const qId = item._id.qId;
      const val = item._id.val;
      const count = item.count;

      if (!questionAnswerCounts.has(qId)) {
        questionAnswerCounts.set(qId, new Map());
        questionStats[qId] = { total: 0, yes: 0, no: 0, na: 0, counts: {} };
      }
      const qMap = questionAnswerCounts.get(qId);
      qMap.set(val, (qMap.get(val) || 0) + count);

      const qs = questionStats[qId];
      qs.total += count;
      qs.counts[val] = count;
      if (val === 'yes' || val === 'y') qs.yes += count;
      else if (val === 'no' || val === 'n') qs.no += count;
      else if (val === 'na' || val === 'n/a' || val === 'not applicable') qs.na += count;
    });

    // Compute Section Stats, Quality Breakdown, Overall Quality, and Quiz
    const sectionStats = [];
    const qualityBreakdown = {};
    let totalYes = 0;
    let totalNo = 0;
    let totalNA = 0;
    let totalQualityResponses = 0;

    let totalCorrect = 0;
    let totalWrong = 0;
    let totalQuizQuestions = 0;

    if (form.sections && Array.isArray(form.sections)) {
      form.sections.forEach(section => {
        const counts = { yes: 0, no: 0, na: 0, total: 0 };
        const weightage = Number(section.weightage) || 0;
        const sectionQualityList = [];

        // Parameter grouping for quality breakdown
        const paramGroups = new Map();

        if (section.questions && Array.isArray(section.questions)) {
          section.questions.forEach(q => {
            if (!q || q.parentId || q.showWhen?.questionId) return;

            const qMap = questionAnswerCounts.get(q.id);
            if (qMap) {
              if (q.type === 'yesNoNA') {
                qMap.forEach((count, answerVal) => {
                  if (answerVal === 'yes' || answerVal === 'y') counts.yes += count;
                  else if (answerVal === 'no' || answerVal === 'n') counts.no += count;
                  else if (answerVal === 'na' || answerVal === 'n/a' || answerVal === 'not applicable') counts.na += count;
                  counts.total += count;
                });
              } else {
                qMap.forEach(count => {
                  counts.total += count;
                });
              }
            }

            // Quality breakdown by parameter
            const hasRealParam = !!q.subParam1 || !!q.parameter;
            const paramName = q.subParam1 || q.parameter || (hasRealParam ? null : (q.text ? (q.text.substring(0, 30) + (q.text.length > 30 ? '...' : '')) : null));

            if (paramName && qMap) {
              if (!paramGroups.has(paramName)) {
                paramGroups.set(paramName, { parameterName: paramName, yes: 0, no: 0, na: 0, total: 0, isReal: hasRealParam });
              }
              const g = paramGroups.get(paramName);
              qMap.forEach((count, answerVal) => {
                g.total += count;
                if (answerVal.includes('yes') || answerVal === 'y') g.yes += count;
                else if (answerVal.includes('no') || answerVal === 'n') g.no += count;
                else if (answerVal.includes('na') || answerVal.includes('n/a') || answerVal.includes('not applicable')) g.na += count;
              });
            }

            // Quiz evaluation
            const hasCorrect = (q.correctAnswer != null && String(q.correctAnswer).trim() !== '') ||
                               (Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0);
            if (hasCorrect && qMap) {
              totalQuizQuestions++;
              const correctList = Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0
                ? q.correctAnswers.map(c => String(c).trim().toLowerCase())
                : [String(q.correctAnswer).trim().toLowerCase()];

              qMap.forEach((count, answerVal) => {
                if (correctList.includes(answerVal)) {
                  totalCorrect += count;
                } else {
                  totalWrong += count;
                }
              });
            }
          });
        }

        paramGroups.forEach(g => {
          if (g.total > 0 && g.isReal) {
            sectionQualityList.push({
              parameterName: g.parameterName,
              yes: g.yes,
              no: g.no,
              na: g.na,
              total: g.total
            });
            totalYes += g.yes;
            totalNo += g.no;
            totalNA += g.na;
            totalQualityResponses += g.total;
          }
        });

        qualityBreakdown[section.id] = sectionQualityList;

        sectionStats.push({
          id: section.id,
          title: section.title || 'Untitled Section',
          yes: counts.yes,
          no: counts.no,
          na: counts.na,
          total: counts.total,
          weightage
        });
      });
    }

    const overallTotal = totalYes + totalNo + totalNA;
    const overallQuality = {
      totalYes,
      totalNo,
      totalNA,
      totalResponses: totalQualityResponses,
      percentages: {
        yes: overallTotal > 0 ? ((totalYes / overallTotal) * 100).toFixed(1) : "0.0",
        no: overallTotal > 0 ? ((totalNo / overallTotal) * 100).toFixed(1) : "0.0",
        na: overallTotal > 0 ? ((totalNA / overallTotal) * 100).toFixed(1) : "0.0"
      }
    };

    const quizAccuracy = (totalCorrect + totalWrong > 0)
      ? ((totalCorrect / (totalCorrect + totalWrong)) * 100).toFixed(1)
      : "0.0";

    const quiz = {
      totalCorrect,
      totalWrong,
      accuracy: quizAccuracy,
      totalQuizQuestions
    };

    const summary = {
      total,
      pending,
      verified,
      rejected,
      lastUpdated: lastUpdated || new Date().toISOString()
    };

    const responsePayload = {
      summary,
      trend,
      sectionStats,
      overallQuality,
      quiz,
      locations: locationsAgg,
      qualityBreakdown,
      questionStats,
      globalStats: globalStatsRes || [],
      form: {
        id: form.id,
        _id: form._id,
        title: form.title,
        isGlobal: form.isGlobal,
        sections: form.sections || []
      }
    };

    const etag = `W/"${form.id || form._id}-${filterHash}-${summary.total}-${summary.lastUpdated ? new Date(summary.lastUpdated).getTime() : 0}"`;

    // Save to caches
    analyticsMemoryCache.set(cacheKey, { data: responsePayload, etag, timestamp: Date.now() });
    await redisSet(cacheKey, { data: responsePayload, etag }, 60);

    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'public, max-age=15, must-revalidate');

    if (req.headers['if-none-match'] === etag) {
      return res.status(304).end();
    }

    res.json({
      success: true,
      data: responsePayload
    });

  } catch (error) {
    console.error('Get form analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getFormResponsesPaginated = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 50, status, startDate, endDate, includePartial = 'false' } = req.query;

    const form = await findFormByIdentifier(id);
    if (!form) {
      return res.status(404).json({ success: false, message: 'Form not found' });
    }

    const questionIds = [id];
    if (form.id) questionIds.push(form.id);
    if (form._id) {
      questionIds.push(form._id.toString());
      if (mongoose.Types.ObjectId.isValid(form._id)) questionIds.push(form._id);
    }

    const query = { questionId: { $in: questionIds }, ...req.tenantFilter };
    if (includePartial !== 'true') {
      query.isSectionSubmit = { $ne: true };
    }
    if (status && status !== 'all') {
      query.status = status;
    }
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
      };
    } else if (startDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(startDate).setHours(23, 59, 59, 999))
      };
    }

    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit) || 50));

    const [responses, total] = await Promise.all([
      Response.find(query)
        .populate('tenantId', 'name companyName')
        .populate('assignedTo', 'username firstName lastName email')
        .populate('verifiedBy', 'username firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(limitNum)
        .skip((pageNum - 1) * limitNum)
        .lean(),
      Response.countDocuments(query)
    ]);

    const formattedResponses = responses.map(responseObj => ({
      ...responseObj,
      answers: responseObj.answers ? (responseObj.answers instanceof Map ? Object.fromEntries(responseObj.answers) : responseObj.answers) : {},
      responseRanks: responseObj.responseRanks ? (responseObj.responseRanks instanceof Map ? Object.fromEntries(responseObj.responseRanks) : responseObj.responseRanks) : {},
      submissionMetadata: responseObj.submissionMetadata || null
    }));

    const pages = Math.ceil(total / limitNum) || 1;

    res.json({
      success: true,
      data: {
        responses: formattedResponses,
        total,
        page: pageNum,
        pages,
        limit: limitNum,
        pagination: {
          total,
          page: pageNum,
          pages,
          limit: limitNum
        }
      }
    });
  } catch (error) {
    console.error('getFormResponsesPaginated error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// New endpoint for creating forms with follow-up question configuration
export const createFormWithFollowUp = async (req, res) => {
  try {
    const {
      title,
      description,
      logoUrl,
      imageUrl,
      options = ['Option A', 'Option B', 'Option C', 'Option D'],
      followUpConfig = {
        'Option A': { hasFollowUp: true, required: true },
        'Option B': { hasFollowUp: false, required: false },
        'Option C': { hasFollowUp: false, required: false },
        'Option D': { hasFollowUp: true, required: true }
      }
    } = req.body;

    const formId = uuidv4();

    // Create main question with 4 options
    const mainQuestion = {
      id: `main-${uuidv4()}`,
      text: title,
      type: 'radio',
      required: true,
      options: options,
      description: description
    };

    // Create follow-up questions for options that need them
    const followUpQuestions = [];

    options.forEach((option, index) => {
      const config = followUpConfig[option];
      if (config && config.hasFollowUp) {
        followUpQuestions.push({
          id: `followup-${option.toLowerCase().replace(/\s+/g, '-')}-${uuidv4()}`,
          text: `Please provide additional details for ${option}:`,
          type: 'paragraph',
          required: config.required,
          showWhen: {
            questionId: mainQuestion.id,
            value: option
          },
          parentId: mainQuestion.id,
          description: `This follow-up question is ${config.required ? 'mandatory' : 'optional'} for ${option}`
        });
      }
    });

    const formData = {
      id: formId,
      title,
      description,
      logoUrl,
      imageUrl,
      sections: [{
        id: `section-${uuidv4()}`,
        title: 'Main Section',
        description: 'Please select one option and provide follow-up details if required',
        questions: [mainQuestion, ...followUpQuestions]
      }],
      followUpQuestions,
      isVisible: false,
      createdBy: req.user._id,
      tenantId: req.user?.tenantId,
      permissions: {
        canRespond: ['all'],
        canViewResponses: [req.user.role],
        canEdit: [req.user.role],
        canAddFollowUp: [req.user.role],
        canDelete: [req.user.role]
      }
    };

    const form = new Form(formData);
    await form.save();

    res.status(201).json({
      success: true,
      message: 'Form with follow-up questions created successfully',
      data: {
        form,
        followUpConfig
      }
    });

  } catch (error) {
    console.error('Create form with follow-up error:', error);

    if (error.code === 11000 || error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message || 'Form validation error'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Update follow-up question configuration
export const updateFollowUpConfig = async (req, res) => {
  try {
    const { id } = req.params;
    const { followUpConfig } = req.body;

    // Use the helper function to find form by either custom id or MongoDB _id
    const form = await findFormByIdentifier(id);

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Check permissions
    if (form.createdBy && req.user._id && form.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify your own forms.'
      });
    }

    // For admin, ensure they can only modify forms in their tenant
    if (req.user.role === 'admin' && form.tenantId && req.user.tenantId && form.tenantId.toString() !== req.user.tenantId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify forms in your organization.'
      });
    }

    // Update follow-up questions based on new configuration
    const updatedFollowUpQuestions = [];

    if (form.sections.length > 0 && form.sections[0].questions.length > 0) {
      const mainQuestion = form.sections[0].questions[0];

      if (mainQuestion.options) {
        mainQuestion.options.forEach(option => {
          const config = followUpConfig[option];
          if (config && config.hasFollowUp) {
            // Find existing follow-up question or create new one
            const existingFollowUp = form.followUpQuestions.find(
              fq => fq.showWhen && fq.showWhen.value === option
            );

            if (existingFollowUp) {
              existingFollowUp.required = config.required;
              existingFollowUp.description = `This follow-up question is ${config.required ? 'mandatory' : 'optional'} for ${option}`;
              updatedFollowUpQuestions.push(existingFollowUp);
            } else {
              updatedFollowUpQuestions.push({
                id: `followup-${option.toLowerCase().replace(/\s+/g, '-')}-${uuidv4()}`,
                text: `Please provide additional details for ${option}:`,
                type: 'paragraph',
                required: config.required,
                showWhen: {
                  questionId: mainQuestion.id,
                  value: option
                },
                parentId: mainQuestion.id,
                description: `This follow-up question is ${config.required ? 'mandatory' : 'optional'} for ${option}`
              });
            }
          }
        });
      }
    }

    form.followUpQuestions = updatedFollowUpQuestions;
    if (form.sections.length > 0) {
      form.sections[0].questions = [
        form.sections[0].questions[0], // Keep main question
        ...updatedFollowUpQuestions
      ];
    }

    await form.save();

    res.json({
      success: true,
      message: 'Follow-up configuration updated successfully',
      data: {
        form,
        followUpConfig
      }
    });

  } catch (error) {
    console.error('Update follow-up config error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get follow-up configuration for a form
export const getFollowUpConfig = async (req, res) => {
  try {
    const { id } = req.params;

    // Use the helper function to find form by either custom id or MongoDB _id
    const form = await findFormByIdentifier(id);

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    const followUpConfig = {};

    if (form.sections.length > 0 && form.sections[0].questions.length > 0) {
      const mainQuestion = form.sections[0].questions[0];

      if (mainQuestion.options) {
        mainQuestion.options.forEach(option => {
          const followUpQuestion = form.followUpQuestions.find(
            fq => fq.showWhen && fq.showWhen.value === option
          );

          followUpConfig[option] = {
            hasFollowUp: !!followUpQuestion,
            required: followUpQuestion ? followUpQuestion.required : false
          };
        });
      }
    }

    res.json({
      success: true,
      data: {
        formId: form.id,
        title: form.title,
        followUpConfig
      }
    });

  } catch (error) {
    console.error('Get follow-up config error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Link child form to parent form
export const linkChildForm = async (req, res) => {
  try {
    const { id } = req.params; // Parent form ID
    const { childFormId } = req.body;

    if (!childFormId) {
      return res.status(400).json({
        success: false,
        message: 'childFormId is required'
      });
    }

    // Find parent form
    const parentForm = await findFormByIdentifier(id);
    if (!parentForm) {
      return res.status(404).json({
        success: false,
        message: 'Parent form not found'
      });
    }

    // Find child form
    const childForm = await findFormByIdentifier(childFormId);
    if (!childForm) {
      return res.status(404).json({
        success: false,
        message: 'Child form not found'
      });
    }

    // Check if forms belong to the same tenant
    if (parentForm.tenantId.toString() !== childForm.tenantId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Parent and child forms must belong to the same organization'
      });
    }

    // Check permissions
    if (parentForm.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify your own forms.'
      });
    }

    // Initialize childForms array if it doesn't exist
    if (!parentForm.childForms) {
      parentForm.childForms = [];
    }

    // Check if child form is already linked
    const existingLink = parentForm.childForms.find(
      cf => cf.formId === childForm.id
    );

    if (existingLink) {
      return res.status(400).json({
        success: false,
        message: 'This form is already linked as a child form'
      });
    }

    // Add child form
    const order = parentForm.childForms.length;
    parentForm.childForms.push({
      formId: childForm.id,
      formTitle: childForm.title,
      order
    });

    await parentForm.save();

    res.json({
      success: true,
      message: 'Child form linked successfully',
      data: {
        parentForm,
        childForm: {
          formId: childForm.id,
          formTitle: childForm.title,
          order
        }
      }
    });

  } catch (error) {
    console.error('Link child form error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Unlink child form from parent form
export const unlinkChildForm = async (req, res) => {
  try {
    const { id, childFormId } = req.params;

    const parentForm = await findFormByIdentifier(id);
    if (!parentForm) {
      return res.status(404).json({
        success: false,
        message: 'Parent form not found'
      });
    }

    // Check permissions
    if (parentForm.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify your own forms.'
      });
    }

    if (!parentForm.childForms || parentForm.childForms.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No child forms linked to this parent form'
      });
    }

    const initialLength = parentForm.childForms.length;
    parentForm.childForms = parentForm.childForms.filter(
      cf => cf.formId !== childFormId
    );

    if (parentForm.childForms.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Child form not found in parent form'
      });
    }

    // Reorder remaining child forms
    parentForm.childForms.forEach((cf, index) => {
      cf.order = index;
    });

    await parentForm.save();

    res.json({
      success: true,
      message: 'Child form unlinked successfully',
      data: { parentForm }
    });

  } catch (error) {
    console.error('Unlink child form error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get child forms for a parent form
export const getChildForms = async (req, res) => {
  try {
    const { id } = req.params;

    const parentForm = await findFormByIdentifier(id);
    if (!parentForm) {
      return res.status(404).json({
        success: false,
        message: 'Parent form not found'
      });
    }

    // Get full details of child forms
    const childFormDetails = [];
    if (parentForm.childForms && parentForm.childForms.length > 0) {
      for (const childRef of parentForm.childForms) {
        const childForm = await findFormByIdentifier(childRef.formId);
        if (childForm) {
          childFormDetails.push({
            id: childForm.id,
            _id: childForm._id,
            title: childForm.title,
            description: childForm.description,
            isVisible: childForm.isVisible,
            isActive: childForm.isActive,
            order: childRef.order
          });
        }
      }
    }

    // Sort by order
    childFormDetails.sort((a, b) => a.order - b.order);

    res.json({
      success: true,
      data: {
        parentFormId: parentForm.id,
        parentFormTitle: parentForm.title,
        childForms: childFormDetails
      }
    });

  } catch (error) {
    console.error('Get child forms error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Reorder child forms
export const reorderChildForms = async (req, res) => {
  try {
    const { id } = req.params;
    const { childFormOrder } = req.body; // Array of formIds in desired order

    if (!Array.isArray(childFormOrder)) {
      return res.status(400).json({
        success: false,
        message: 'childFormOrder must be an array'
      });
    }

    const parentForm = await findFormByIdentifier(id);
    if (!parentForm) {
      return res.status(404).json({
        success: false,
        message: 'Parent form not found'
      });
    }

    // Check permissions
    if (parentForm.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only modify your own forms.'
      });
    }

    if (!parentForm.childForms || parentForm.childForms.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No child forms linked to this parent form'
      });
    }

    // Create a map of formId to child form data
    const childFormsMap = new Map();
    parentForm.childForms.forEach(cf => {
      childFormsMap.set(cf.formId, cf);
    });

    // Reorder based on provided array
    const reorderedChildForms = [];
    childFormOrder.forEach((formId, index) => {
      const childForm = childFormsMap.get(formId);
      if (childForm) {
        childForm.order = index;
        reorderedChildForms.push(childForm);
      }
    });

    parentForm.childForms = reorderedChildForms;
    await parentForm.save();

    res.json({
      success: true,
      message: 'Child forms reordered successfully',
      data: { parentForm }
    });

  } catch (error) {
    console.error('Reorder child forms error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const setSectionBranching = async (req, res) => {
  try {
    const { id } = req.params;
    const { rules } = req.body;

    if (!Array.isArray(rules)) {
      return res.status(400).json({
        success: false,
        message: 'Rules must be an array'
      });
    }

    const form = await findFormByIdentifier(id);
    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Validate tenant access safely (allow superadmin access to all)
    if (req.user && req.user.role !== 'superadmin' && !form.isGlobal) {
      const formTenantStr = form.tenantId ? form.tenantId.toString() : null;
      const userTenantStr = req.user && req.user.tenantId ? req.user.tenantId.toString() : null;
      const isCreator = Boolean(form.createdBy && req.user._id && form.createdBy.toString() === req.user._id.toString());
      const isOwned = Boolean(formTenantStr && userTenantStr && formTenantStr === userTenantStr);
      const isShared = Boolean(form.sharedWithTenants && userTenantStr && form.sharedWithTenants.some(tId => tId && tId.toString() === userTenantStr));
      if (!isCreator && !isOwned && !isShared) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }
    }

    // Unpack nested or flat rules
    const flatRules = [];
    rules.forEach(rule => {
      if (!rule) return;
      if (Array.isArray(rule.rules)) {
        rule.rules.forEach(innerRule => {
          if (innerRule) {
            flatRules.push({
              questionId: rule.questionId,
              sectionId: rule.sectionId,
              optionLabel: innerRule.optionLabel,
              optionIndex: innerRule.optionIndex,
              targetSectionId: innerRule.targetSectionId,
              isOtherOption: innerRule.isOtherOption || false
            });
          }
        });
      } else if (Array.isArray(rule.branchingRules)) {
        rule.branchingRules.forEach(innerRule => {
          if (innerRule) {
            flatRules.push({
              questionId: rule.questionId,
              sectionId: rule.sectionId,
              optionLabel: innerRule.optionLabel,
              optionIndex: innerRule.optionIndex,
              targetSectionId: innerRule.targetSectionId,
              isOtherOption: innerRule.isOtherOption || false
            });
          }
        });
      } else {
        flatRules.push(rule);
      }
    });

    // Clean and validate rules - only keep rules with non-empty required fields
    const validatedRules = flatRules
      .filter(rule =>
        rule &&
        rule.questionId && String(rule.questionId).trim() !== '' &&
        rule.sectionId && String(rule.sectionId).trim() !== '' &&
        rule.optionLabel && String(rule.optionLabel).trim() !== '' &&
        rule.targetSectionId && String(rule.targetSectionId).trim() !== ''
      )
      .map(rule => ({
        questionId: String(rule.questionId).trim(),
        sectionId: String(rule.sectionId).trim(),
        optionLabel: String(rule.optionLabel).trim(),
        optionIndex: typeof rule.optionIndex === 'number' ? rule.optionIndex : undefined,
        targetSectionId: String(rule.targetSectionId).trim(),
        isOtherOption: Boolean(rule.isOtherOption)
      }));

    await Form.updateOne(
      { _id: form._id },
      { $set: { sectionBranching: validatedRules } }
    );

    res.status(200).json({
      success: true,
      message: 'Section branching rules saved successfully',
      data: { sectionBranching: validatedRules }
    });
  } catch (error) {
    console.error('Set section branching error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
};

const extractBranchingRulesFromForm = (form) => {
  const rules = [...(form.sectionBranching || [])];
  if (form.sections && Array.isArray(form.sections)) {
    const extractFromQuestions = (questions, sectionId) => {
      (questions || []).forEach(q => {
        if (q.branchingRules && Array.isArray(q.branchingRules)) {
          q.branchingRules.forEach(r => {
            if (!rules.some(existing => existing.questionId === q.id && existing.optionLabel === r.optionLabel)) {
              rules.push({
                questionId: q.id,
                sectionId: sectionId,
                optionLabel: r.optionLabel,
                targetSectionId: r.targetSectionId,
                isOtherOption: r.isOtherOption || false
              });
            }
          });
        }
        if (q.followUpQuestions && Array.isArray(q.followUpQuestions)) {
          extractFromQuestions(q.followUpQuestions, sectionId);
        }
      });
    };
    form.sections.forEach(sec => extractFromQuestions(sec.questions, sec.id || sec._id));
  }
  return rules;
};

export const getSectionBranching = async (req, res) => {
  try {
    const { id } = req.params;

    const form = await findFormByIdentifier(id);
    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Validate tenant access (allow superadmin access to all)
    if (req.user && req.user.role !== 'superadmin' && !form.isGlobal) {
      const formTenantStr = form.tenantId ? form.tenantId.toString() : null;
      const userTenantStr = req.user && req.user.tenantId ? req.user.tenantId.toString() : null;
      const isOwned = Boolean(formTenantStr && userTenantStr && formTenantStr === userTenantStr);
      const isShared = Boolean(form.sharedWithTenants && userTenantStr && form.sharedWithTenants.some(tId => tId && tId.toString() === userTenantStr));
      if (!isOwned && !isShared) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }
    }

    res.status(200).json({
      success: true,
      data: { sectionBranching: extractBranchingRulesFromForm(form) }
    });
  } catch (error) {
    console.error('Get section branching error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getSectionBranchingPublic = async (req, res) => {
  try {
    const { id, tenantSlug } = req.params;

    // Fetch tenant by slug
    const Tenant = mongoose.model('Tenant');
    const tenant = await Tenant.findOne({ slug: tenantSlug });
    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found'
      });
    }

    const form = await findFormByIdentifier(id);
    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Check if form is visible and belongs to or is shared with correct tenant
    const isOwnedByTenant = form.tenantId && form.tenantId.toString() === tenant._id.toString();
    const isSharedWithTenant = form.sharedWithTenants && form.sharedWithTenants.some(tId => tId && tId.toString() === tenant._id.toString());

    if (!form.isVisible || (!isOwnedByTenant && !isSharedWithTenant)) {
      return res.status(403).json({
        success: false,
        message: 'Form not accessible'
      });
    }

    res.status(200).json({
      success: true,
      data: { sectionBranching: extractBranchingRulesFromForm(form) }
    });
  } catch (error) {
    console.error('Get section branching public error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Import form from simplified CSV template
export const importFormFromCSV = async (req, res) => {
  try {
    console.log('=== Import Form from CSV ===');
    console.log('User:', req.user?.email, 'Role:', req.user?.role);

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: 'No CSV file provided'
      });
    }

    // Determine tenantId based on user role
    let tenantId;
    if (req.user.role === 'superadmin') {
      tenantId = req.body.tenantId;
      if (!tenantId) {
        return res.status(400).json({
          success: false,
          message: 'tenantId is required for superadmin'
        });
      }
    } else {
      tenantId = req.user.tenantId;
      if (!tenantId) {
        return res.status(400).json({
          success: false,
          message: 'User does not have a tenantId assigned'
        });
      }
    }

    // Validate tenantId
    if (!mongoose.Types.ObjectId.isValid(tenantId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid tenantId format'
      });
    }

    // Convert buffer to string
    const csvData = req.file.buffer.toString('utf-8');

    // Import the parser
    const { parseSimplifiedCSVForm, validateSubmitButtons } = await import('../utils/csvFormParser.js');

    // Parse CSV
    const formData = parseSimplifiedCSVForm(csvData, {
      id: uuidv4(),
      createdBy: req.user._id,
      tenantId: tenantId,
      isVisible: false  // Default to private
    });

    // Validate submit buttons
    const validation = validateSubmitButtons(formData);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        issues: validation.issues
      });
    }

    // Normalize all question types before form creation (handles spaces/slashes)
    const normalizeQuestionTypes = (question) => {
      const typeMap = {
        // Legacy/UI type names - without spaces/slashes
        'shorttext': 'text', 'shortint': 'text',
        'multiplechoice': 'radio',
        'longtext': 'paragraph', 'longinput': 'paragraph',
        'dropdown': 'select', 'checkboxes': 'checkbox',
        'fileupload': 'file', 'file upload': 'file',

        // Yes/No variations
        'yesnona': 'yesNoNA', 'yesno': 'yesNoNA',

        // Core types - pass through
        'email': 'email', 'url': 'url', 'tel': 'tel',
        'date': 'date', 'time': 'time', 'file': 'file', 'range': 'range',
        'rating': 'rating', 'scale': 'scale', 'radio-grid': 'radio-grid',
        'radiogrid': 'radio-grid', 'checkbox-grid': 'checkbox-grid', 'checkboxgrid': 'checkbox-grid',
        'radio-image': 'radio-image', 'radioimage': 'radio-image',
        'search-select': 'search-select', 'searchselect': 'search-select',
        'number': 'number', 'location': 'location',
        'boolean': 'boolean', 'textarea': 'textarea',
        'text': 'text', 'radio': 'radio', 'paragraph': 'paragraph',
        'select': 'select', 'checkbox': 'checkbox', 'productnpstgwbuckets': 'productNPSTGWBuckets', 'productnpstgrbuckets': 'productNPSTGRBuckets',
        'servicenpstgrbuckets': 'serviceNPSTGRBuckets',
        'service-nps-tgr-buckets': 'serviceNPSTGRBuckets',
        'servicenpstgwbuckets': 'serviceNPSTGWBuckets',
        'service-nps-tgw-buckets': 'serviceNPSTGWBuckets'
      };

      if (question?.type) {
        let normalizedType = String(question.type)
          .toLowerCase()
          .trim()
          .replace(/\s+/g, ' ')
          .replace(/\s*\/\s*/g, '');

        question.type = typeMap[normalizedType] || typeMap[normalizedType.replace(/\s/g, '')] || question.type;
      }

      if (question?.type === 'file') {
        if (Array.isArray(question.allowedFileTypes)) {
          question.allowedFileTypes = question.allowedFileTypes.filter((type) =>
            ALLOWED_FILE_TYPES.includes(type)
          );
          if (question.allowedFileTypes.length === 0) {
            delete question.allowedFileTypes;
          }
        } else if (question?.allowedFileTypes !== undefined) {
          delete question.allowedFileTypes;
        }
      } else if (question?.allowedFileTypes !== undefined) {
        delete question.allowedFileTypes;
      }
      if (Array.isArray(question?.followUpQuestions)) {
        question.followUpQuestions = question.followUpQuestions.map(fq => normalizeQuestionTypes(fq));
      }
      return question;
    };

    // Normalize all sections
    if (Array.isArray(formData.sections)) {
      formData.sections.forEach(section => {
        if (Array.isArray(section.questions)) {
          section.questions = section.questions.map(q => normalizeQuestionTypes(q));
        }
      });
    }

    // Normalize top-level follow-up questions
    if (Array.isArray(formData.followUpQuestions)) {
      formData.followUpQuestions = formData.followUpQuestions.map(q => normalizeQuestionTypes(q));
    }

    // Create form
    const form = new Form(formData);
    await form.save();

    console.log('Form imported successfully from CSV with ID:', form.id);

    // Extract unique parameters from questions (SubParam1, SubParam2)
    const parametersToCreate = new Set();
    const extractParameters = (question) => {
      if (question.subParam1) parametersToCreate.add(question.subParam1);
      if (question.subParam2) parametersToCreate.add(question.subParam2);
      if (Array.isArray(question.followUpQuestions)) {
        question.followUpQuestions.forEach(extractParameters);
      }
    };

    if (Array.isArray(formData.sections)) {
      formData.sections.forEach(section => {
        if (Array.isArray(section.questions)) {
          section.questions.forEach(extractParameters);
        }
      });
    }

    // Create parameters for this form
    const parameterPromises = Array.from(parametersToCreate).map(paramName =>
      Parameter.create({
        name: paramName,
        type: 'main',
        formId: form._id,
        tenantId: tenantId,
        createdBy: req.user._id
      }).catch(err => {
        console.warn(`Failed to create parameter "${paramName}":`, err.message);
        return null;
      })
    );

    await Promise.all(parameterPromises);
    console.log(`Created ${parametersToCreate.size} parameters for form`);

    res.status(201).json({
      success: true,
      message: 'Form imported successfully from CSV',
      data: { form }
    });

  } catch (error) {
    console.error('CSV import error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'CSV import failed'
    });
  }
};

export const getGlobalFormStats = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('[DEBUG] getGlobalFormStats - formId:', id);

    const form = await findFormByIdentifier(id);

    if (!form) {
      console.log('[DEBUG] getGlobalFormStats - Form not found');
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    const formMongoId = form._id;
    const formCustomId = form.id;
    console.log('[DEBUG] getGlobalFormStats - Form found:', {
      mongoId: formMongoId.toString(),
      customId: formCustomId
    });

    const matchOrConditions = [];
    if (formCustomId) matchOrConditions.push({ questionId: formCustomId });
    if (formMongoId) {
      matchOrConditions.push({ questionId: formMongoId.toString() });
      matchOrConditions.push({ questionId: formMongoId });
    }

    // High performance DB aggregation - count & get last response grouped by tenantId
    const aggregatedStats = await Response.aggregate([
      {
        $match: {
          $or: matchOrConditions,
          isSectionSubmit: { $ne: true }
        }
      },
      {
        $group: {
          _id: "$tenantId",
          responseCount: { $sum: 1 },
          lastResponse: { $max: "$createdAt" }
        }
      }
    ]);

    console.log(`[DEBUG] getGlobalFormStats - Aggregated ${aggregatedStats.length} tenant buckets`);

    const statsMap = new Map();
    const tenantIdsToFetch = [];

    for (const stat of aggregatedStats) {
      let tidStr = 'unassigned';
      if (stat._id) {
        tidStr = stat._id.toString();
        if (mongoose.Types.ObjectId.isValid(stat._id)) {
          tenantIdsToFetch.push(stat._id);
        }
      }

      statsMap.set(tidStr, {
        tenantId: tidStr === 'unassigned' ? null : tidStr,
        tenantName: tidStr === 'unassigned' ? 'General / Direct' : 'Unknown',
        companyName: tidStr === 'unassigned' ? 'General / Direct' : 'Unknown',
        responseCount: stat.responseCount,
        lastResponse: stat.lastResponse
      });
    }

    // Fetch tenant metadata in a single query
    if (tenantIdsToFetch.length > 0) {
      const tenants = await Tenant.find({ _id: { $in: tenantIdsToFetch } })
        .select('_id name companyName')
        .lean();

      tenants.forEach(tenant => {
        const tidStr = tenant._id.toString();
        if (statsMap.has(tidStr)) {
          const item = statsMap.get(tidStr);
          item.tenantName = tenant.name || item.tenantName;
          item.companyName = tenant.companyName || tenant.name || item.companyName;
        }
      });
    }

    // Also fetch all tenants assigned to this global form (sharedWithTenants) so 0-submission tenants are included
    const assignedTenantIds = (form.sharedWithTenants || []).map(id => id.toString());

    if (assignedTenantIds.length > 0) {
      const assignedTenants = await Tenant.find({
        _id: { $in: assignedTenantIds }
      }).select('_id name companyName').lean();

      assignedTenants.forEach(tenant => {
        const tidStr = tenant._id.toString();
        if (!statsMap.has(tidStr)) {
          statsMap.set(tidStr, {
            tenantId: tenant._id,
            tenantName: tenant.name || 'Unknown',
            companyName: tenant.companyName || tenant.name || 'Unknown',
            responseCount: 0,
            lastResponse: null
          });
        } else {
          const item = statsMap.get(tidStr);
          if (item.tenantName === 'Unknown' || item.companyName === 'Unknown') {
            item.tenantName = tenant.name || item.tenantName;
            item.companyName = tenant.companyName || tenant.name || item.companyName;
          }
        }
      });
    }

    const stats = Array.from(statsMap.values()).sort((a, b) => b.responseCount - a.responseCount);

    console.log(`[DEBUG] getGlobalFormStats - Complete, total stats entries: ${stats.length}`);

    res.json({
      success: true,
      data: {
        stats: stats || []
      }
    });
  } catch (error) {
    console.error('[ERROR] getGlobalFormStats:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error'
    });
  }
};
export const submitPublicResponse = async (req, res) => {
  try {
    const { id } = req.params;
    const { inviteId, answers, location, isSectionSubmit, sectionIndex } = req.body;

    console.log("=".repeat(50));
    console.log("📝 PUBLIC SUBMISSION DEBUG");
    console.log("=".repeat(50));
    console.log("Form ID:", id);
    console.log("Invite ID:", inviteId);
    console.log("Is Section Submit:", isSectionSubmit);
    console.log("Section Index:", sectionIndex);
    console.log("Answers keys:", Object.keys(answers || {}));
    console.log("Location:", location);

    if (!inviteId) {
      console.log("❌ No inviteId provided");
      return res.status(400).json({
        success: false,
        message: 'Invite ID is required'
      });
    }

    // Import models
    const FormInvite = mongoose.model('FormInvite');
    const Form = mongoose.model('Form');

    console.log("🔍 Searching for invite with:");
    console.log("  formId:", id);
    console.log("  inviteId:", inviteId);

    // First, find the invite (don't filter by status yet)
    const invite = await FormInvite.findOne({
      formId: id,
      inviteId: inviteId
    });

    console.log("📊 Invite found:", invite ? "YES" : "NO");

    if (invite) {
      console.log("  Invite details:");
      console.log("    - Status:", invite.status);
      console.log("    - Email:", invite.email);
      console.log("    - Created:", invite.createdAt);
      console.log("    - Sent:", invite.sentAt);
      console.log("    - Responded:", invite.respondedAt);
    } else {
      // Check if any invites exist for this form
      const allInvites = await FormInvite.find({ formId: id }).limit(5);
      console.log(`📋 Total invites for this form: ${allInvites.length}`);
      if (allInvites.length > 0) {
        console.log("Sample invite IDs in DB:");
        allInvites.forEach((inv, idx) => {
          console.log(`  ${idx + 1}. ${inv.inviteId} (${inv.status})`);
        });
      }
    }

    if (!invite) {
      return res.status(403).json({
        success: false,
        message: 'Invalid invite'
      });
    }

    // Check if already responded
    if (invite.status === 'responded' && !isSectionSubmit) {
      console.log("⚠️ Invite already responded at:", invite.respondedAt);
      return res.status(409).json({
        success: false,
        message: 'ALREADY_SUBMITTED',
        data: {
          email: invite.email,
          submittedAt: invite.respondedAt
        }
      });
    }

    // Get the form
    const form = await Form.findOne({ id: id });
    console.log("📋 Form found:", form ? "YES" : "NO");

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    console.log("✅ All validations passed, creating response...");

    const submissionMetadata = await collectSubmissionMetadata(req, {
      includeLocation: form.locationEnabled !== false,
    });

    // Set source based on invite channel
    if (invite.notificationChannels && invite.notificationChannels.length > 0) {
      submissionMetadata.source = invite.notificationChannels[0];
    } else if (invite.phone) {
      submissionMetadata.source = 'sms'; // Default if phone exists but no channel recorded
    } else {
      submissionMetadata.source = 'email'; // Default fallback
    }

    if (location && typeof location === 'object') {
      const { latitude, longitude, accuracy, source, capturedAt, city, region, country } = location;
      submissionMetadata.capturedLocation = {
        latitude: typeof latitude === 'number' ? latitude : null,
        longitude: typeof longitude === 'number' ? longitude : null,
        accuracy: typeof accuracy === 'number' ? accuracy : null,
        source: typeof source === 'string' ? source : 'browser',
        city: typeof city === 'string' ? city : null,
        region: typeof region === 'string' ? region : null,
        country: typeof country === 'string' ? country : null,
        capturedAt: capturedAt ? new Date(capturedAt) : new Date()
      };
      if (latitude && longitude) {
        submissionMetadata.location = {
          ...submissionMetadata.location,
          latitude,
          longitude,
          city: city || submissionMetadata.location?.city,
          region: region || submissionMetadata.location?.region,
          country: country || submissionMetadata.location?.country
        };
      }
    }

    // Create the response
    const response = new Response({
      id: uuidv4(),
      questionId: id,
      tenantId: form.tenantId,
      formId: id,
      inviteId: inviteId,
      answers: answers,
      location: location,
      isSectionSubmit: !!isSectionSubmit,
      sectionIndex: sectionIndex || null,
      submissionMetadata: submissionMetadata,
      submittedAt: new Date(),
      createdAt: new Date()
    });

    await response.save();
    console.log("✅ Response saved with ID:", response._id);

    // Update invite status only on final submission
    if (!isSectionSubmit) {
      invite.status = 'responded';
      invite.respondedAt = new Date();
      await invite.save();
      console.log("✅ Invite updated to responded");
    } else {
      console.log("✅ Partial section response saved");
    }

    res.json({
      success: true,
      message: 'SUCCESS',
      data: {
        responseId: response._id,
        inviteId: inviteId
      }
    });

  } catch (error) {
    console.error('❌ Error in public submission:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit form',
      error: error.message
    });
  }
};
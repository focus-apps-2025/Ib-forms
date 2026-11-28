import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { apiClient } from "../api/client";
import SectionContent from "./preview/SectionContent";
import ThankYouMessage from "./ThankYouMessage";
import {
  MapPin,
  RefreshCw,
  CheckCircle2,
  ChevronUp,
  ChevronDown,
  Loader2,
  Sun,
  Moon,
  AlertTriangle,
  Database,
} from "lucide-react";
// import { useFormPersistence } from "../hooks/useFormPersistence";
import { useTheme } from "../context/ThemeContext";
import { useNotification } from "../context/NotificationContext";
import { useLanguage } from "../context/LanguageContext";
import { LanguageToggle } from "./common/LanguageToggle";
import { useQuestionLogic } from "../hooks/useQuestionLogic";
import { useAuth } from "../context/AuthContext";
import type { Question, Response, Section, FollowUpQuestion } from "../types";
import {
  getLevel2Options,
  getLevel3Options,
  getLevel4Options,
  getLevel5Options,
  getLevel6Options,
} from "../config/npsHierarchy";

interface Form {
  id: string;
  title: string;
  description: string;
  sections: any[];
  viewType?: "section-wise" | "question-wise";
  followUpQuestions?: any[];
  vehicleType?: string;     // 👈 add
  vehicle_type?: string;    // 👈 add
}

interface PreviewFormProps {
  questions?: Question[];
  onSubmit?: (response: Response) => Promise<void> | void;
  branchingRules?: any[];
  viewType?: "section-wise" | "question-wise";
  vehicleType?: string;
}

export default function PreviewForm({
  questions: propQuestions,
  onSubmit: propOnSubmit,
  branchingRules: propBranchingRules = [],
  viewType = "section-wise",
  vehicleType: propVehicleType,
}: PreviewFormProps) {

  const { t } = useLanguage();
  const { id: formId } = useParams<{ id: string }>();
  const { tenant } = useAuth();
  const tenantSlug = tenant?.slug;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inviteId = searchParams.get("inviteId");
  const [form, setForm] = useState<Form | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [branchingRules, setBranchingRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number;
  } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationConfirmed, setLocationConfirmed] = useState(true);
  const [reverseGeocoding, setReverseGeocoding] = useState(false);
  const [locationDisplayName, setLocationDisplayName] = useState<string | null>(
    null,
  );
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [navigationHistory, setNavigationHistory] = useState<number[]>([0]);
  const [loadedSectionIndices, setLoadedSectionIndices] = useState<Set<number>>(new Set([0]));
  const [validationErrors, setValidationErrors] = useState<Set<string>>(
    new Set(),
  );
  const [sectionSubmitting, setSectionSubmitting] = useState(false);
  const [suggestedAnswers, setSuggestedAnswers] = useState<Record<
    string,
    any
  > | null>(null);
  const [fetchingSuggestionsForId, setFetchingSuggestionsForId] = useState<
    string | null
  >(null);
  const [lastSuggestionSource, setLastSuggestionSource] = useState<
    string | null
  >(null);
  const { darkMode, toggleDarkMode } = useTheme();
  const {
    showSuccess,
    showConfirm,
    showError: showNotifyError,
  } = useNotification();
  const { getOrderedVisibleQuestions } = useQuestionLogic();

  const isValidFileInput = (value: any): boolean => {
    if (!value) return false;

    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        if (parsed && parsed.url && parsed.location) {
          return !!parsed.url;
        }
      } catch { }
      return value.trim().length > 0;
    }

    return false;
  };

  const isAnswerProvided = (q: any, answer: any) => {
    if (q.type === "file") {
      return isValidFileInput(answer);
    }
    if (q.type === "productNPSTGWBuckets" || q.type === "productNPSTGRBuckets" || q.type === "serviceNPSTGRBuckets" || q.type === "serviceNPSTGWBuckets" || q.type === "custom-hierarchy" || q.type === "hierarchical-choice") {
      if (!answer || typeof answer !== "object" || !answer.level1) return false;

      const customH = q.customHierarchy;

      // Level 2
      const l2Opts = getLevel2Options(answer.level1, customH, q.type);
      if (l2Opts.length > 0 && !answer.level2) return false;

      // Level 3
      if (answer.level2) {
        const l3Opts = getLevel3Options(answer.level1, answer.level2, customH, q.type);
        if (l3Opts.length > 0 && !answer.level3) return false;
      }

      // Level 4
      if (answer.level3) {
        const l4Opts = getLevel4Options(
          answer.level1,
          answer.level2,
          answer.level3,
          customH,
          q.type
        );
        if (l4Opts.length > 0 && !answer.level4) return false;
      }

      // Level 5
      if (answer.level4) {
        const l5Opts = getLevel5Options(
          answer.level1,
          answer.level2,
          answer.level3,
          answer.level4,
          customH,
          q.type
        );
        if (l5Opts.length > 0 && !answer.level5) return false;
      }

      // Level 6
      if (answer.level5) {
        const l6Opts = getLevel6Options(
          answer.level1,
          answer.level2,
          answer.level3,
          answer.level4,
          answer.level5,
          customH,
          q.type
        );
        if (l6Opts.length > 0 && !answer.level6) return false;
      }

      return true;
    }
    if (q.type === "checkbox") {
      return Array.isArray(answer) && answer.length > 0;
    }
    if (
      q.type === "radio-grid" ||
      q.type === "checkbox-grid" ||
      q.type === "grid"
    ) {
      if (!answer || typeof answer !== "object") return false;

      const rows = q.gridOptions?.rows || q.rows || [];
      if (rows.length === 0) return true;

      // Strict validation: every row must be answered
      return rows.every((row: any) => {
        const rowId = typeof row === "string" ? row : row.id || row;
        const rowAnswer = answer[rowId];
        if (q.type === "checkbox-grid") {
          return Array.isArray(rowAnswer) && rowAnswer.length > 0;
        }
        return (
          rowAnswer !== undefined &&
          rowAnswer !== null &&
          String(rowAnswer).trim() !== ""
        );
      });
    }
    return (
      answer !== undefined && answer !== null && String(answer).trim() !== ""
    );
  };

  const validateSections = (sectionsToValidate: any[]) => {
    console.log(
      "[validateSections] Starting validation for sections:",
      sectionsToValidate.map((s) => s.title),
    );
    let isValid = true;
    const newErrors = new Set<string>();

    sectionsToValidate.forEach((section) => {
      if (!section) return;

      console.log(
        `[validateSections] Validating section: "${section.title}" (ID: ${section.id})`,
      );

      // Include subsections in validation
      const allQuestions = [...section.questions];
      const subSections =
        form?.sections.filter(
          (s) => s.isSubsection && s.parentSectionId === section.id,
        ) || [];

      console.log(
        `[validateSections]   Found ${subSections.length} subsections for this section`,
      );
      subSections.forEach((ss) => {
        allQuestions.push(...ss.questions);
      });

      // Get visible questions based on answers and logic
      const visibleQuestions = getOrderedVisibleQuestions(
        allQuestions,
        answers,
      );

      console.log(
        `[validateSections]   ${visibleQuestions.length} visible questions to check`,
      );

      visibleQuestions.forEach((q) => {
        if (!q.required) return;

        const qId = q.id || (q as any)._id;
        if (!qId) return;

        const answer = answers[qId];
        const provided = isAnswerProvided(q, answer);

        if (!provided) {
          console.warn(
            `[validateSections]   ❌ Validation FAILED for question: "${q.text}" (ID: ${qId})`,
          );
          isValid = false;
          newErrors.add(qId);
        }
      });
    });

    setValidationErrors(newErrors);
    console.log(
      "[validateSections] Final result:",
      isValid ? "PASSED" : "FAILED",
      "Errors:",
      Array.from(newErrors),
    );

    if (!isValid) {
      showNotifyError("Please fill in all required questions");
      setTimeout(() => {
        const firstError = document.querySelector('[data-error="true"]');
        if (firstError) {
          firstError.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);
    }

    return isValid;
  };

  // No persistence in preview mode
  const clearSavedData = () => {
    console.log("[PreviewForm] clearSavedData called (no-op in preview)");
  };
  /*
  const { clearSavedData } = useFormPersistence({
    formId: formId || "preview",
    answers: answers,
    onResponsesRestore: setAnswers,
  });
  */

  useEffect(() => {
    const fetchForm = async () => {
      // If we have propQuestions, use them to build the form state
      if (propQuestions && propQuestions.length > 0) {
        const firstQ: any = propQuestions[0];   // 👈 declared FIRST

        const mockForm: Form = {
          id: formId || "preview",
          title: "Preview Form",
          description: "This is a preview of your form",
          sections: [],
          viewType: viewType,
          vehicleType: propVehicleType || firstQ?.vehicleType || firstQ?.vehicle_type,
        };

        // Propagate vehicleType into every top-level section so the
        // fallback chain in the render site below can resolve it from
        // any subsection instead of only from the first question.
        mockForm.sections = mockForm.sections.map((section: any) => ({
          ...section,
          vehicleType: (section as any)?.vehicleType || mockForm.vehicleType,
          vehicle_type: (section as any)?.vehicle_type || mockForm.vehicleType,
        }));

        // If the first question has sections, use them
        if (firstQ.sections && firstQ.sections.length > 0) {
          mockForm.title = firstQ.title;
          mockForm.description = firstQ.description;
          mockForm.sections = firstQ.sections;
        } else {
          // Flattened structure, create default section
          mockForm.sections = [
            {
              id: "default",
              title: firstQ.title,
              description: firstQ.description,
              questions: propQuestions,
            },
          ];
        }

        // Apply flattening logic to propQuestions if needed
        mockForm.sections = mockForm.sections.map((section: any) => {
          const allQuestions: any[] = [];
          const flattenQuestions = (questions: any[], parentId?: string) => {
            (questions || []).forEach((question: any) => {
              const { followUpQuestions, ...mainQuestion } = question;
              if (parentId && !mainQuestion.showWhen) {
                mainQuestion.showWhen = {
                  questionId: parentId,
                  value: mainQuestion.showWhen?.value || "",
                };
              }
              allQuestions.push(mainQuestion);
              if (followUpQuestions && followUpQuestions.length > 0) {
                flattenQuestions(followUpQuestions, question.id);
              }
            });
          };
          flattenQuestions(section.questions || []);
          return {
            ...section,
            id: section.id || section._id,
            questions: allQuestions,
          };
        });

        setForm(mockForm);
        setBranchingRules(propBranchingRules);
        setLoading(false);
        return;
      }

      if (!formId) return;

      try {
        const response = await apiClient.getPublicForm(
          formId,
          tenantSlug,
          inviteId,
        );
        const fetchedForm = response.form;

        if (
          fetchedForm &&
          (!fetchedForm.sections || fetchedForm.sections.length === 0)
        ) {
          fetchedForm.sections = [
            {
              id: "default",
              title: fetchedForm.title,
              description: fetchedForm.description,
              questions: fetchedForm.followUpQuestions || [],
            },
          ];
        }

        if (fetchedForm && fetchedForm.sections) {
          fetchedForm.sections = fetchedForm.sections.map((section: any) => {
            const allQuestions: any[] = [];

            const flattenQuestions = (questions: any[], parentId?: string) => {
              (questions || []).forEach((question: any) => {
                // Add the main question
                const { followUpQuestions, ...mainQuestion } = question;

                if (parentId && !mainQuestion.showWhen) {
                  mainQuestion.showWhen = {
                    questionId: parentId,
                    value: mainQuestion.showWhen?.value || "",
                  };
                }

                allQuestions.push(mainQuestion);

                // Recursively add follow-up questions
                if (followUpQuestions && followUpQuestions.length > 0) {
                  flattenQuestions(followUpQuestions, question.id);
                }
              });
            };

            flattenQuestions(section.questions || []);

            // Propagate vehicleType into every section so the render-site
            // fallback chain can resolve it from any subsection, not only
            // from the first question of the first section.
            return {
              ...section,
              id: section.id || section._id,
              nextSectionId:
                section.nextSectionId || (section as any)._nextSectionId,
              questions: allQuestions,
              vehicleType: (section as any)?.vehicleType || fetchedForm.vehicleType || (section as any)?.vehicle_type,
              vehicle_type: (section as any)?.vehicle_type || fetchedForm.vehicle_type || (section as any)?.vehicleType,
            };

            return {
              ...section,
              id: section.id || section._id,
              nextSectionId:
                section.nextSectionId || (section as any)._nextSectionId,
              questions: allQuestions,
            };
          });
        }

        console.log("🔥 [API RESPONSE] vehicleType:", fetchedForm?.vehicleType);

        setForm({
          ...fetchedForm,
          vehicleType: fetchedForm.vehicleType || fetchedForm.vehicle_type || propVehicleType || "2W_BIKE"
        });

        // Fetch branching rules
        try {
          const rulesResponse = await apiClient.getSectionBranchingPublic(
            formId,
            tenantSlug,
          );
          if (rulesResponse && rulesResponse.sectionBranching) {
            setBranchingRules(rulesResponse.sectionBranching);
            console.log(
              `[PreviewForm] Loaded ${rulesResponse.sectionBranching.length} branching rules`,
            );
          }
        } catch (rulesErr) {
          console.warn(
            "[PreviewForm] Failed to fetch branching rules:",
            rulesErr,
          );
        }
      } catch (err: any) {
        if (err.response?.message === "ALREADY_SUBMITTED") {
          showConfirm(
            "You have already responded to this form using this link. Are you sure you want to re-submit? Your previous response will be kept, but a new one will be created.",
            async () => {
              // User chose to continue, now we need to actually fetch the form
              // but without the inviteId so it doesn't trigger the error again
              try {
                const response = await apiClient.getPublicForm(
                  formId!,
                  tenantSlug,
                );
                setForm(response.form);

                // Also fetch rules in this fallback path
                const rulesResponse = await apiClient.getSectionBranchingPublic(
                  formId!,
                  tenantSlug,
                );
                if (rulesResponse && rulesResponse.sectionBranching) {
                  setBranchingRules(rulesResponse.sectionBranching);
                }
              } catch (retryErr: any) {
                setError("Failed to load form after confirmation");
              }
            },
            "Already Responded",
            "Yes, Continue",
            "Go Home",
            () => navigate(`/${tenantSlug}`),
          );
          return;
        }
        setError("Failed to load form");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchForm();
  }, [formId, tenantSlug, propQuestions, propBranchingRules]);

  useEffect(() => {
    // Check permission status first
    if ("permissions" in navigator) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then(function (permissionStatus) {
          if (permissionStatus.state === "denied") {
            setLocationError(
              "Location access denied. Please enable location permissions in your browser settings and refresh the page.",
            );
            return;
          }
          // Proceed to get location
          getLocation();
        })
        .catch(() => {
          // Fallback if permissions API not supported
          getLocation();
        });
    } else {
      getLocation();
    }

    const getLocation = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocation({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
            });
            setLocationError(null);
          },
          (err) => {
            console.warn("Location access denied or unavailable:", err.message);
            setLocationError(
              "Location access denied. Please enable location permissions in your browser settings and refresh the page.",
            );
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000, // 5 minutes
          },
        );
      } else {
        setLocationError("Geolocation is not supported by this browser.");
      }
    };
  }, []);

  // Reverse geocode location to get display name using BigDataCloud (Free, No CORS, No API Key)
  useEffect(() => {
    const reverseGeocode = async () => {
      if (!location || locationDisplayName || reverseGeocoding) return;

      setReverseGeocoding(true);
      try {
        const response = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${location.latitude}&longitude=${location.longitude}&localityLanguage=en`,
        );

        if (response.ok) {
          const data = await response.json();
          // Construct a display name from the structured data
          const parts = [
            data.locality,
            data.city,
            data.principalSubdivision,
            data.countryName,
          ].filter(Boolean);

          if (parts.length > 0) {
            setLocationDisplayName(parts.join(", "));
          }
        }
      } catch (error) {
        console.warn("Reverse geocoding failed:", error);
      } finally {
        setReverseGeocoding(false);
      }
    };

    reverseGeocode();
  }, [location, locationDisplayName, reverseGeocoding]);

  const handleConfirmLocation = () => {
    setLocationConfirmed(true);
  };

  const handleRefreshLocation = () => {
    setLocation(null);
    setLocationError(null);
    setLocationDisplayName(null);
    // Check permission status first
    if ("permissions" in navigator) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then(function (permissionStatus) {
          if (permissionStatus.state === "denied") {
            setLocationError(
              "Location access denied. Please enable location permissions in your browser settings and refresh the page.",
            );
            return;
          }
          // Proceed to get location
          getLocation();
        })
        .catch(() => {
          // Fallback if permissions API not supported
          getLocation();
        });
    } else {
      getLocation();
    }

    const getLocation = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocation({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
            });
            setLocationError(null);
          },
          (err) => {
            console.warn("Location access denied or unavailable:", err.message);
            setLocationError(
              "Location access denied. Please enable location permissions in your browser settings and refresh the page.",
            );
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000, // 5 minutes
          },
        );
      } else {
        setLocationError("Geolocation is not supported by this browser.");
      }
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("[handleSubmit] Start. formId:", formId);
    if (!form || !formId) {
      console.warn("[handleSubmit] No form or formId, returning");
      return;
    }

    const mainSections = getMainSections();
    // Only validate sections that are in the navigation history
    const historyIndices = Array.from(new Set(navigationHistory)); // Unique indices in history
    const sectionsToValidate = mainSections.filter((_, idx) =>
      historyIndices.includes(idx),
    );

    console.log("[handleSubmit] Main sections count:", mainSections.length);
    console.log("[handleSubmit] History steps:", navigationHistory.length);
    console.log(
      "[handleSubmit] Unique visited sections:",
      historyIndices.length,
    );

    if (!validateSections(sectionsToValidate)) {
      console.warn("[handleSubmit] Validation failed, returning");
      return;
    }

    console.log("[handleSubmit] Validation passed, showing confirmation");
    showConfirm(
      "Are you sure you want to submit your response? You won't be able to change it later.",
      async () => {
        console.log("[handleSubmit] User confirmed, calling performSubmission");
        await performSubmission();
      },
      "Confirm Submission",
      "Submit Now",
      "Review Form",
    );
  };

  const performSubmission = async () => {
    console.log("[performSubmission] Start");
    setSubmitting(true);
    try {
      const submissionData: any = {
        answers: answers,
        inviteId: inviteId || null,
      };

      if (location) {
        submissionData.location = {
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          source: "browser",
          capturedAt: new Date().toISOString(),
        };
      }

      // If propOnSubmit is provided, it means we are in a special preview mode (e.g. FormCreator)
      if (propOnSubmit) {
        await propOnSubmit({
          id: "preview-response",
          formId: formId || "preview",
          answers: answers,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        } as any);
        showSuccess("Preview submission successful!");
        return;
      }

      if (!formId) return;

      console.log(
        `[performSubmission] Calling API: submitResponse(${formId}, ${tenantSlug})`,
      );
      const response = await apiClient.submitResponse(
        formId,
        tenantSlug,
        submissionData,
      );
      console.log("[performSubmission] API Success:", response);

      clearSavedData();

      // Check for follow-up form redirection based on answers (Prioritize this over child forms)
      let followUpFormId: string | null = null;
      if (form && form.sections) {
        for (const section of form.sections) {
          if (!section.questions) continue;
          for (const question of section.questions) {
            const answer = answers[question.id];
            if (answer && question.followUpConfig) {
              if (Array.isArray(answer)) {
                for (const val of answer) {
                  if (question.followUpConfig[val]?.linkedFormId) {
                    followUpFormId = question.followUpConfig[val].linkedFormId;
                    break;
                  }
                }
              } else if (question.followUpConfig[answer]?.linkedFormId) {
                followUpFormId = question.followUpConfig[answer].linkedFormId;
              }
            }
            if (followUpFormId) break;
          }
          if (followUpFormId) break;
        }
      }

      if (followUpFormId) {
        showConfirm(
          `Form submitted successfully! You will now be redirected to a follow-up form.`,
          () => navigate(`/${tenantSlug}/forms/${followUpFormId}`),
          "Success",
          "Continue",
          "Go Home",
          () => navigate(`/${tenantSlug}`),
        );
        return;
      }

      // Check if parent form has child forms
      try {
        const childFormsData = await apiClient.getChildForms(formId);
        if (childFormsData.childForms && childFormsData.childForms.length > 0) {
          // Get the first active and visible child form
          const nextChildForm = childFormsData.childForms.find(
            (cf: any) => cf.isActive && cf.isVisible,
          );

          if (nextChildForm) {
            // Show success message with redirection info
            showConfirm(
              `Form submitted successfully! You will now be redirected to the next form: "${nextChildForm.title}"`,
              () => navigate(`/${tenantSlug}/forms/${nextChildForm.id}`),
              "Success",
              "Continue",
              "Go Home",
              () => navigate(`/${tenantSlug}`),
            );
            return;
          }
        }
      } catch (childFormErr) {
        console.warn("Could not fetch child forms:", childFormErr);
        // Continue with normal flow if child forms check fails
      }

      showSuccess("Form submitted successfully!");
      setSubmitted(true);
    } catch (err) {
      showNotifyError("Failed to submit form");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResponseChange = (questionId: string, value: any) => {
    console.log(
      `[PreviewForm] Answer change - Question: ${questionId}, Value:`,
      value,
    );
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));

    // Helper to get suggested value for a question ID
    const getExistingSuggestion = (qId: string) => {
      if (!suggestedAnswers) return null;
      if (suggestedAnswers[qId] !== undefined) return suggestedAnswers[qId];
      const prefixedId = qId.startsWith("_") ? qId : `_${qId}`;
      if (suggestedAnswers[prefixedId] !== undefined)
        return suggestedAnswers[prefixedId];
      const unprefixedId = qId.startsWith("_") ? qId.substring(1) : qId;
      if (suggestedAnswers[unprefixedId] !== undefined)
        return suggestedAnswers[unprefixedId];
      return null;
    };

    // Find the question to check if tracking is enabled
    const allFormQuestions =
      form?.sections?.flatMap((s: any) => {
        const qs = [...(s.questions || [])];
        if (s.subsections) {
          s.subsections.forEach((ss: any) => {
            if (ss.questions) qs.push(...ss.questions);
          });
        }
        return qs;
      }) || [];

    const question = allFormQuestions.find(
      (q) => (q.id || (q as any)._id) === questionId,
    );
    const isTrackingEnabled =
      question?.trackResponseRank === true ||
      String(question?.trackResponseRank) === "true";

    // Trigger suggestions ONLY if tracking is enabled and input is meaningful
    const isMeaningful =
      (typeof value === "string" && value.trim().length >= 2) ||
      typeof value === "number";

    // Skip trigger if value matches existing suggestion (already selected)
    const currentMatchingSuggestion = getExistingSuggestion(questionId);
    const isAlreadySuggested =
      currentMatchingSuggestion !== null &&
      String(currentMatchingSuggestion).trim().toLowerCase() ===
      String(value).trim().toLowerCase();

    if (isTrackingEnabled && isMeaningful && formId && !isAlreadySuggested) {
      console.log(
        `[PreviewForm] Input is meaningful, checking for suggestions... (Fetching for: ${fetchingSuggestionsForId})`,
      );
      // Clear previous timeout if exists to debounce
      const timeoutId = (window as any)._suggestionTimeout;
      if (timeoutId) clearTimeout(timeoutId);

      (window as any)._suggestionTimeout = setTimeout(() => {
        // Only fetch if not already fetching for THIS question OR if the fetch is taking too long
        if (fetchingSuggestionsForId !== questionId) {
          fetchSuggestions(questionId, value);
        } else {
          console.log(
            "[PreviewForm] Already fetching suggestions for this question, skipping this debounce cycle",
          );
        }
      }, 800); // Faster debounce for better responsiveness
    }
  };

  const fetchSuggestions = async (questionId: string, value: any) => {
    if (!formId) return;

    // Helper to get suggested value for a question ID
    const getExistingSuggestion = (qId: string) => {
      if (!suggestedAnswers) return null;
      if (suggestedAnswers[qId] !== undefined) return suggestedAnswers[qId];
      const prefixedId = qId.startsWith("_") ? qId : `_${qId}`;
      if (suggestedAnswers[prefixedId] !== undefined)
        return suggestedAnswers[prefixedId];
      const unprefixedId = qId.startsWith("_") ? qId.substring(1) : qId;
      if (suggestedAnswers[unprefixedId] !== undefined)
        return suggestedAnswers[unprefixedId];
      return null;
    };

    // Don't re-fetch if:
    // 1. We just showed a suggestion from the exact same search source
    // 2. The value being set is already the one we have as a suggestion (e.g. user clicked a pill)
    const currentMatchingSuggestion = getExistingSuggestion(questionId);
    if (
      lastSuggestionSource === `${questionId}:${value}` ||
      (currentMatchingSuggestion !== null &&
        String(currentMatchingSuggestion).trim().toLowerCase() ===
        String(value).trim().toLowerCase())
    ) {
      console.log(
        "[PreviewForm] Skipping fetch: already have this match or same source",
      );
      return;
    }

    try {
      console.log(
        `[PreviewForm] Fetching suggestions from API - Question: ${questionId}, Value: ${value}, Tenant: ${tenantSlug}`,
      );
      setFetchingSuggestionsForId(questionId);

      // Do NOT clear old suggestions immediately to avoid flickering UI for other fields
      // This ensures that when you choose a suggestion for Q1, Q2/Q3 suggestions stay visible during the brief refresh

      const result = await apiClient.getSuggestedAnswers(
        formId,
        questionId,
        value,
        tenantSlug,
      );

      console.log("[PreviewForm] API Result:", result);
      setLastSuggestionSource(`${questionId}:${value}`);

      if (result && result.suggestedAnswers) {
        // result.suggestedAnswers is the actual Map of answers
        const suggestions = result.suggestedAnswers;

        // Count answers OTHER THAN the one currently being typed
        const totalAnswersCount = Object.keys(suggestions).filter((key) => {
          return (
            suggestions[key] !== null &&
            suggestions[key] !== undefined &&
            String(suggestions[key]).trim() !== ""
          );
        }).length;

        const hasSubstantialData = totalAnswersCount > 0;

        console.log(
          `[PreviewForm] Found suggestions. Total answers count: ${totalAnswersCount}. Substantial: ${hasSubstantialData}`,
        );

        setSuggestedAnswers({
          ...suggestions,
          _is_substantial: hasSubstantialData,
          _no_match: false,
        });

        showSuccess("Previous answers found!");
      } else {
        console.log(
          "[PreviewForm] No suggestions returned from API, marking as no-match",
        );
        setSuggestedAnswers({ _no_match: true });
      }
    } catch (err) {
      console.error("[PreviewForm] Failed to fetch suggestions:", err);
    } finally {
      // Only clear if it was us who set it
      setFetchingSuggestionsForId((prev) =>
        prev === questionId ? null : prev,
      );
    }
  };

  const applySuggestions = (specificAnswers?: Record<string, any>) => {
    const suggestionsToApply = specificAnswers || suggestedAnswers;
    if (!suggestionsToApply || suggestionsToApply._no_match) return;

    console.log("[PreviewForm] Applying suggestions:", suggestionsToApply);

    // Helper to get all questions including follow-ups recursively
    const getAllQuestions = (questions: any[]): any[] => {
      let all: any[] = [];
      (questions || []).forEach((q) => {
        all.push(q);
        if (q.followUpQuestions && q.followUpQuestions.length > 0) {
          all = all.concat(getAllQuestions(q.followUpQuestions));
        }
      });
      return all;
    };

    // Find all questions across sections and subsections
    const allFormQuestions: any[] = [];
    form?.sections?.forEach((s: any) => {
      allFormQuestions.push(...getAllQuestions(s.questions));
      if (s.subsections) {
        s.subsections.forEach((ss: any) => {
          allFormQuestions.push(...getAllQuestions(ss.questions));
        });
      }
    });

    // Also include top-level follow-up questions
    if (form?.followUpQuestions) {
      allFormQuestions.push(...getAllQuestions(form.followUpQuestions));
    }

    setAnswers((prev) => {
      const newAnswers = { ...prev };

      Object.keys(suggestionsToApply).forEach((key) => {
        if (key.startsWith("_")) return; // Skip internal flags

        const val = suggestionsToApply[key];
        if (val === null || val === undefined || String(val).trim() === "")
          return;

        // Find question by ID, _id, or fuzzy ID matching (handle prefixes)
        const question = allFormQuestions.find((q) => {
          const qId = q.id || (q as any)._id;
          return (
            qId === key ||
            qId.toLowerCase() === key.toLowerCase() ||
            qId.replace(/^_/, "") === key.replace(/^_/, "") ||
            key.replace(/^_/, "") === qId.replace(/^_/, "")
          );
        });

        if (question) {
          const qId = question.id || (question as any)._id;
          const isTrackingEnabled =
            question.trackResponseRank === true ||
            String(question.trackResponseRank) === "true";

          if (isTrackingEnabled) {
            newAnswers[qId] = val;
          }
        }
      });

      return newAnswers;
    });

    if (!specificAnswers) {
      setSuggestedAnswers(null);
      setLastSuggestionSource(null);
    }
    showSuccess("Form auto-filled from historical records!");
  };

  const handleLoadSampleData = () => {
    if (!form) return;

    const sampleResponses: Record<string, any> = { ...answers };

    // Helper to get all questions including follow-ups recursively
    const getAllQuestions = (questions: any[]): any[] => {
      let all: any[] = [];
      (questions || []).forEach((q) => {
        all.push(q);
        if (q.followUpQuestions && q.followUpQuestions.length > 0) {
          all = all.concat(getAllQuestions(q.followUpQuestions));
        }
      });
      return all;
    };

    // Collect all questions from all sections and subsections
    const allFormQuestions: any[] = [];
    form.sections.forEach((section: any) => {
      allFormQuestions.push(...getAllQuestions(section.questions));
      if (section.subsections) {
        section.subsections.forEach((ss: any) => {
          allFormQuestions.push(...getAllQuestions(ss.questions));
        });
      }
    });

    // Also include top-level follow-up questions
    if (form.followUpQuestions) {
      allFormQuestions.push(...getAllQuestions(form.followUpQuestions));
    }

    allFormQuestions.forEach((question: any) => {
      const qId = question.id || question._id;
      if (!qId) return;

      // Skip if already answered
      if (sampleResponses[qId] !== undefined && sampleResponses[qId] !== "")
        return;

      switch (question.type) {
        case "text":
        case "paragraph":
        case "email":
        case "tel":
        case "url":
          sampleResponses[qId] = `Sample ${question.text || qId}`;
          break;
        case "number":
          sampleResponses[qId] = 42;
          break;
        case "radio":
        case "select":
        case "dropdown":
        case "yesNoNA":
        case "radio-image":
        case "search-select":
          if (question.options && question.options.length > 0) {
            sampleResponses[qId] =
              question.options[0].label || question.options[0];
          } else if (question.type === "yesNoNA") {
            sampleResponses[qId] = "Yes";
          }
          break;
        case "checkbox":
        case "multiple_choice":
          if (question.options && question.options.length > 0) {
            sampleResponses[qId] = [
              question.options[0].label || question.options[0],
            ];
          }
          break;
        case "rating":
        case "rating-number":
        case "satisfaction-rating":
          sampleResponses[qId] = 5;
          break;
        case "scale":
          sampleResponses[qId] = 5;
          break;
        case "slider":
        case "slider-feedback":
          sampleResponses[qId] = 50;
          break;
        case "date":
          sampleResponses[qId] = new Date().toISOString().split("T")[0];
          break;
        case "time":
          sampleResponses[qId] = "12:00";
          break;
        case "datetime":
          sampleResponses[qId] = new Date().toISOString().slice(0, 16);
          break;
        case "emoji-reaction":
        case "emoji-reaction-feedback":
          sampleResponses[qId] = "happy";
          break;
        case "emoji-star":
        case "emoji-star-feedback":
          sampleResponses[qId] = 4;
          break;
        case "grid":
        case "radio-grid":
        case "checkbox-grid":
          if (question.rows && question.columns) {
            const gridData: any = {};
            question.rows.forEach((row: any) => {
              const rId = row.id || row;
              gridData[rId] = question.columns[0].id || question.columns[0];
            });
            sampleResponses[qId] = gridData;
          }
          break;
      }
    });

    setAnswers(sampleResponses);
    showSuccess("Sample data loaded successfully for all questions!");
  };

  // Get main sections only (exclude subsections from the main list)
  const getMainSections = () => {
    if (!form) return [];
    const baseSections = form.sections.filter((s) => !s.isSubsection);

    // If viewType is question-wise, split each section into multiple virtual sections (one per question)
    const effectiveViewType =
      form?.viewType || (form as any)?.view_type || "section-wise";

    if (effectiveViewType === "question-wise") {
      const virtualSections: any[] = [];
      baseSections.forEach((section, sIdx) => {
        const visibleQuestions = getOrderedVisibleQuestions(
          section.questions,
          answers,
        );

        if (visibleQuestions.length === 0) {
          virtualSections.push({
            ...section,
            questions: [],
            isVirtual: true,
            originalSectionId: section.id,
            originalSectionIndex: sIdx,
            totalOriginalSections: baseSections.length,
            questionIndex: 0,
            totalQuestionsInSection: 0,
          });
        } else {
          visibleQuestions.forEach((q, qIdx) => {
            virtualSections.push({
              ...section,
              id: `${section.id}_v${qIdx}`,
              title: section.title,
              description: qIdx === 0 ? section.description : "",
              questions: [q],
              isVirtual: true,
              originalSectionId: section.id,
              originalSectionIndex: sIdx,
              totalOriginalSections: baseSections.length,
              questionIndex: qIdx,
              totalQuestionsInSection: visibleQuestions.length,
            });
          });
        }
      });
      return virtualSections;
    }

    return baseSections;
  };

  // Progressive Preloading Effect: Load Section 1 immediately for fast initial page open,
  // and asynchronously preload the next section (Section 2, 3...) as the user fills out the current section.
  useEffect(() => {
    if (!form || !form.sections) return;
    const mainSections = getMainSections();
    if (mainSections.length === 0) return;

    const nextIdx = currentSectionIndex + 1;
    if (nextIdx < mainSections.length && !loadedSectionIndices.has(nextIdx)) {
      const timer = setTimeout(() => {
        setLoadedSectionIndices((prev) => {
          const updated = new Set(prev);
          updated.add(currentSectionIndex);
          updated.add(nextIdx);
          return updated;
        });
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [currentSectionIndex, answers, form, loadedSectionIndices]);

  useEffect(() => {
    setLoadedSectionIndices((prev) => {
      if (prev.has(currentSectionIndex)) return prev;
      const updated = new Set(prev);
      updated.add(currentSectionIndex);
      return updated;
    });
  }, [currentSectionIndex]);

  // Calculate next section based on branching rules
  const getNextSectionIndex = () => {
    if (!form) return currentSectionIndex + 1;

    const mainSections = getMainSections();
    const currentMainSection = mainSections[currentSectionIndex];
    if (!currentMainSection) return currentSectionIndex + 1;

    const effectiveViewType =
      form?.viewType || (form as any)?.view_type || "section-wise";

    // If in question-wise mode and not on the last question of the original section, just go to next question
    if (effectiveViewType === "question-wise" && currentMainSection.isVirtual) {
      if (
        currentMainSection.questionIndex <
        currentMainSection.totalQuestionsInSection - 1
      ) {
        console.log(
          `[getNextSectionIndex] Question-wise: moving to next question in section`,
        );
        return currentSectionIndex + 1;
      }
      console.log(
        `[getNextSectionIndex] Question-wise: last question of section, checking branching/sequential...`,
      );
    }

    console.log(
      `[getNextSectionIndex] Evaluating navigation from: "${currentMainSection.title}" (index: ${currentSectionIndex})`,
    );

    // Get all sections in the current group (main + its subsections)
    const currentGroupSections = form.sections.filter(
      (s) =>
        s.id === currentMainSection.id ||
        (s.isSubsection && s.parentSectionId === currentMainSection.id),
    );
    const currentGroupSectionIds = currentGroupSections.map((s) => s.id);

    // Helper for matching rules
    const findMatchingRule = (question: any, userAnswer: any) => {
      if (userAnswer === undefined || userAnswer === null) return null;

      // Match by questionId primarily - find all rules for this specific question
      const questionRules = branchingRules.filter(
        (rule) => rule.questionId === question.id,
      );

      if (questionRules.length === 0) return null;

      // We only care about rules relevant to the *current group* to avoid logic from other parts of the form
      const matchingRules = questionRules.filter((rule) =>
        currentGroupSectionIds.includes(rule.sectionId),
      );

      for (const rule of matchingRules) {
        const ruleOptionLower = rule.optionLabel?.toLowerCase();
        const userAnswerStr = Array.isArray(userAnswer)
          ? userAnswer.join(",")
          : String(userAnswer);
        const userAnswerLower = userAnswerStr.toLowerCase();

        if (rule.isOtherOption) {
          const exactMatchExists = matchingRules.some(
            (r) =>
              !r.isOtherOption &&
              r.optionLabel?.toLowerCase() === userAnswerLower,
          );
          if (!exactMatchExists && userAnswerLower) return rule;
        } else if (Array.isArray(userAnswer)) {
          if (
            userAnswer.some(
              (val) => String(val).toLowerCase() === ruleOptionLower,
            )
          )
            return rule;
        } else if (userAnswerLower === ruleOptionLower) {
          return rule;
        }
      }
      return null;
    };

    // 1. Check all questions in the current section group for branching rules FIRST (Highest Priority)
    for (const section of currentGroupSections) {
      const visibleQuestions = getOrderedVisibleQuestions(
        section.questions,
        answers,
      );
      for (const question of visibleQuestions) {
        const matchedRule = findMatchingRule(question, answers[question.id]);
        if (matchedRule) {
          if (matchedRule.targetSectionId?.toLowerCase() === "end") {
            console.log(
              `[Branching] Terminating form via rule for question: "${question.text}"`,
            );
            return mainSections.length;
          }

          const targetSection = form.sections.find(
            (s) => s.id === matchedRule.targetSectionId && !s.isSubsection,
          );
          if (targetSection) {
            const targetIndex = mainSections.findIndex(
              (s) => s.id === targetSection.id,
            );
            if (targetIndex !== -1) {
              console.log(
                `[Branching] Question match! Moving to: "${targetSection.title}" (index: ${targetIndex})`,
              );
              return targetIndex;
            }
          }
        }
      }
    }

    // 2. Check for section-level navigation (After Section Action)
    if (currentMainSection.nextSectionId) {
      if (currentMainSection.nextSectionId.toLowerCase() === "end") {
        console.log(
          `[Section Action] Terminating form via section direct link`,
        );
        return mainSections.length;
      }

      const targetSection = form.sections.find(
        (s) => s.id === currentMainSection.nextSectionId && !s.isSubsection,
      );
      if (targetSection) {
        const targetIndex = mainSections.findIndex(
          (s) => s.id === targetSection.id,
        );
        if (targetIndex !== -1) {
          console.log(
            `[Section Action] Moving to: "${targetSection.title}" (index: ${targetIndex})`,
          );
          return targetIndex;
        }
      }
    }

    // Default to next available sequential index (skipping linked sections)
    const nextSequential = getNextSequentialIndex(currentSectionIndex);
    if (nextSequential !== -1) {
      console.log(
        `[Sequential] Moving to next available section: index ${nextSequential}`,
      );
      return nextSequential;
    }

    // No more sections
    return mainSections.length;
  };

  const handleSectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log(
      "[handleSectionSubmit] Start. currentSectionIndex:",
      currentSectionIndex,
    );
    if (!form || !formId) return;

    const mainSections = getMainSections();
    const currentMainSection = mainSections[currentSectionIndex];
    if (!validateSections([currentMainSection])) {
      console.warn("[handleSectionSubmit] Section validation failed");
      return;
    }

    setSectionSubmitting(true);
    try {
      const submissionData: any = {
        answers: answers,
        sectionIndex: currentSectionIndex,
        isSectionSubmit: true,
        inviteId: inviteId || null,
      };

      if (location) {
        submissionData.location = {
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          source: "browser",
          capturedAt: new Date().toISOString(),
        };
      }

      console.log(
        `[handleSectionSubmit] Submitting partial section response...`,
      );

      // If we are in preview mode (propOnSubmit exists), we don't necessarily need to hit the partial submission API
      // as we might not want to create real response records yet.
      if (!propOnSubmit && formId && formId !== "preview") {
        await apiClient.submitResponse(formId, tenantSlug, submissionData);
      } else {
        console.log(
          "[handleSectionSubmit] Skipping API call for partial submission in preview/mock mode",
        );
        // Simulate a small delay for better UX
        await new Promise((resolve) => setTimeout(resolve, 300));
      }

      const nextSectionIndex = getNextSectionIndex();
      console.log(
        "[handleSectionSubmit] getNextSectionIndex returned:",
        nextSectionIndex,
        "vs mainSections.length:",
        mainSections.length,
      );

      if (nextSectionIndex < mainSections.length) {
        setNavigationHistory((prev) => [...prev, nextSectionIndex]);
        setCurrentSectionIndex(nextSectionIndex);
        setLoadedSectionIndices((prev) => {
          const updated = new Set(prev);
          updated.add(nextSectionIndex);
          if (nextSectionIndex + 1 < mainSections.length) {
            updated.add(nextSectionIndex + 1);
          }
          return updated;
        });
        console.log(
          `[handleSectionSubmit] Navigation: Moving to section index: ${nextSectionIndex}`,
        );
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        // If it was the last section group, trigger final submit confirmation
        console.log(
          "[handleSectionSubmit] Next section index is at/past end, triggering handleSubmit",
        );
        handleSubmit(e);
      }
    } catch (err) {
      showNotifyError("Failed to submit section");
      console.error("[handleSectionSubmit] Error:", err);
    } finally {
      setSectionSubmitting(false);
    }
  };

  const handleNextSection = () => {
    const mainSections = getMainSections();
    const nextSectionIndex = getNextSectionIndex();
    if (form && nextSectionIndex < mainSections.length) {
      setNavigationHistory((prev) => [...prev, nextSectionIndex]);
      setCurrentSectionIndex(nextSectionIndex);
      setLoadedSectionIndices((prev) => {
        const updated = new Set(prev);
        updated.add(nextSectionIndex);
        if (nextSectionIndex + 1 < mainSections.length) {
          updated.add(nextSectionIndex + 1);
        }
        return updated;
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevSection = () => {
    if (navigationHistory.length > 1) {
      const newHistory = [...navigationHistory];
      newHistory.pop(); // Remove current section
      const prevSectionIndex = newHistory[newHistory.length - 1];

      console.log(
        `[handlePrevSection] Moving back from ${currentSectionIndex} to ${prevSectionIndex}. History count: ${newHistory.length}`,
      );

      setNavigationHistory(newHistory);
      setCurrentSectionIndex(prevSectionIndex);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      console.log(
        "[handlePrevSection] Already at the beginning of navigation history.",
      );
    }
  };

  // Get all section IDs that are targets of branching or direct links
  const getLinkedSectionIds = (): Set<string> => {
    const linkedIds = new Set<string>();
    if (!form) return linkedIds;

    // 1. Branching rules
    branchingRules.forEach((rule) => {
      if (
        rule.targetSectionId &&
        rule.targetSectionId.toLowerCase() !== "end"
      ) {
        linkedIds.add(rule.targetSectionId);
      }
    });

    // 2. Section-level direct links
    form.sections.forEach((section) => {
      if (
        section.nextSectionId &&
        section.nextSectionId.toLowerCase() !== "end"
      ) {
        linkedIds.add(section.nextSectionId);
      }
      // Also consider subsections (reached via logic/internal structure)
      if (section.isSubsection || (section as any).parentSectionId) {
        linkedIds.add(section.id || (section as any)._id);
      }
    });

    return linkedIds;
  };

  // Get next available sequential section index (skipping those that are linked)
  const getNextSequentialIndex = (currentIndex: number): number => {
    if (!form) return -1;
    const mainSections = getMainSections();
    const linkedSectionIds = getLinkedSectionIds();
    let nextIdx = currentIndex + 1;

    while (nextIdx < mainSections.length) {
      const sectionId = mainSections[nextIdx].id;
      if (!linkedSectionIds.has(sectionId)) {
        return nextIdx;
      }
      nextIdx++;
    }
    return -1;
  };

  const isLastSection = (() => {
    if (!form) return true;
    const mainSections = getMainSections();
    const currentMainSection = mainSections[currentSectionIndex];
    if (!currentMainSection) return true;

    // 1. Check for branching to 'end'
    const allSectionsToCheck = form.sections.filter(
      (s) =>
        s.id === currentMainSection.id ||
        (s.isSubsection && s.parentSectionId === currentMainSection.id),
    );

    for (const section of allSectionsToCheck) {
      const visibleQuestions = getOrderedVisibleQuestions(
        section.questions,
        answers,
      );
      for (const q of visibleQuestions) {
        const answer = answers[q.id];
        if (answer !== undefined && answer !== null) {
          const rule = (branchingRules || []).find(
            (r: any) =>
              r.sectionId === section.id &&
              r.questionId === q.id &&
              (Array.isArray(answer)
                ? answer.some(
                  (v) =>
                    v?.toString().toLowerCase() ===
                    r.optionLabel?.toLowerCase(),
                )
                : answer.toString().toLowerCase() ===
                r.optionLabel?.toLowerCase()),
          );

          if (
            rule?.targetSectionId &&
            rule.targetSectionId.toLowerCase() === "end"
          ) {
            return true;
          }
        }
      }
    }

    // 2. Explicitly marked as end via section navigation
    if (
      currentMainSection.nextSectionId &&
      currentMainSection.nextSectionId.toLowerCase() === "end"
    ) {
      return true;
    }

    // 3. Sequential check (skipping linked sections)
    const nextSequential = getNextSequentialIndex(currentSectionIndex);
    const hasBranchingToSection = allSectionsToCheck.some((section) =>
      section.questions.some((q) =>
        branchingRules.some(
          (rule) =>
            rule.sectionId === section.id &&
            rule.questionId === q.id &&
            rule.targetSectionId &&
            rule.targetSectionId.toLowerCase() !== "end",
        ),
      ),
    );
    const hasDirectLink =
      currentMainSection.nextSectionId &&
      currentMainSection.nextSectionId.toLowerCase() !== "end" &&
      form.sections.some((s) => s.id === currentMainSection.nextSectionId);

    return nextSequential === -1 && !hasBranchingToSection && !hasDirectLink;
  })();

  if (loading) {
    return (
      <div
        className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-400" : "bg-slate-50 text-slate-500"} flex flex-col items-center justify-center gap-3 transition-colors duration-300`}
      >
        <div className="relative">
          <div
            className={`h-12 w-12 rounded-full border-4 ${darkMode ? "border-slate-800" : "border-slate-200"} border-t-blue-500 animate-spin`}
          ></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="h-5 w-5 text-blue-500" />
          </div>
        </div>
        <p className="text-xs font-medium animate-pulse">Loading form...</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <ThankYouMessage
        redirectPath={propOnSubmit ? undefined : `/dashboard`}
        customMessage={form?.description}
      />
    );
  }

  if (error || !form) {
    return (
      <div
        className={`min-h-screen ${darkMode ? "bg-slate-950" : "bg-slate-50"} flex items-center justify-center p-4 transition-colors duration-300`}
      >
        <div
          className={`max-w-sm w-full ${darkMode ? "bg-red-500/10 border-red-500/20" : "bg-red-50 border-red-100"} border rounded-xl p-5 text-center`}
        >
          <div
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full ${darkMode ? "bg-red-500/20 text-red-500" : "bg-red-100 text-red-600"} mb-3`}
          >
            <MapPin className="h-5 w-5" />
          </div>
          <h3
            className={`text-base font-semibold ${darkMode ? "text-white" : "text-slate-900"} mb-1.5`}
          >
            Error
          </h3>
          <p
            className={`text-xs ${darkMode ? "text-red-400/80" : "text-red-500"} mb-5`}
          >
            {error || "Form not found"}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2 bg-red-500 text-white text-sm rounded-lg font-medium hover:bg-red-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!locationConfirmed) {
    return (
      <div
        className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-200" : "bg-slate-50 text-slate-700"} selection:bg-blue-500/30 text-xs transition-colors duration-300`}
      >
        {/* Decorative Background Elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div
            className={`absolute top-0 left-1/4 w-[400px] h-[400px] ${darkMode ? "bg-blue-600/5" : "bg-blue-600/10"} rounded-full blur-[100px] -translate-y-1/2`}
          />
          <div
            className={`absolute bottom-0 right-1/4 w-[400px] h-[400px] ${darkMode ? "bg-indigo-600/5" : "bg-indigo-600/10"} rounded-full blur-[100px] translate-y-1/2`}
          />
        </div>

        <div className="relative mx-auto max-w-2xl px-6 py-12">
          <div
            className={`mb-6 rounded-xl border ${darkMode ? "border-slate-800 bg-slate-900/40" : "border-slate-200 bg-white shadow-sm"} overflow-hidden backdrop-blur-sm`}
          >
            <div
              className={`border-b ${darkMode ? "border-slate-800 bg-slate-900/40" : "border-slate-100 bg-slate-50/50"} px-6 py-6`}
            >
              <h1
                className={`text-2xl font-black tracking-tight ${darkMode ? "text-white" : "text-slate-900"}`}
              >
                {form.title}
              </h1>
              {form.description && (
                <p
                  className={`mt-2 text-sm ${darkMode ? "text-slate-400" : "text-slate-500"} leading-relaxed`}
                >
                  {form.description}
                </p>
              )}
            </div>
          </div>

          <div
            className={`rounded-xl border ${darkMode ? "border-slate-800 bg-slate-900/40" : "border-slate-200 bg-white shadow-sm"} overflow-hidden backdrop-blur-sm`}
          >
            <div
              className={`border-b ${darkMode ? "border-slate-800 bg-slate-900/40" : "border-slate-100 bg-slate-50/50"} px-6 py-4 flex items-center justify-between`}
            >
              <h2
                className={`text-base font-bold ${darkMode ? "text-white" : "text-slate-900"}`}
              >
                Location Verification
              </h2>
              <button
                onClick={toggleDarkMode}
                className={`p-2 rounded-full transition-all duration-300 ${darkMode
                  ? "bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50"
                  : "bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200"
                  }`}
                title={
                  darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"
                }
              >
                {darkMode ? (
                  <Sun className="h-3.5 w-3.5" />
                ) : (
                  <Moon className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            <div className="p-6">
              <p
                className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-500"} leading-relaxed`}
              >
                Completing this step helps the school understand where answers
                are coming from. We will use the confirmed location details only
                for operational insights.
              </p>

              {location ? (
                <div
                  className={`mt-6 rounded-xl border ${darkMode ? "border-emerald-500/10 bg-emerald-500/5" : "border-emerald-100/50 bg-emerald-50/30"} p-6`}
                >
                  <div className="flex items-center gap-3 mb-5">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${darkMode ? "bg-emerald-500/20 text-emerald-400" : "bg-emerald-100 text-emerald-600"}`}
                    >
                      <MapPin className="h-4 w-4" />
                    </div>
                    <span
                      className={`text-sm font-bold ${darkMode ? "text-emerald-400" : "text-emerald-900"}`}
                    >
                      Location captured successfully
                    </span>
                  </div>
                  <div className="grid gap-5 text-xs sm:grid-cols-3">
                    <div>
                      <p
                        className={`font-bold ${darkMode ? "text-slate-300" : "text-slate-900"}`}
                      >
                        Coordinates
                      </p>
                      <p
                        className={`mt-1 font-mono ${darkMode ? "text-slate-500" : "text-slate-600"}`}
                      >
                        {location.latitude.toFixed(5)},{" "}
                        {location.longitude.toFixed(5)}
                      </p>
                    </div>
                    <div>
                      <p
                        className={`font-bold ${darkMode ? "text-slate-300" : "text-slate-900"}`}
                      >
                        Approximate area
                      </p>
                      <p
                        className={`mt-1 ${darkMode ? "text-slate-500" : "text-slate-600"} line-clamp-2`}
                      >
                        {locationDisplayName || "Loading..."}
                      </p>
                    </div>
                    <div>
                      <p
                        className={`font-bold ${darkMode ? "text-slate-300" : "text-slate-900"}`}
                      >
                        Accuracy
                      </p>
                      <p
                        className={`mt-1 ${darkMode ? "text-slate-500" : "text-slate-600"}`}
                      >
                        ±{Math.round(location.accuracy)}m
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <button
                      onClick={handleRefreshLocation}
                      className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all duration-200 ${darkMode
                        ? "bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                        }`}
                    >
                      <RefreshCw className="h-3 w-3" />
                      Refresh
                    </button>
                    <button
                      onClick={handleConfirmLocation}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-all duration-200 shadow-lg shadow-blue-500/10 active:scale-[0.98]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Confirm & Continue
                    </button>
                  </div>
                </div>
              ) : locationError ? (
                <div
                  className={`mt-6 rounded-xl border ${darkMode ? "border-red-500/10 bg-red-500/5" : "border-red-100/50 bg-red-50/30"} p-6`}
                >
                  <p
                    className={`text-xs font-bold ${darkMode ? "text-red-400" : "text-red-700"}`}
                  >
                    ⚠️ {locationError}
                  </p>
                  <button
                    onClick={() =>
                      locationError.includes("refresh")
                        ? window.location.reload()
                        : handleRefreshLocation()
                    }
                    className={`mt-4 w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all duration-200 ${darkMode
                      ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                      : "bg-red-50 text-red-700 hover:bg-red-100"
                      }`}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {locationError.includes("refresh")
                      ? "Refresh Page"
                      : "Try Again"}
                  </button>
                </div>
              ) : (
                <div
                  className={`mt-6 flex items-center gap-3 rounded-lg border ${darkMode ? "border-blue-500/20 bg-blue-500/5" : "border-blue-100 bg-blue-50/50"} px-6 py-4`}
                >
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600" />
                  <span
                    className={`text-xs font-bold ${darkMode ? "text-blue-400" : "text-blue-700"}`}
                  >
                    Capturing your location...
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-200" : "bg-slate-50 text-slate-700"} selection:bg-blue-500/30 text-xs sm:text-sm transition-colors duration-300`}
    >
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className={`absolute top-0 left-1/4 w-[400px] h-[400px] ${darkMode ? "bg-blue-600/5" : "bg-blue-600/10"} rounded-full blur-[100px] -translate-y-1/2`}
        />
        <div
          className={`absolute bottom-0 right-1/4 w-[400px] h-[400px] ${darkMode ? "bg-indigo-600/5" : "bg-indigo-600/10"} rounded-full blur-[100px] translate-y-1/2`}
        />
      </div>

      {/* Header Section */}
      <div
        className={`sticky top-16 -mt-16 z-50 border-b ${darkMode ? "border-slate-800 bg-slate-950/90" : "border-slate-200 bg-white/90"} backdrop-blur-xl transition-colors duration-300`}
      >
        <div className="w-full max-w-full mx-auto px-4 sm:px-8 lg:px-12 py-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-6">
            <div className="flex flex-col flex-1 min-w-0 w-full sm:w-auto">
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                <h1
                  className={`text-sm sm:text-base md:text-lg font-black tracking-tight ${darkMode ? "text-white" : "text-slate-900"} truncate`}
                >
                  {t(form.title)}
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap animate-pulse">
                  {t("Preview Mode")}
                </span>
              </div>
              {form.description && (
                <p
                  className={`text-xs font-medium leading-relaxed ${darkMode ? "text-slate-400" : "text-slate-500"} truncate sm:whitespace-normal`}
                >
                  {t(form.description)}
                </p>
              )}
            </div>

            {form.sections &&
              (() => {
                const mainSections = getMainSections();
                const currentSection = mainSections[currentSectionIndex];
                const totalSections = mainSections.length;

                let progressPercentage = 0;
                let progressLabel = "";
                const effectiveViewType =
                  form?.viewType || (form as any)?.view_type || "section-wise";

                if (
                  effectiveViewType === "question-wise" &&
                  currentSection?.isVirtual
                ) {
                  progressPercentage =
                    ((currentSection.originalSectionIndex + 1) /
                      currentSection.totalOriginalSections) *
                    100;
                  progressLabel = `${currentSection.originalSectionIndex + 1} / ${currentSection.totalOriginalSections}`;
                } else {
                  progressPercentage =
                    ((currentSectionIndex + 1) / totalSections) * 100;
                  progressLabel = `${currentSectionIndex + 1} / ${totalSections}`;
                }

                return (
                  <div className="flex items-center gap-3 w-full sm:w-auto sm:flex-1 sm:max-w-md justify-between sm:justify-end">
                    <div
                      className={`flex-1 h-1.5 overflow-hidden rounded-full ${darkMode ? "bg-slate-800" : "bg-slate-200"}`}
                    >
                      <div
                        className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)] transition-all duration-700 ease-out"
                        style={{
                          width: `${progressPercentage}%`,
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <span
                        className={`text-xs font-black ${darkMode ? "text-blue-400" : "text-blue-600"}`}
                      >
                        {Math.round(progressPercentage)}%
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-widest ${darkMode ? "text-slate-500" : "text-slate-400"}`}
                      >
                        {progressLabel}
                      </span>
                    </div>
                  </div>
                );
              })()}

            <div className="flex items-center gap-2 self-end sm:self-center">
              <LanguageToggle compact={true} />
              <button
                onClick={handleLoadSampleData}
                className={`p-2 rounded-full transition-all duration-300 ${darkMode
                  ? "bg-blue-500/10 text-blue-400 hover:text-white hover:bg-blue-500/20"
                  : "bg-blue-50 text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                  }`}
                title={t("Load Sample Data")}
              >
                <Database className="h-4 w-4" />
              </button>

              <button
                onClick={toggleDarkMode}
                className={`p-2 rounded-full transition-all duration-300 ${darkMode
                  ? "bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50"
                  : "bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200"
                  }`}
              >
                {darkMode ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative py-4 sm:py-8">
        <div className="w-full max-w-full mx-auto px-4 sm:px-8 lg:px-12">
          {/* Top Location Status Banner */}

          <form
            id="customer-form"
            onSubmit={handleSubmit}
            className="space-y-0"
          >
            {(() => {
              const mainSections = getMainSections();
              const currentMainSection = mainSections[currentSectionIndex];
              if (!currentMainSection) return null;

              const effectiveViewType =
                form?.viewType || (form as any)?.view_type || "section-wise";

              const subsections = form.sections.filter(
                (s) =>
                  s.isSubsection && s.parentSectionId === currentMainSection.id,
              );
              const allSectionsToDisplay = [currentMainSection, ...subsections];

              return (
                <div className="space-y-4">
                  {/* Suggestion Status Banner */}
                  {(fetchingSuggestionsForId ||
                    (suggestedAnswers && lastSuggestionSource)) && (
                      <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                        {fetchingSuggestionsForId ? (
                          <div
                            className={`flex items-center justify-between p-6 rounded-2xl border-2 ${darkMode ? "bg-blue-950/40 border-blue-500/50" : "bg-blue-50 border-blue-200"} shadow-2xl backdrop-blur-xl animate-pulse`}
                          >
                            <div className="flex items-center gap-5">
                              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-500/20 ring-4 ring-blue-500/10">
                                <RefreshCw className="h-6 w-6 text-blue-500 animate-spin" />
                              </div>
                              <div>
                                <p
                                  className={`text-sm font-black uppercase tracking-[0.2em] ${darkMode ? "text-blue-400" : "text-blue-600"}`}
                                >
                                  Searching Database...
                                </p>
                                <p
                                  className={`text-[11px] font-bold ${darkMode ? "text-slate-400" : "text-slate-500"}`}
                                >
                                  Checking for matching historical records
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : suggestedAnswers?._no_match ? (
                          <div
                            className={`flex items-center justify-between p-6 rounded-2xl border-2 ${darkMode ? "bg-slate-900/60 border-slate-700" : "bg-slate-100 border-slate-200"} shadow-xl backdrop-blur-md`}
                          >
                            <div className="flex items-center gap-5">
                              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-slate-500/10">
                                <AlertTriangle className="h-6 w-6 text-slate-400" />
                              </div>
                              <div>
                                <p
                                  className={`text-sm font-black uppercase tracking-[0.2em] ${darkMode ? "text-slate-400" : "text-slate-600"}`}
                                >
                                  No Match Found
                                </p>
                                <p
                                  className={`text-[11px] font-bold ${darkMode ? "text-slate-500" : "text-slate-500"}`}
                                >
                                  No previous data matches your entry
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSuggestedAnswers(null);
                                setLastSuggestionSource(null);
                              }}
                              className={`px-4 py-2 rounded-xl bg-slate-200/50 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-all font-black uppercase tracking-widest text-[10px] text-slate-500 dark:text-slate-400`}
                            >
                              Dismiss
                            </button>
                          </div>
                        ) : (
                          <div
                            className={`flex items-center justify-between p-6 rounded-2xl border-2 ${darkMode ? "bg-emerald-950/40 border-emerald-500/50" : "bg-emerald-50 border-emerald-200"} shadow-2xl shadow-emerald-500/10 backdrop-blur-xl animate-in zoom-in-95 duration-500`}
                          >
                            <div className="flex items-center gap-5">
                              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 ring-4 ring-emerald-500/10">
                                <CheckCircle2 className="h-6 w-6" />
                              </div>
                              <div>
                                <p
                                  className={`text-sm font-black uppercase tracking-[0.2em] ${darkMode ? "text-emerald-400" : "text-emerald-600"}`}
                                >
                                  Match Found!
                                </p>
                                <p
                                  className={`text-[11px] font-bold ${darkMode ? "text-emerald-500/70" : "text-emerald-600/70"}`}
                                >
                                  We found previous records for this keyword
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => setSuggestedAnswers(null)}
                                className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${darkMode ? "text-slate-500 hover:text-slate-300" : "text-slate-400 hover:text-slate-600"} transition-colors`}
                              >
                                Dismiss
                              </button>
                              {suggestedAnswers?._is_substantial && (
                                <button
                                  type="button"
                                  onClick={applySuggestions}
                                  className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-[0.15em] bg-emerald-600 text-white hover:bg-emerald-700 shadow-xl shadow-emerald-600/20 transition-all duration-300 transform active:scale-95 hover:-translate-y-0.5"
                                >
                                  Auto-Fill Everything
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                  <div
                    className={`rounded-xl border ${darkMode ? "border-slate-800 bg-slate-900/40" : "border-slate-200 bg-white shadow-sm shadow-slate-200/50"} overflow-hidden backdrop-blur-sm`}
                  >
                    <div
                      className={`border-b ${darkMode ? "border-slate-800 bg-slate-900/40" : "border-slate-100 bg-slate-50/50"} px-6 py-6`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className={`inline-flex items-center gap-2.5 ${(currentMainSection.title || (currentMainSection.description && currentMainSection.description !== form.description)) ? 'mb-3' : ''}`}>
                            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-600 text-white font-black text-[11px] shadow-lg shadow-blue-500/20">
                              {currentSectionIndex + 1}
                            </div>
                            <div className="flex flex-col">
                              <span
                                className={`text-[8px] font-black uppercase tracking-[0.25em] ${darkMode ? "text-slate-600" : "text-slate-400"}`}
                              >
                                {effectiveViewType === "question-wise" &&
                                  currentMainSection.isVirtual
                                  ? `Section ${currentMainSection.originalSectionIndex + 1}`
                                  : "Current Phase"}
                              </span>
                              <span
                                className={`text-[10px] font-bold ${darkMode ? "text-blue-400" : "text-blue-600"}`}
                              >
                                {effectiveViewType === "question-wise" &&
                                  currentMainSection.isVirtual ? (
                                  <>
                                    Question{" "}
                                    {currentMainSection.questionIndex + 1} of{" "}
                                    {currentMainSection.totalQuestionsInSection}
                                  </>
                                ) : (
                                  <>
                                    0{currentSectionIndex + 1} of 0
                                    {mainSections.length}
                                  </>
                                )}
                              </span>
                            </div>
                          </div>
                          {currentMainSection.title && currentMainSection.title !== form.title && (
                            <h2
                              className={`text-lg font-black tracking-tight ${darkMode ? "text-white" : "text-slate-900"}`}
                            >
                              {currentMainSection.title ||
                                currentMainSection.name}
                            </h2>
                          )}
                          {currentMainSection.description &&
                            currentMainSection.description !==
                            form.description && (
                              <p
                                className={`mt-1 text-xs ${darkMode ? "text-slate-500" : "text-slate-500"}`}
                              >
                                {currentMainSection.description}
                              </p>
                            )}
                        </div>
                      </div>
                    </div>

                    <div className="px-6 py-8 space-y-6">
                      {allSectionsToDisplay.map((section) => (
                        <div key={section.id}>
                          {section.isSubsection && (
                            <div
                              className={`mb-4 pb-2 border-b ${darkMode ? "border-emerald-500/10" : "border-emerald-100/50"}`}
                            >
                              <h3
                                className={`text-sm font-bold ${darkMode ? "text-emerald-400" : "text-emerald-700"}`}
                              >
                                {section.title}
                              </h3>
                              {section.description && (
                                <p
                                  className={`text-[11px] ${darkMode ? "text-emerald-500/60" : "text-emerald-600/80"}`}
                                >
                                  {section.description}
                                </p>
                              )}
                            </div>
                          )}
                          <SectionContent
                            section={section}
                            formTitle={form.title}
                            answers={answers}
                            onAnswerChange={handleResponseChange}
                            validationErrors={validationErrors}
                            formId={formId}
                            tenantSlug={tenantSlug}
                            suggestedAnswers={suggestedAnswers}
                            lastSuggestionSource={lastSuggestionSource}
                            onApplyFullSuggestion={applySuggestions}
                            fetchingSuggestionsForId={fetchingSuggestionsForId}
                            vehicleType={form?.vehicleType || form?.vehicle_type || propVehicleType || "2W_BIKE"}
                          />

                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </form>
        </div>
      </div>

      {/* Sticky Bottom Navigation */}
      <div
        className={`sticky bottom-0 z-40 border-t ${darkMode ? "border-slate-800 bg-slate-950/90" : "border-slate-200 bg-white/90"} backdrop-blur-xl transition-colors duration-300`}
      >
        <div className="w-full max-w-full sm:max-w-3xl md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center justify-between sm:justify-start gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}

                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 sm:px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 ${darkMode
                  ? "bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                  }`}
              >
                Back to Portal
              </button>

              {/* Location Status Badge */}
              <div className="hidden sm:block h-4 w-[1px] bg-slate-200 dark:bg-slate-800" />

              <div className="flex items-center gap-2">
                {location ? (
                  <div
                    className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border ${darkMode ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-emerald-50 border-emerald-100 text-emerald-700"}`}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span className="text-[10px] font-black uppercase tracking-tight truncate max-w-[120px] sm:max-w-[180px]">
                      {locationDisplayName ||
                        `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
                    </span>
                  </div>
                ) : locationError ? (
                  <div
                    className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border ${darkMode ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-red-50 border-red-100 text-red-700"}`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span className="text-[10px] font-black uppercase tracking-tight">
                      {t("Location Disabled")}
                    </span>
                  </div>
                ) : (
                  <div
                    className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border ${darkMode ? "bg-blue-500/10 border-blue-500/20 text-blue-400" : "bg-blue-50 border-blue-100 text-blue-700"}`}
                  >
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span className="text-[10px] font-black uppercase tracking-tight">
                      {t("Capturing...")}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
              {currentSectionIndex > 0 && (
                <button
                  type="button"
                  onClick={handlePrevSection}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all duration-200 ${darkMode
                    ? "bg-slate-800/50 text-slate-300 hover:bg-slate-800 hover:text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                    }`}
                >
                  <ChevronUp className="h-4 w-4" />
                  <span>{t("Previous")}</span>
                </button>
              )}

              {!isLastSection ? (
                <button
                  type="button"
                  onClick={handleSectionSubmit}
                  disabled={sectionSubmitting}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 transition-all duration-200 shadow-lg shadow-blue-500/20"
                >
                  {sectionSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{t("Saving...")}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{t("Next Section")}</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="submit"
                  form="customer-form"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50 transition-all duration-200 shadow-lg shadow-emerald-500/20"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{t("Submitting...")}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{t("Submit Response")}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

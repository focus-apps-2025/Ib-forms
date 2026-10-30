import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { apiClient } from "../../api/client";
import SectionContent from "../preview/SectionContent";
import ThankYouMessage from "../ThankYouMessage";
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
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Building2,
} from "lucide-react";
import { useFormPersistence } from "../../hooks/useFormPersistence";
import { useTheme } from "../../context/ThemeContext";
import { useNotification } from "../../context/NotificationContext";
import { useQuestionLogic } from "../../hooks/useQuestionLogic";
import { useLanguage, TranslatedText } from "../../context/LanguageContext";
import { LanguageToggle } from "../common/LanguageToggle";
import {
  getLevel2Options,
  getLevel3Options,
  getLevel4Options,
  getLevel5Options,
  getLevel6Options,
} from "../../config/npsHierarchy";

interface Form {
  id: string;
  title: string;
  description: string;
  sections: any[];
  viewType?: "section-wise" | "question-wise";
  followUpQuestions?: any[];
}

interface CustomerFormFillerProps {
  tenantSlug: string;
}

export default function CustomerFormFiller({
  tenantSlug,
}: CustomerFormFillerProps) {
  const { formId } = useParams<{ formId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inviteId = searchParams.get("inviteId");
  const [form, setForm] = useState<Form | null>(null);
  const [responses, setResponses] = useState<Record<string, any>>({});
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
  const [suggestedAnswers, setSuggestedAnswers] = useState<Record<string, any> | null>(null);
  const [fetchingSuggestionsForId, setFetchingSuggestionsForId] = useState<string | null>(null);
  const [lastSuggestionSource, setLastSuggestionSource] = useState<string | null>(null);
  const [loadingSampleData, setLoadingSampleData] = useState(false);
  const { darkMode, toggleDarkMode } = useTheme();
  const { t, language, translateText } = useLanguage();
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
      } catch {}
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
        responses,
      );

      console.log(
        `[validateSections]   ${visibleQuestions.length} visible questions to check`,
      );

      visibleQuestions.forEach((q) => {
        if (!q.required) return;

        const qId = q.id || (q as any)._id;
        if (!qId) return;

        const answer = responses[qId];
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

  const { clearSavedData } = useFormPersistence({
    formId: formId || "",
    responses,
    onResponsesRestore: setResponses,
  });

  useEffect(() => {
    const fetchForm = async () => {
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

        const extractedRules: any[] = [];
        if (fetchedForm && fetchedForm.sections) {
          fetchedForm.sections = fetchedForm.sections.map((section: any) => {
            const allQuestions: any[] = [];
            const secId = section.id || section._id;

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

                if (question.branchingRules && question.branchingRules.length > 0) {
                  question.branchingRules.forEach((rule: any) => {
                    extractedRules.push({
                      questionId: question.id,
                      sectionId: secId,
                      optionLabel: rule.optionLabel,
                      targetSectionId: rule.targetSectionId,
                      isOtherOption: rule.isOtherOption || false,
                    });
                  });
                }

                // Recursively add follow-up questions
                if (followUpQuestions && followUpQuestions.length > 0) {
                  flattenQuestions(followUpQuestions, question.id);
                }
              });
            };

            flattenQuestions(section.questions || []);

            return {
              ...section,
              id: secId,
              nextSectionId:
                section.nextSectionId || (section as any)._nextSectionId,
              questions: allQuestions,
            };
          });
        }

        setForm(fetchedForm);

        // Fetch branching rules and combine with extracted rules
        let apiRules: any[] = [];
        try {
          const rulesResponse = await apiClient.getSectionBranchingPublic(
            formId,
            tenantSlug,
          );
          if (rulesResponse && rulesResponse.sectionBranching) {
            apiRules = rulesResponse.sectionBranching;
          }
        } catch (rulesErr) {
          console.warn(
            "[CustomerFormFiller] Failed to fetch branching rules:",
            rulesErr,
          );
        }
        const combinedRules = apiRules.length > 0 ? apiRules : extractedRules;
        setBranchingRules(combinedRules);
        console.log(`[CustomerFormFiller] Activated ${combinedRules.length} branching rules (API: ${apiRules.length}, Extracted: ${extractedRules.length})`);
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
                const fbForm = response.form;
                const fbExtractedRules: any[] = [];
                if (fbForm && fbForm.sections) {
                  fbForm.sections.forEach((sec: any) => {
                    const secId = sec.id || sec._id;
                    const checkQ = (qs: any[]) => {
                      (qs || []).forEach((q: any) => {
                        if (q.branchingRules && q.branchingRules.length > 0) {
                          q.branchingRules.forEach((r: any) => {
                            fbExtractedRules.push({
                              questionId: q.id,
                              sectionId: secId,
                              optionLabel: r.optionLabel,
                              targetSectionId: r.targetSectionId,
                              isOtherOption: r.isOtherOption || false,
                            });
                          });
                        }
                        if (q.followUpQuestions) checkQ(q.followUpQuestions);
                      });
                    };
                    checkQ(sec.questions || []);
                  });
                }
                setForm(fbForm);

                // Also fetch rules in this fallback path
                const rulesResponse = await apiClient.getSectionBranchingPublic(
                  formId!,
                  tenantSlug,
                );
                let fbApiRules: any[] = [];
                if (rulesResponse && rulesResponse.sectionBranching) {
                  fbApiRules = rulesResponse.sectionBranching;
                }
                setBranchingRules(fbApiRules.length > 0 ? fbApiRules : fbExtractedRules);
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
  }, [formId, tenantSlug]);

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
    if (!formId) return;

    let currentLoc = location;
    if (!currentLoc) {
      try {
        if (!navigator.geolocation) {
          showNotifyError("Geolocation is not supported by your browser. Live location is required to submit this form.");
          return;
        }
        currentLoc = await new Promise<any>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              resolve({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                accuracy: pos.coords.accuracy,
              });
            },
            (err) => {
              let msg = "Live location access is required to submit this form. Please enable location permissions in your browser and try again.";
              if (err.code === err.PERMISSION_DENIED) {
                msg = "Location permission was denied. You MUST enable location permissions to submit this form.";
              }
              reject(new Error(msg));
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
          );
        });
        setLocation(currentLoc);
      } catch (locErr: any) {
        showNotifyError(locErr.message || "Location acquisition failed. Live location is required to submit.");
        return;
      }
    }

    setSubmitting(true);
    try {
      let placeNameInfo: any = {};
      try {
        const gRes = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${currentLoc.latitude}&longitude=${currentLoc.longitude}&localityLanguage=en`
        );
        if (gRes.ok) {
          const gData = await gRes.json();
          const city = gData.locality || gData.city || "";
          const region = gData.principalSubdivision || "";
          const country = gData.countryName || "";
          const parts = Array.from(new Set([city, region, country].filter(Boolean)));
          placeNameInfo = {
            city,
            region,
            country,
            displayName: parts.join(", ")
          };
        }
      } catch (geoErr) {
        console.warn("Reverse geocode warn:", geoErr);
      }

      const submissionData: any = {
        answers: responses,
        inviteId: inviteId || null,
        location: {
          latitude: currentLoc.latitude,
          longitude: currentLoc.longitude,
          accuracy: currentLoc.accuracy,
          source: "browser",
          city: placeNameInfo.city,
          region: placeNameInfo.region,
          country: placeNameInfo.country,
          displayName: placeNameInfo.displayName,
          capturedAt: new Date().toISOString(),
        }
      };

      console.log("[performSubmission] Submission data with mandatory location:", submissionData);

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
            const answer = responses[question.id];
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
    console.log(`[FormFiller] Answer change - Question: ${questionId}, Value:`, value);
    setResponses((prev) => ({
      ...prev,
      [questionId]: value,
    }));

    // Helper to get suggested value for a question ID
    const getExistingSuggestion = (qId: string) => {
      if (!suggestedAnswers) return null;
      if (suggestedAnswers[qId] !== undefined) return suggestedAnswers[qId];
      const prefixedId = qId.startsWith('_') ? qId : `_${qId}`;
      if (suggestedAnswers[prefixedId] !== undefined) return suggestedAnswers[prefixedId];
      const unprefixedId = qId.startsWith('_') ? qId.substring(1) : qId;
      if (suggestedAnswers[unprefixedId] !== undefined) return suggestedAnswers[unprefixedId];
      return null;
    };

    // Find the question to check if tracking is enabled
    const allFormQuestions = form?.sections?.flatMap((s: any) => {
      const qs = [...(s.questions || [])];
      if (s.subsections) {
        s.subsections.forEach((ss: any) => {
          if (ss.questions) qs.push(...ss.questions);
        });
      }
      return qs;
    }) || [];

    const question = allFormQuestions.find(q => (q.id || (q as any)._id) === questionId);
    const isTrackingEnabled = question?.trackResponseRank === true || String(question?.trackResponseRank) === 'true';

    // Trigger suggestions ONLY if tracking is enabled and input is meaningful
    const isMeaningful = (typeof value === 'string' && value.trim().length >= 2) || typeof value === 'number';
    
    // Skip trigger if value matches existing suggestion (already selected)
    const currentMatchingSuggestion = getExistingSuggestion(questionId);
    const isAlreadySuggested = currentMatchingSuggestion !== null && 
                               String(currentMatchingSuggestion).trim().toLowerCase() === String(value).trim().toLowerCase();

    if (isTrackingEnabled && isMeaningful && formId && !isAlreadySuggested) {
      console.log(`[FormFiller] Input is meaningful, checking for suggestions... (Fetching for: ${fetchingSuggestionsForId})`);
      // Clear previous timeout if exists to debounce
      const timeoutId = (window as any)._suggestionTimeout;
      if (timeoutId) clearTimeout(timeoutId);
      
      (window as any)._suggestionTimeout = setTimeout(() => {
        // Only fetch if not already fetching for THIS question OR if the fetch is taking too long
        if (fetchingSuggestionsForId !== questionId) {
          fetchSuggestions(questionId, value);
        } else {
          console.log("[FormFiller] Already fetching suggestions for this question, skipping this debounce cycle");
        }
      }, 1200); // Slightly slower debounce to allow typing full keyword
    }
  };

  const fetchSuggestions = async (questionId: string, value: any) => {
    if (!formId) return;
    
    // Helper to get suggested value for a question ID
    const getExistingSuggestion = (qId: string) => {
      if (!suggestedAnswers) return null;
      if (suggestedAnswers[qId] !== undefined) return suggestedAnswers[qId];
      const prefixedId = qId.startsWith('_') ? qId : `_${qId}`;
      if (suggestedAnswers[prefixedId] !== undefined) return suggestedAnswers[prefixedId];
      const unprefixedId = qId.startsWith('_') ? qId.substring(1) : qId;
      if (suggestedAnswers[unprefixedId] !== undefined) return suggestedAnswers[unprefixedId];
      return null;
    };

    // Don't re-fetch if:
    // 1. We just showed a suggestion from the exact same search source
    // 2. The value being set is already the one we have as a suggestion (e.g. user clicked a pill)
    const currentMatchingSuggestion = getExistingSuggestion(questionId);
    if (lastSuggestionSource === `${questionId}:${value}` || 
       (currentMatchingSuggestion !== null && String(currentMatchingSuggestion).trim().toLowerCase() === String(value).trim().toLowerCase())) {
      console.log("[FormFiller] Skipping fetch: already have this match or same source");
      return;
    }
    
    try {
      console.log(`[FormFiller] Fetching suggestions from API - Question: ${questionId}, Value: ${value}, Tenant: ${tenantSlug}`);
      setFetchingSuggestionsForId(questionId);
      
      // Do NOT clear old suggestions immediately to avoid flickering UI for other fields
      // This ensures that when you choose a suggestion for Q1, Q2/Q3 suggestions stay visible during the brief refresh
      
      const result = await apiClient.getSuggestedAnswers(
        formId,
        questionId,
        value,
        tenantSlug
      );
      
      console.log("[FormFiller] API Result:", result);
      setLastSuggestionSource(`${questionId}:${value}`);
      
      if (result && result.suggestedAnswers) {
        // result.suggestedAnswers is the actual Map of answers
        const suggestions = result.suggestedAnswers;
        
        // Count answers OTHER THAN the one currently being typed
        const totalAnswersCount = Object.keys(suggestions).filter(key => {
          return suggestions[key] !== null && 
                 suggestions[key] !== undefined && 
                 String(suggestions[key]).trim() !== "";
        }).length;
        
        const hasSubstantialData = totalAnswersCount > 0;
        
        console.log(`[FormFiller] Found suggestions. Total answers count: ${totalAnswersCount}. Substantial: ${hasSubstantialData}`);
        
        setSuggestedAnswers({
          ...suggestions,
          _is_substantial: hasSubstantialData,
          _no_match: false
        });
        
        showSuccess("Previous answers found!");
      } else {
        console.log("[FormFiller] No suggestions returned from API, marking as no-match");
        setSuggestedAnswers({ _no_match: true }); 
      }
    } catch (err) {
      console.error("[FormFiller] Failed to fetch suggestions:", err);
    } finally {
      // Only clear if it was us who set it
      setFetchingSuggestionsForId(prev => prev === questionId ? null : prev);
    }
  };

  const applySuggestions = (specificAnswers?: Record<string, any>) => {
    const suggestionsToApply = specificAnswers || suggestedAnswers;
    if (!suggestionsToApply || (suggestionsToApply as any)._no_match) return;

    console.log("[CustomerFormFiller] Applying suggestions:", suggestionsToApply);

    // Helper to get all questions including follow-ups recursively
    const getAllQuestionsRecursive = (questions: any[]): any[] => {
      let all: any[] = [];
      (questions || []).forEach((q) => {
        all.push(q);
        if (q.followUpQuestions && q.followUpQuestions.length > 0) {
          all = all.concat(getAllQuestionsRecursive(q.followUpQuestions));
        }
      });
      return all;
    };

    // Find all questions across sections and subsections
    const allFormQuestions: any[] = [];
    form?.sections?.forEach((s: any) => {
      allFormQuestions.push(...getAllQuestionsRecursive(s.questions));
      if (s.subsections) {
        s.subsections.forEach((ss: any) => {
          allFormQuestions.push(...getAllQuestionsRecursive(ss.questions));
        });
      }
    });

    // Also include top-level follow-up questions
    if (form?.followUpQuestions) {
      allFormQuestions.push(...getAllQuestionsRecursive(form.followUpQuestions));
    }

    setResponses((prev) => {
      const newResponses = { ...prev };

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
            newResponses[qId] = val;
          }
        }
      });

      return newResponses;
    });

    if (!specificAnswers) {
      setSuggestedAnswers(null);
      setLastSuggestionSource(null);
    }
    showSuccess("Form auto-filled from historical records!");
  };

  const handleLoadSampleData = async () => {
    if (!form || loadingSampleData) return;
    setLoadingSampleData(true);

    try {
      const sampleResponses: Record<string, any> = { ...responses };

      // Helper to get all questions including follow-ups recursively
      const getAllQuestionsRecursive = (questions: any[]): any[] => {
        let all: any[] = [];
        (questions || []).forEach((q) => {
          all.push(q);
          if (q.followUpQuestions && q.followUpQuestions.length > 0) {
            all = all.concat(getAllQuestionsRecursive(q.followUpQuestions));
          }
        });
        return all;
      };

      // Collect all questions from all sections and subsections
      const allFormQuestions: any[] = [];
      form.sections.forEach((section: any) => {
        allFormQuestions.push(...getAllQuestionsRecursive(section.questions));
        if (section.subsections) {
          section.subsections.forEach((ss: any) => {
            allFormQuestions.push(...getAllQuestionsRecursive(ss.questions));
          });
        }
      });

      // Also include top-level follow-up questions
      if (form.followUpQuestions) {
        allFormQuestions.push(...getAllQuestionsRecursive(form.followUpQuestions));
      }

      for (const question of allFormQuestions) {
        const qId = question.id || question._id;
        if (!qId) continue;

        // Skip if already answered
        if (
          sampleResponses[qId] !== undefined &&
          sampleResponses[qId] !== ""
        )
          continue;

        switch (question.type) {
          case "text":
          case "paragraph": {
            const baseText = question.text ? `Sample ${question.text}` : "Sample Response";
            sampleResponses[qId] = language === "en" ? baseText : await translateText(baseText, language);
            break;
          }
          case "email":
            sampleResponses[qId] = "sample@example.com";
            break;
          case "tel":
            sampleResponses[qId] = "+1 555-0199";
            break;
          case "url":
            sampleResponses[qId] = "https://example.com";
            break;
          case "number":
            sampleResponses[qId] = 42;
            break;
          case "radio":
          case "select":
          case "dropdown":
          case "yesNoNA":
          case "radio-image":
          case "search-select": {
            let chosenOption = "";
            if (question.options && question.options.length > 0) {
              chosenOption = question.options[0].label || question.options[0];
            } else if (question.type === "yesNoNA") {
              chosenOption = "Yes";
            }
            if (chosenOption) {
              sampleResponses[qId] = language === "en" ? chosenOption : await translateText(chosenOption, language);
            }
            break;
          }
          case "checkbox":
          case "multiple_choice": {
            if (question.options && question.options.length > 0) {
              const rawOpt = question.options[0].label || question.options[0];
              const transOpt = language === "en" ? rawOpt : await translateText(rawOpt, language);
              sampleResponses[qId] = [transOpt];
            }
            break;
          }
          case "rating":
          case "rating-number":
          case "satisfaction-rating":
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
              for (const row of question.rows) {
                const rId = row.id || row;
                const rawCol = question.columns[0].id || question.columns[0];
                gridData[rId] = language === "en" ? rawCol : await translateText(rawCol, language);
              }
              sampleResponses[qId] = gridData;
            }
            break;
        }
      }

      setResponses(sampleResponses);
      showSuccess(t("Sample data loaded successfully for all questions!"));
    } catch (e) {
      console.error("Failed to load sample data:", e);
    } finally {
      setLoadingSampleData(false);
    }
  };

  // Get main sections only (exclude subsections from the main list)
  const getMainSections = () => {
    if (!form) return [];
    const baseSections = form.sections.filter((s) => !s.isSubsection);

    // If viewType is question-wise, split each section into multiple virtual sections (one per question)
    const effectiveViewType = form?.viewType || (form as any)?.view_type || "section-wise";
    
    if (effectiveViewType === "question-wise") {
      const virtualSections: any[] = [];
      baseSections.forEach((section, sIdx) => {
        const visibleQuestions = getOrderedVisibleQuestions(
          section.questions,
          responses,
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
  }, [currentSectionIndex, responses, form, loadedSectionIndices]);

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

    const effectiveViewType = form?.viewType || (form as any)?.view_type || "section-wise";

    // If in question-wise mode and not on the last question of the original section, just go to next question
    if (effectiveViewType === "question-wise" && currentMainSection.isVirtual) {
      if (currentMainSection.questionIndex < currentMainSection.totalQuestionsInSection - 1) {
        console.log(`[getNextSectionIndex] Question-wise: moving to next question in section`);
        return currentSectionIndex + 1;
      }
      console.log(`[getNextSectionIndex] Question-wise: last question of section, checking branching/sequential...`);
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
        responses,
      );
      for (const question of visibleQuestions) {
        const matchedRule = findMatchingRule(question, responses[question.id]);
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
        answers: responses,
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
      await apiClient.submitResponse(formId, tenantSlug, submissionData);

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
        responses,
      );
      for (const q of visibleQuestions) {
        const answer = responses[q.id];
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

  if (submitted) {
    return (
      <ThankYouMessage
        tenantSlug={tenantSlug}
        customMessage={form?.description}
      />
    );
  }

  if (loading) {
    return (
      <div
        className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-400" : "bg-slate-50 text-slate-600"} flex flex-col items-center justify-center p-6 transition-colors duration-300`}
      >
        <div className="relative mb-4">
          <div className="h-16 w-16 rounded-2xl bg-blue-600/10 dark:bg-blue-500/20 flex items-center justify-center animate-pulse">
            <Loader2 className="h-8 w-8 text-blue-600 dark:text-blue-400 animate-spin" />
          </div>
          <div className="absolute -inset-1 rounded-2xl border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
        </div>
        <h3 className="text-sm font-bold tracking-wider uppercase text-slate-900 dark:text-white">
          {t("Preparing Form...")}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {t("Loading questions and logic rules")}
        </p>
      </div>
    );
  }

  if (error || !form) {
    return (
      <div
        className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-200" : "bg-slate-50 text-slate-800"} flex items-center justify-center p-6 transition-colors duration-300`}
      >
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-red-200 dark:border-red-900/50 shadow-2xl p-8 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-center justify-center text-red-600 dark:text-red-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {t("Form Unavailable")}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {error || t("The requested form could not be found or is currently inactive.")}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => navigate(`/${tenantSlug}`)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t("Back to Forms")}</span>
            </button>
            <button
              onClick={() => window.location.reload()}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all shadow-md shadow-blue-500/25 active:scale-95"
            >
              <RefreshCw className="h-4 w-4" />
              <span>{t("Retry")}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!locationConfirmed) {
    return (
      <div
        className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-100" : "bg-gradient-to-b from-slate-50 via-white to-slate-100 text-slate-900"} flex flex-col justify-center items-center p-4 sm:p-6 transition-colors duration-300`}
      >
        <div className="max-w-xl w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden backdrop-blur-xl">
          {/* Card Top Banner */}
          <div className="p-6 sm:p-8 border-b border-slate-100 dark:border-slate-800/80 bg-gradient-to-r from-blue-50/60 to-indigo-50/60 dark:from-blue-950/20 dark:to-indigo-950/20 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-[11px] font-bold uppercase tracking-wider">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{t("Verification Required")}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white pt-1">
                {t("Location Verification")}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {form.title}
              </p>
            </div>

            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors shadow-sm shrink-0"
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t("To ensure response authenticity and regional verification, this form captures your approximate location. Your information is securely encrypted and used strictly for verification.")}
            </p>

            {location ? (
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-300">
                      {t("Location Detected Successfully")}
                    </h4>
                    <p className="text-xs text-emerald-700/80 dark:text-emerald-400/80">
                      {locationDisplayName || `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-emerald-200/60 dark:border-emerald-900/40">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700/70 dark:text-emerald-400/70 block">
                      {t("Coordinates")}
                    </span>
                    <span className="font-mono text-emerald-900 dark:text-emerald-200 text-xs">
                      {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700/70 dark:text-emerald-400/70 block">
                      {t("Accuracy")}
                    </span>
                    <span className="font-semibold text-emerald-900 dark:text-emerald-200 text-xs">
                      ±{Math.round(location.accuracy)} {t("meters")}
                    </span>
                  </div>
                </div>
              </div>
            ) : locationError ? (
              <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-amber-900 dark:text-amber-300">
                      {t("Location Permission Notice")}
                    </h4>
                    <p className="text-xs text-amber-800/80 dark:text-amber-400/80 leading-relaxed">
                      {locationError}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-5 flex items-center gap-3">
                <Loader2 className="h-5 w-5 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
                <span className="text-xs font-semibold text-blue-900 dark:text-blue-300">
                  {t("Requesting device location...")}
                </span>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleRefreshLocation}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{t("Refresh Location")}</span>
              </button>

              <button
                type="button"
                onClick={handleConfirmLocation}
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all shadow-md shadow-blue-500/25 active:scale-95"
              >
                <span>{t("Confirm & Continue to Form")}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isDebugMode = searchParams.get("debug") === "true" || import.meta.env.DEV;

  return (
    <div
      className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"} selection:bg-blue-500/25 transition-colors duration-300 flex flex-col`}
    >
      {/* Decorative Subtle Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className={`absolute top-0 left-1/4 w-[500px] h-[500px] ${darkMode ? "bg-blue-600/5" : "bg-blue-500/5"} rounded-full blur-3xl -translate-y-1/2`}
        />
        <div
          className={`absolute bottom-0 right-1/4 w-[500px] h-[500px] ${darkMode ? "bg-indigo-600/5" : "bg-indigo-500/5"} rounded-full blur-3xl translate-y-1/2`}
        />
      </div>

      {/* Header Section */}
      <header
        className="sticky top-0 z-40 backdrop-blur-xl bg-white/85 dark:bg-slate-950/85 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-300 shadow-sm"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-6">
            {/* Form Info */}
            <div className="flex flex-col flex-1 min-w-0 w-full sm:w-auto">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60">
                  {tenantSlug}
                </span>
                <h1
                  className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate"
                >
                  <TranslatedText text={form.title} />
                </h1>
              </div>
              {form.description && (
                <p
                  className="text-xs text-slate-500 dark:text-slate-400 truncate sm:whitespace-normal mt-0.5"
                >
                  <TranslatedText text={form.description} />
                </p>
              )}
            </div>

            {/* Stepper Progress Bar */}
            {form.sections && (() => {
              const mainSections = getMainSections();
              const currentSection = mainSections[currentSectionIndex];
              const totalSections = mainSections.length;
              
              let progressPercentage = 0;
              let progressLabel = "";
              const effectiveViewType = form?.viewType || (form as any)?.view_type || "section-wise";
              
              if (effectiveViewType === "question-wise" && currentSection?.isVirtual) {
                progressPercentage = ((currentSection.originalSectionIndex + 1) / currentSection.totalOriginalSections) * 100;
                progressLabel = `${currentSection.originalSectionIndex + 1} of ${currentSection.totalOriginalSections}`;
              } else {
                progressPercentage = ((currentSectionIndex + 1) / totalSections) * 100;
                progressLabel = `${currentSectionIndex + 1} of ${totalSections}`;
              }

              const getMotivationalText = (pct: number) => {
                if (pct <= 25) return t("👋 Off to a great start!");
                if (pct <= 50) return t("🚀 Keep going, you're doing great!");
                if (pct <= 75) return t("⭐ More than halfway there!");
                if (pct < 100) return t("🎉 Almost finished!");
                return t("✨ All done! Ready to submit");
              };

              return (
                <div className="flex flex-col gap-1 w-full sm:w-auto sm:flex-1 sm:max-w-xs justify-between sm:justify-end">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-600 dark:text-slate-300 text-[11px] font-bold truncate flex items-center gap-1">
                      <span>{getMotivationalText(progressPercentage)}</span>
                    </span>
                    <span className="text-blue-600 dark:text-blue-400 font-bold text-xs whitespace-nowrap ml-2">
                      {Math.round(progressPercentage)}%
                    </span>
                  </div>
                  <div
                    className="w-full h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800"
                  >
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 rounded-full transition-all duration-500 ease-out shadow-sm"
                      style={{
                        width: `${progressPercentage}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                    <span>{effectiveViewType === "question-wise" ? t("Question") : t("Section")} {progressLabel}</span>
                    <span className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {t("Auto-saved")}
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Controls */}
            <div className="flex items-center gap-2 self-end sm:self-center">
              {isDebugMode && (
                <button
                  type="button"
                  onClick={handleLoadSampleData}
                  disabled={loadingSampleData}
                  className="p-2 rounded-xl text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 hover:bg-blue-100 transition-colors"
                  title={loadingSampleData ? t("Loading Sample Data...") : t("Debug: Load Sample Data")}
                >
                  {loadingSampleData ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Database className="h-4 w-4" />
                  )}
                </button>
              )}

              <LanguageToggle compact={true} />

              <button
                onClick={toggleDarkMode}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shadow-sm"
                title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Form Content */}
      <main className="flex-1 py-6 sm:py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <form
            id="customer-form"
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {(() => {
              const mainSections = getMainSections();
              const currentMainSection = mainSections[currentSectionIndex];
              if (!currentMainSection) return null;

              const effectiveViewType = form?.viewType || (form as any)?.view_type || "section-wise";

              const subsections = form.sections.filter(
                (s) =>
                  s.isSubsection && s.parentSectionId === currentMainSection.id,
              );
              const allSectionsToDisplay = [currentMainSection, ...subsections];

              return (
                <div className="space-y-6">
                  {/* Smart Suggestion Status Banner */}
                  {(fetchingSuggestionsForId || (suggestedAnswers && lastSuggestionSource)) && (
                    <div className="animate-fade-in">
                      {fetchingSuggestionsForId ? (
                        <div className="flex items-center justify-between p-4 rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/80 dark:bg-blue-950/40 backdrop-blur-md shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-blue-500/20 text-blue-600 dark:text-blue-400">
                              <RefreshCw className="h-4 w-4 animate-spin" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-blue-700 dark:text-blue-300">
                                {t("Checking Smart Suggestions...")}
                              </p>
                              <p className="text-[11px] text-blue-600/70 dark:text-blue-400/70">
                                {t("Searching historical records to assist auto-fill")}
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : suggestedAnswers?._no_match ? (
                        <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500">
                              <AlertTriangle className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                {t("No Previous Match")}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {t("No historical data matches your entry for this field")}
                              </p>
                            </div>
                          </div>
                          <button 
                            type="button"
                            onClick={() => {
                              setSuggestedAnswers(null);
                              setLastSuggestionSource(null);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs font-semibold transition-colors"
                          >
                            {t("Dismiss")}
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between p-4 sm:p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/90 dark:bg-emerald-950/40 shadow-sm backdrop-blur-md">
                          <div className="flex items-center gap-3.5">
                            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
                              <Sparkles className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm font-bold text-emerald-900 dark:text-emerald-200">
                                {t("Historical Answers Found")}
                              </p>
                              <p className="text-xs text-emerald-700/80 dark:text-emerald-400/80">
                                {t("We found matching details from your previous responses")}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSuggestedAnswers(null)}
                              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                            >
                              {t("Dismiss")}
                            </button>
                            {suggestedAnswers?._is_substantial && (
                              <button
                                type="button"
                                onClick={applySuggestions}
                                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all active:scale-95 whitespace-nowrap"
                              >
                                {t("Auto-Fill All")}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Section Main Container Card */}
                  <div
                    className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-slate-900/5 dark:shadow-black/20 overflow-hidden transition-all duration-300"
                  >
                    {/* Section Header */}
                    <div
                      className="p-6 sm:p-8 border-b border-slate-100 dark:border-slate-800/80 bg-gradient-to-r from-slate-50/50 to-transparent dark:from-slate-900 dark:to-transparent"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-2 flex-1">
                          <div className="inline-flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs font-bold">
                              {effectiveViewType === "question-wise" && currentMainSection.isVirtual
                                ? `${t("Section")} ${currentMainSection.originalSectionIndex + 1}`
                                : `${t("Section")} 0${currentSectionIndex + 1} / 0${mainSections.length}`}
                            </span>
                            {effectiveViewType === "question-wise" && currentMainSection.isVirtual && (
                              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                • {t("Question")} {currentMainSection.questionIndex + 1} {t("of")} {currentMainSection.totalQuestionsInSection}
                              </span>
                            )}
                          </div>

                          {currentMainSection.title && currentMainSection.title !== form.title && (
                            <h2
                              className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
                            >
                              <TranslatedText text={currentMainSection.title || currentMainSection.name} />
                            </h2>
                          )}

                          {currentMainSection.description &&
                            currentMainSection.description !== form.description && (
                              <p
                                className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl"
                              >
                                <TranslatedText text={currentMainSection.description} />
                              </p>
                            )}
                        </div>

                        {/* Interactive Section Progress Pill */}
                        {(() => {
                          const secQuestions = currentMainSection.questions || [];
                          const answeredCount = secQuestions.filter((q: any) => {
                            const val = responses[q.id];
                            return val !== undefined && val !== null && (Array.isArray(val) ? val.length > 0 : String(val).trim() !== "");
                          }).length;
                          const isComplete = answeredCount === secQuestions.length && secQuestions.length > 0;

                          return (
                            <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                                isComplete
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 shadow-sm'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                              }`}>
                                {isComplete ? (
                                  <>
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                    <span>{t("Section Complete")}</span>
                                  </>
                                ) : (
                                  <>
                                    <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                                    <span>{answeredCount} of {secQuestions.length} answered</span>
                                  </>
                                )}
                              </span>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Section Questions Content */}
                    <div className="p-6 sm:p-10 space-y-8">
                      {allSectionsToDisplay.map((section) => (
                        <div key={section.id}>
                          {section.isSubsection && (
                            <div
                              className="mb-6 pb-3 border-b border-emerald-100 dark:border-emerald-900/40"
                            >
                              <h3
                                className="text-base font-bold text-emerald-800 dark:text-emerald-300"
                              >
                                <TranslatedText text={section.title} />
                              </h3>
                              {section.description && (
                                <p
                                  className="text-xs text-emerald-600/80 dark:text-emerald-400/80 mt-0.5"
                                >
                                  <TranslatedText text={section.description} />
                                </p>
                              )}
                            </div>
                          )}
                          <SectionContent
                            section={section}
                            formTitle={form.title}
                            answers={responses}
                            onAnswerChange={handleResponseChange}
                            validationErrors={validationErrors}
                            formId={formId}
                            tenantSlug={tenantSlug}
                            suggestedAnswers={suggestedAnswers}
                            lastSuggestionSource={lastSuggestionSource}
                            onApplyFullSuggestion={applySuggestions}
                            fetchingSuggestionsForId={fetchingSuggestionsForId}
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
      </main>

      {/* Sticky Bottom Navigation */}
      <footer
        className="sticky bottom-0 z-40 backdrop-blur-xl bg-white/90 dark:bg-slate-950/90 border-t border-slate-200/80 dark:border-slate-800/80 transition-colors duration-300 py-3.5 sm:py-4 shadow-lg shadow-black/5"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
            {/* Left: Back to Portal & Location status */}
            <div className="flex items-center justify-between sm:justify-start gap-3">
              <button
                type="button"
                onClick={() => navigate(`/${tenantSlug}`)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t("Back to Portal")}</span>
              </button>

              <div className="hidden sm:block h-4 w-px bg-slate-200 dark:bg-slate-800" />

              {/* Location Badge */}
              <div className="flex items-center gap-2">
                {location ? (
                  <div
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs font-medium"
                    title={locationDisplayName || `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="truncate max-w-[140px] sm:max-w-[200px]">
                      {locationDisplayName || `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
                    </span>
                  </div>
                ) : locationError ? (
                  <div
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 text-xs font-medium"
                  >
                    <AlertTriangle className="h-3 w-3" />
                    <span>{t("Location Disabled")}</span>
                  </div>
                ) : (
                  <div
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 text-xs font-medium"
                  >
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>{t("Verifying location...")}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Step Navigation Buttons */}
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="hidden lg:inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 mr-1">
                <span>💡 {t("Review answers before submitting")}</span>
              </span>

              {currentSectionIndex > 0 && (
                <button
                  type="button"
                  onClick={handlePrevSection}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-xs sm:text-sm transition-all"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{t("Previous")}</span>
                </button>
              )}

              {!isLastSection ? (
                <button
                  type="button"
                  onClick={handleSectionSubmit}
                  disabled={sectionSubmitting}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm transition-all shadow-md shadow-blue-500/25 active:scale-95 disabled:opacity-50"
                >
                  {sectionSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{t("Saving...")}</span>
                    </>
                  ) : (
                    <>
                      <span>{t("Next Section")}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="submit"
                  form="customer-form"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm transition-all shadow-md shadow-emerald-500/25 active:scale-95 disabled:opacity-50"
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
      </footer>
    </div>
  );
}

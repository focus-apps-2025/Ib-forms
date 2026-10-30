import React, { useState, useEffect } from "react";
import { RefreshCw, Check, CheckCircle2, AlertCircle } from "lucide-react";
import type { FollowUpQuestion } from "../types";
import { questionTypes } from "../utils/questionTypes";
import DateTimeInput from "./QuestionTypes/DateTimeInput";
import FileInput from "./QuestionTypes/FileInput";
import GridQuestion from "./QuestionTypes/GridQuestion";
import RadioImageQuestion from "./QuestionTypes/RadioImageQuestion";
import RatingQuestion from "./QuestionTypes/RatingQuestion";
import RatingNumberQuestion from "./QuestionTypes/RatingNumberQuestion";
import SatisfactionRatingQuestion from "./QuestionTypes/SatisfactionRatingQuestion";
import ScaleQuestion from "./QuestionTypes/ScaleQuestion";
import SearchSelect from "./QuestionTypes/SearchSelect";
import ParagraphInput from "./QuestionTypes/ParagraphInput";
import SliderFeedback from "./QuestionTypes/SliderFeedback";
import EmojiStarFeedback from "./QuestionTypes/EmojiStarFeedback";
import EmojiReactionFeedback from "./QuestionTypes/EmojiReactionFeedback";
import ProductNPSBuckets from "./forms/ProductNPSBuckets";
import { useTheme } from "../context/ThemeContext";
import { apiClient } from "../api/client";
import { useLanguage, TranslatedText } from "../context/LanguageContext";

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O"];

const getRankStyle = (answer: any, darkMode: boolean = false) => {
  if (answer === null || answer === undefined) return "";
  // Ensure we stringify object/array answers for consistent hashing
  const str = typeof answer === 'object' ? JSON.stringify(answer) : String(answer).trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = [
    { l: "bg-blue-50 text-blue-700 border-blue-200", d: "bg-blue-900/30 text-blue-300 border-blue-800" },
    { l: "bg-emerald-50 text-emerald-700 border-emerald-200", d: "bg-emerald-900/30 text-emerald-300 border-emerald-800" },
    { l: "bg-amber-50 text-amber-700 border-amber-200", d: "bg-amber-900/30 text-amber-300 border-amber-800" },
    { l: "bg-orange-50 text-orange-700 border-orange-200", d: "bg-orange-900/30 text-orange-300 border-orange-800" },
    { l: "bg-rose-50 text-rose-700 border-rose-200", d: "bg-rose-900/30 text-rose-300 border-rose-800" },
    { l: "bg-purple-50 text-purple-700 border-purple-200", d: "bg-purple-900/30 text-purple-300 border-purple-800" },
    { l: "bg-pink-50 text-pink-700 border-pink-200", d: "bg-pink-900/30 text-pink-300 border-pink-800" },
    { l: "bg-indigo-50 text-indigo-700 border-indigo-200", d: "bg-indigo-900/30 text-indigo-300 border-indigo-800" },
    { l: "bg-teal-50 text-teal-700 border-teal-200", d: "bg-teal-900/30 text-teal-300 border-teal-800" },
    { l: "bg-cyan-50 text-cyan-700 border-cyan-200", d: "bg-cyan-900/30 text-cyan-300 border-cyan-800" }
  ];
  const color = colors[Math.abs(hash) % colors.length];
  return darkMode ? color.d : color.l;
};

interface QuestionRendererProps {
  question: FollowUpQuestion;
  value: any;
  onChange?: (value: any) => void;
  readOnly?: boolean;
  error?: string;
  formId?: string;
  tenantSlug?: string;
  suggestedAnswers?: Record<string, any> | null;
  lastSuggestionSource?: string | null;
  onApplyFullSuggestion?: (specificAnswers?: Record<string, any>) => void;
  fetchingSuggestionsForId?: string | null;
}

const getGoogleDriveDirectLink = (url: string) => {
  if (!url) return url;
  
  // Handle Google Drive sharing links
  if (url.includes('drive.google.com/file/d/')) {
    const fileId = url.split('/d/')[1]?.split('/')[0];
    if (fileId) {
      return `https://docs.google.com/uc?export=download&id=${fileId}`;
    }
  }
  
  // Handle Google Drive open links
  if (url.includes('drive.google.com/open?id=')) {
    const fileId = url.split('id=')[1]?.split('&')[0];
    if (fileId) {
      return `https://docs.google.com/uc?export=download&id=${fileId}`;
    }
  }

  // Handle uc?id= style
  if (url.includes('drive.google.com/uc?id=')) {
    return url.replace('uc?id=', 'uc?export=download&id=');
  }

  return url;
};

export default function QuestionRenderer({
  question,
  value,
  onChange,
  readOnly = false,
  error,
  formId,
  tenantSlug,
  suggestedAnswers,
  lastSuggestionSource,
  onApplyFullSuggestion,
  fetchingSuggestionsForId = null,
}: QuestionRendererProps) {
  const { darkMode } = useTheme();
  const { t } = useLanguage();
  const [validationError, setValidationError] = useState<string | null>(null);
  const [rank, setRank] = useState<number | null>(null);
  const [loadingRank, setLoadingRank] = useState(false);
  const [previousAnswers, setPreviousAnswers] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const imageUrl = getGoogleDriveDirectLink(question.imageUrl || "");

  const isTrackingEnabled = question.trackResponseRank === true || String(question.trackResponseRank) === 'true';

  useEffect(() => {
    const fetchRank = async () => {
      if (
        isTrackingEnabled &&
        value !== undefined &&
        value !== null &&
        value !== "" &&
        formId
      ) {
        try {
          setLoadingRank(true);
          const response = await apiClient.getResponseRank(
            formId,
            question.id,
            value,
            tenantSlug
          );
          if (response && typeof response.rank === 'number') {
            setRank(response.rank);
          }
        } catch (err) {
          console.error("Failed to fetch rank:", err);
        } finally {
          setLoadingRank(false);
        }
      } else {
        setRank(null);
      }
    };

    fetchRank();
  }, [isTrackingEnabled, value, question.id, formId, tenantSlug]);

  useEffect(() => {
    const fetchPreviousAnswers = async () => {
      if (isTrackingEnabled && formId) {
        try {
          console.log(`[SUGGESTIONS] Fetching for question: ${question.id}, form: ${formId}`);
          setLoadingSuggestions(true);
          const response = await apiClient.getQuestionPreviousAnswers(
            formId,
            question.id,
            tenantSlug
          );
          console.log(`[SUGGESTIONS] Response for ${question.id}:`, response);
          if (response && Array.isArray(response.answers)) {
            // Filter out empty or null answers and only show if they contain current value
            const filteredAnswers = response.answers.filter(a => 
              a && typeof a === 'string' && a.trim() !== ''
            );
            setPreviousAnswers(filteredAnswers);
          }
        } catch (err) {
          console.error("Failed to fetch previous answers:", err);
        } finally {
          setLoadingSuggestions(false);
        }
      }
    };

    fetchPreviousAnswers();
  }, [isTrackingEnabled, question.id, formId, tenantSlug]);

  const getSuggestedValue = (qId: string) => {
    if (!suggestedAnswers) return null;
    if (suggestedAnswers[qId] !== undefined) return suggestedAnswers[qId];
    // Check with _ prefix
    const prefixedId = qId.startsWith("_") ? qId : `_${qId}`;
    if (suggestedAnswers[prefixedId] !== undefined) return suggestedAnswers[prefixedId];
    // Check without _ prefix
    const unprefixedId = qId.startsWith("_") ? qId.substring(1) : qId;
    if (suggestedAnswers[unprefixedId] !== undefined) return suggestedAnswers[unprefixedId];
    return null;
  };

  const renderSuggestions = () => {
    // Show suggestion pills ONLY if tracking is enabled for this specific question
    if (!isTrackingEnabled || readOnly) {
      return null;
    }

    // Check if historical value should be shown for this specific question
    const suggestedValue = getSuggestedValue(question.id);
    const hasHistoricalValue = suggestedAnswers && 
                              !suggestedAnswers._no_match && 
                              suggestedValue !== undefined && 
                              suggestedValue !== null &&
                              String(suggestedValue).trim() !== "";

    // Filter suggestions based on current value if something is typed
    const currentVal = String(value || '').toLowerCase();
    const suggestionsToShow = isTrackingEnabled 
      ? (currentVal.length > 0 || (suggestedAnswers && !suggestedAnswers._no_match)
          ? (currentVal.length > 0 ? previousAnswers.filter(a => String(a).toLowerCase().includes(currentVal)) : previousAnswers)
          : [])
      : [];

    // Check if historical value should be shown (don't show if it matches current value)
    let historicalToShow = null;
    if (hasHistoricalValue) {
      const histVal = suggestedValue;
      const matchesCurrent = String(histVal).trim().toLowerCase() === currentVal.trim();
      
      if (!matchesCurrent) {
        historicalToShow = histVal;
      }
    }

    if (suggestionsToShow.length === 0 && !historicalToShow) return null;

    return (
      <div className="mt-2 flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-1 duration-300">
        <span className={`text-[10px] font-bold uppercase tracking-wider ${darkMode ? 'text-slate-500' : 'text-slate-400'} w-full mb-1`}>
          Suggested Answers:
        </span>
        
        {/* Priority 1: Historical match from keyword search */}
        {historicalToShow && (
          <button
            type="button"
            onClick={() => {
              if (onApplyFullSuggestion && suggestedAnswers) {
                // If we have a full record, apply everything!
                onApplyFullSuggestion(suggestedAnswers);
              } else if (onChange) {
                // Fallback to just this field
                onChange(historicalToShow);
              }
            }}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-black border transition-all duration-300 flex items-center gap-2 group relative overflow-hidden ${
              darkMode
                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30 shadow-lg shadow-emerald-500/10"
                : "bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700 shadow-lg shadow-emerald-500/20"
            }`}
          >
            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            <RefreshCw className="h-3 w-3 relative z-10 animate-pulse" />
            <span className="relative z-10">{String(historicalToShow)}</span>
            <span className={`relative z-10 text-[9px] px-1.5 py-0.5 rounded bg-black/20 font-bold ml-1`}>
              PREVIOUS ANSWER
            </span>
          </button>
        )}

        {/* Priority 2: General previous answers for this specific question */}
        {suggestionsToShow.slice(0, 5).map((answer, index) => {
          // Don't show if it's the same as historical
          if (historicalToShow && String(answer).trim().toLowerCase() === String(historicalToShow).trim().toLowerCase()) return null;
          
          return (
            <button
              key={index}
              type="button"
              onClick={() => onChange && onChange(answer)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all duration-200 ${
                darkMode
                  ? 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-blue-900/30 hover:border-blue-800 hover:text-blue-400'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600'
              }`}
            >
              {answer}
            </button>
          );
        })}
      </div>
    );
  };

  const renderLoadingIndicator = () => {
    if (!isTrackingEnabled || fetchingSuggestionsForId !== question.id) return null;
    return (
      <div className="mt-2 flex items-center gap-2 animate-pulse">
        <div className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce"></div>
        <span className={`text-[10px] font-bold italic ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
          Searching for previous answers...
        </span>
      </div>
    );
  };

  const renderNoMatchIndicator = () => {
    if (!isTrackingEnabled || !suggestedAnswers || !suggestedAnswers._no_match || !lastSuggestionSource || readOnly) {
      return null;
    }
    
    const [sourceId, sourceValue] = lastSuggestionSource.split(":");
    if (sourceId !== (question.id || question._id)) return null;
    
    // Only show if the source value (what was searched) matches current input
    if (String(value || "").trim().toLowerCase() !== String(sourceValue || "").trim().toLowerCase()) {
      return null;
    }
    
    return (
      <div className="mt-2 flex items-center gap-1.5 animate-in fade-in duration-300">
        <div className="h-1.5 w-1.5 bg-slate-400 rounded-full"></div>
        <span className={`text-[10px] font-bold italic ${darkMode ? 'text-slate-500' : 'text-slate-500'}`}>
          No matching previous answers found for this keyword
        </span>
      </div>
    );
  };

  const renderFullSuggestionPrompt = () => {
    if (
      !isTrackingEnabled ||
      !suggestedAnswers ||
      suggestedAnswers._no_match ||
      !onApplyFullSuggestion ||
      readOnly
    ) {
      return null;
    }

    const qId = question.id || (question as any)._id;
    const suggestedValue = getSuggestedValue(qId);
    
    // Only show if we HAVE a suggestion for this specific field
    if (suggestedValue === undefined || suggestedValue === null || String(suggestedValue).trim() === "") {
      return null;
    }

    // Also check if current value matches suggested value (roughly)
    if (String(value || "").trim().toLowerCase() === String(suggestedValue || "").trim().toLowerCase()) {
      return null;
    }

    return (
      <div className="mt-2 animate-in fade-in slide-in-from-top-1 duration-300">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onApplyFullSuggestion();
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all shadow-sm ${
            darkMode
              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20 hover:border-blue-500/30'
              : 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100 hover:border-blue-300'
          }`}
        >
          <RefreshCw className="h-3 w-3" />
          Show the filled answer
        </button>
      </div>
    );
  };

  const renderInput = () => {
    switch (question.type) {
      case "paragraph":
        return (
          <div className="space-y-1">
            <ParagraphInput
              question={question}
              value={value}
              onChange={onChange || (() => {})}
              readOnly={readOnly}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "search-select":
        return (
          <div className="space-y-1">
            <SearchSelect
              options={
                question.options?.map((opt) => ({ value: opt, label: opt })) || []
              }
              value={value || ""}
              onChange={onChange}
              placeholder="Select an option..."
              required={question.required}
              readOnly={readOnly}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "select":
        return (
          <div className="space-y-1.5">
            <select
              value={value || ""}
              onChange={(e) => !readOnly && onChange && onChange(e.target.value)}
              required={question.required}
              disabled={readOnly}
              className={`w-full px-4 py-2.5 sm:py-3 border rounded-xl text-sm font-medium transition-all duration-200 ${
                darkMode 
                  ? 'bg-slate-900 border-slate-800 text-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20' 
                  : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
              } ${readOnly ? "opacity-50 cursor-not-allowed" : ""} ${
                error ? "border-red-500 ring-4 ring-red-500/10" : ""
              }`}
            >
              <option value="">Select an option...</option>
              {question.options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "yesNoNA":
      case "radio":
      case "checkbox": {
        const options =
          question.options && question.options.length > 0
            ? question.options
            : question.type === "yesNoNA"
            ? ["Yes", "No", "N/A"]
            : [];
        const inputType = question.type === "checkbox" ? "checkbox" : "radio";
        return (
          <div className="space-y-2">
            <div className="grid gap-2 sm:gap-2.5">
              {options.map((option, idx) => {
                const isChecked = question.type === "checkbox"
                  ? Array.isArray(value) && value.includes(option)
                  : value === option;
                return (
                  <label
                    key={option}
                    className={`group flex items-center justify-between p-3 sm:p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                      isChecked
                        ? 'border-blue-500 bg-blue-50/80 dark:bg-blue-950/40 dark:border-blue-500 ring-2 ring-blue-500/15 shadow-sm'
                        : error 
                          ? 'border-red-300 dark:border-red-900/60 bg-red-50/30 dark:bg-red-950/20'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60 dark:hover:bg-slate-800/50'
                    } ${readOnly ? 'cursor-not-allowed opacity-60' : ''}`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                        isChecked
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-950 group-hover:text-blue-600'
                      }`}>
                        {OPTION_LETTERS[idx] || (idx + 1)}
                      </div>
                      <input
                        type={inputType}
                        name={question.id}
                        value={option}
                        checked={isChecked}
                        onChange={(e) => {
                          if (readOnly) return;
                          if (question.type === "checkbox") {
                            const newValue = Array.isArray(value) ? [...value] : [];
                            if (e.target.checked) {
                              newValue.push(option);
                            } else {
                              const index = newValue.indexOf(option);
                              if (index > -1) {
                                newValue.splice(index, 1);
                              }
                            }
                            onChange && onChange(newValue);
                          } else {
                            onChange && onChange(option);
                          }
                        }}
                        required={question.required && !value}
                        disabled={readOnly}
                        className="sr-only"
                      />
                      <span className={`text-xs sm:text-sm font-semibold transition-colors ${
                        isChecked ? 'text-blue-900 dark:text-blue-200 font-bold' : 'text-slate-700 dark:text-slate-300'
                      }`}>
                        {option}
                      </span>
                    </div>

                    <div className={`w-5 h-5 rounded-${question.type === 'radio' ? 'full' : 'md'} border flex items-center justify-center shrink-0 transition-all ml-2 ${
                      isChecked
                        ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 group-hover:border-blue-400'
                    }`}>
                      {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </label>
                );
              })}
            </div>
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );
      }

      case "radio-grid":
      case "checkbox-grid":
        return (
          <div className="space-y-1">
            <GridQuestion
              question={question}
              value={value || {}}
              onChange={onChange}
              type={question.type === "radio-grid" ? "radio" : "checkbox"}
              readOnly={readOnly}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "radio-image":
        return (
          <div className="space-y-1">
            <RadioImageQuestion
              question={question}
              value={value}
              onChange={onChange}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "rating":
        return (
          <div className="space-y-1">
            <RatingQuestion
              question={question}
              value={value}
              onChange={onChange}
              readOnly={readOnly}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );
      
      case "rating-number":
        return (
          <div className="space-y-1">
            <RatingNumberQuestion
              question={question}
              value={value}
              onChange={onChange}
              readOnly={readOnly}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );
      
      case "satisfaction-rating":
        return (
          <div className="space-y-1">
            <SatisfactionRatingQuestion
              question={question}
              value={value}
              onChange={onChange}
              readOnly={readOnly}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "slider-feedback":
        return (
          <div className="space-y-1">
            <SliderFeedback
              question={question}
              value={value}
              onChange={onChange}
              readOnly={readOnly}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "emoji-star-feedback":
        return (
          <div className="space-y-1">
            <EmojiStarFeedback
              question={question}
              value={value}
              onChange={onChange}
              readOnly={readOnly}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "emoji-reaction-feedback":
        return (
          <div className="space-y-1">
            <EmojiReactionFeedback
              question={question}
              value={value}
              onChange={onChange}
              readOnly={readOnly}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "productNPSTGWBuckets":
      case "productNPSTGRBuckets":
      case "serviceNPSTGRBuckets":
      case "serviceNPSTGWBuckets":
      case "custom-hierarchy":
      case "customhierarchy":
      case "hierarchical-choice":
      case "hierarchicalchoice":
      case "hierarchical multiple choice":
        return (
          <div className="space-y-1">
            <ProductNPSBuckets
              value={value}
              onChange={onChange}
              disabled={readOnly}
              error={!!error}
              questionType={question.type as any}
              customHierarchy={question.customHierarchy}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "scale":
        return (
          <div className="space-y-1">
            <ScaleQuestion
              question={question}
              value={value}
              onChange={onChange}
              readOnly={readOnly}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "file":
        return (
          <div className="space-y-1">
            <FileInput
              question={question}
              value={value}
              onChange={onChange}
              readOnly={readOnly}
              isValidationError={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      case "date":
      case "time":
        return (
          <div className="space-y-1">
            <DateTimeInput
              question={question}
              value={value}
              onChange={onChange}
              readOnly={readOnly}
              error={!!error}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );

      default:
        return (
          <div className="space-y-1">
            <input
              type={question.type}
              value={value || ""}
              onChange={(e) => !readOnly && onChange && onChange(e.target.value)}
              required={question.required}
              disabled={readOnly}
              className={`w-full px-3 py-1.5 border rounded-xl text-[11px] font-medium transition-all duration-300 ${
                darkMode 
                  ? 'bg-slate-900/50 border-slate-800 text-slate-200 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 placeholder-slate-700' 
                  : 'bg-white/50 border-slate-200 text-slate-900 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 placeholder-slate-400'
              } ${readOnly ? "opacity-50 cursor-not-allowed" : ""} ${
                error ? "border-red-500 ring-4 ring-red-500/10" : ""
              }`}
              placeholder={`Enter ${question.type === 'email' ? 'email' : (question.type === 'number' ? 'number' : 'response')}...`}
            />
            {renderLoadingIndicator()}
            {renderNoMatchIndicator()}
            {renderSuggestions()}
          </div>
        );
    }
  };

  const questionText = question.text?.trim() || "";
  const showLabel = questionText.length > 0;

  const activeError = error || validationError;
  const isAnswered = value !== undefined && value !== null && (
    Array.isArray(value) ? value.length > 0 : String(value).trim() !== ""
  );

  return (
    <div className="space-y-3" data-error={!!activeError}>
      {imageUrl ? (
        <div className="relative inline-flex mb-2">
          <img
            src={imageUrl}
            alt={questionText || "Question image"}
            className="max-h-48 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 object-contain shadow-sm"
          />
          {question.required && !showLabel ? (
            <span className="absolute top-1.5 right-1.5 text-base font-bold text-red-500">*</span>
          ) : null}
        </div>
      ) : null}
      {showLabel ? (
        <div className="flex items-start justify-between gap-3 mb-1.5">
          <label className="block text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
            <TranslatedText text={questionText} />
            {question.required ? (
              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900">
                {t("Required")}
              </span>
            ) : (
              <span className="ml-2 inline-flex items-center text-[11px] font-medium text-slate-400 dark:text-slate-500">
                ({t("Optional")})
              </span>
            )}
            {loadingRank && (
              <span className="ml-2 inline-flex items-center">
                <span className="animate-spin h-3 w-3 border-2 border-blue-500 border-t-transparent rounded-full"></span>
              </span>
            )}
            {rank !== null && !loadingRank && (
              <span className="inline-flex items-center gap-1.5 ml-2">
                <span className={`inline-flex items-center px-1.5 min-w-[22px] h-5 rounded-full border text-[10px] justify-center font-bold ${getRankStyle(value, darkMode)}`}>
                  #{rank}
                </span>
                {rank > 1 && (
                  <span className={`text-[10px] font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'} animate-fade-in`}>
                    ({t("Match Found")})
                  </span>
                )}
              </span>
            )}
          </label>
          {isAnswered && (
            <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 animate-fade-in">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t("Answered")}</span>
            </span>
          )}
        </div>
      ) : null}
      {question.description ? (
        <p className={`text-[10px] font-medium leading-relaxed mb-3 ${darkMode ? 'text-slate-500' : 'text-slate-500'}`}>
          <TranslatedText text={question.description} />
        </p>
      ) : null}
      {(question.subParam1 || question.subParam2) && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {question.subParam1 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.15em] bg-blue-500/10 text-blue-500 border border-blue-500/20">
              <TranslatedText text={question.subParam1} />
            </span>
          )}
          {question.subParam2 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-[0.15em] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <TranslatedText text={question.subParam2} />
            </span>
          )}
        </div>
      )}
      <div className="mt-2">
        {renderInput()}
        {renderFullSuggestionPrompt()}
      </div>
      {activeError && (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-red-500 mt-2 animate-fade-in">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{activeError}</span>
        </div>
      )}
    </div>
  );
}

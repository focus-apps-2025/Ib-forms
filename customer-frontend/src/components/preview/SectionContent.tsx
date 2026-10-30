import React from "react";
import type { Section } from "../../types";
import QuestionRenderer from "../QuestionRenderer";
import { useQuestionLogic } from "../../hooks/useQuestionLogic";
import { useTheme } from "../../context/ThemeContext";
import { TranslatedText } from "../../context/LanguageContext";

interface SectionContentProps {
  section: Section;
  formTitle: string;
  answers: Record<string, any>;
  onAnswerChange: (questionId: string, value: any) => void;
  readOnly?: boolean;
  validationErrors?: Set<string>;
  formId?: string;
  tenantSlug?: string;
  suggestedAnswers?: Record<string, any> | null;
  lastSuggestionSource?: string | null;
  onApplyFullSuggestion?: () => void;
  fetchingSuggestionsForId?: string | null;
}

export default function SectionContent({
  section,
  formTitle,
  answers,
  onAnswerChange,
  readOnly = false,
  validationErrors,
  formId,
  tenantSlug,
  suggestedAnswers,
  lastSuggestionSource,
  onApplyFullSuggestion,
  fetchingSuggestionsForId = null,
}: SectionContentProps) {
  const { darkMode } = useTheme();
  const { getOrderedVisibleQuestions } = useQuestionLogic();
  const visibleQuestions = getOrderedVisibleQuestions(
    section.questions,
    answers
  );

  const getFollowUpQuestionsForOption = (questionId: string, option: string) => {
    const question = section.questions.find((q) => q.id === questionId);
    if (!question) return [];
    
    return (
      question.followUpQuestions?.filter(
        (fq) => fq.showWhen?.questionId === questionId && fq.showWhen?.value === option
      ) || []
    );
  };

  return (
    <div className="w-full space-y-6 sm:space-y-8">
      {section.title && section.title !== formTitle && (
        <div className="mb-4 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-4 w-1 bg-blue-600 rounded-full" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              <TranslatedText text={section.title} />
            </h3>
          </div>
          {section.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl pl-3">
              <TranslatedText text={section.description} />
            </p>
          )}
        </div>
      )}

      <div className="space-y-6 sm:space-y-8">
        {visibleQuestions.map((q, idx) => (
          <div
            key={q.id}
            className={`p-4 sm:p-6 rounded-2xl border transition-all duration-300 ${
              validationErrors?.has(q.id)
                ? "border-red-400/80 bg-red-50/20 dark:border-red-900/60 dark:bg-red-950/10 shadow-sm shadow-red-500/5"
                : darkMode
                  ? "bg-slate-900/40 border-slate-800/80 hover:border-slate-700/80"
                  : "bg-slate-50/60 border-slate-200/80 hover:border-slate-300"
            } ${
              q.showWhen ? "ml-2 sm:ml-6 pl-4 border-l-4 border-l-blue-500" : ""
            }`}
          >
            <QuestionRenderer
              question={q}
              value={answers[q.id]}
              onChange={(value) => onAnswerChange(q.id, value)}
              readOnly={readOnly}
              formId={formId}
              tenantSlug={tenantSlug}
              error={validationErrors?.has(q.id) ? "This field is required" : undefined}
              suggestedAnswers={suggestedAnswers}
              lastSuggestionSource={lastSuggestionSource}
              onApplyFullSuggestion={onApplyFullSuggestion}
              fetchingSuggestionsForId={fetchingSuggestionsForId}
            />

            {(q.type === "radio" || q.type === "yesNoNA") && answers[q.id] && (
              <div className="mt-4 sm:mt-6 space-y-4 animate-fade-in">
                {getFollowUpQuestionsForOption(q.id, answers[q.id]).map((fq) => (
                  <div
                    key={fq.id}
                    className="p-4 sm:p-5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 transition-colors"
                  >
                    <QuestionRenderer
                      question={fq}
                      value={answers[fq.id]}
                      onChange={(value) => onAnswerChange(fq.id, value)}
                      readOnly={readOnly}
                      formId={formId}
                      tenantSlug={tenantSlug}
                      error={validationErrors?.has(fq.id) ? "This field is required" : undefined}
                      suggestedAnswers={suggestedAnswers}
                      lastSuggestionSource={lastSuggestionSource}
                      onApplyFullSuggestion={onApplyFullSuggestion}
                      fetchingSuggestionsForId={fetchingSuggestionsForId}
                    />
                  </div>
                ))}
              </div>
            )}

            {q.type === "checkbox" && Array.isArray(answers[q.id]) && (
              <div className="mt-4 sm:mt-6 space-y-4 animate-fade-in">
                {answers[q.id].map((selectedOption: string) =>
                  getFollowUpQuestionsForOption(q.id, selectedOption).map((fq) => (
                    <div
                      key={fq.id}
                      className="p-4 sm:p-5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 transition-colors"
                    >
                      <QuestionRenderer
                        question={fq}
                        value={answers[fq.id]}
                        onChange={(value) => onAnswerChange(fq.id, value)}
                        readOnly={readOnly}
                        formId={formId}
                        tenantSlug={tenantSlug}
                        suggestedAnswers={suggestedAnswers}
                        lastSuggestionSource={lastSuggestionSource}
                        onApplyFullSuggestion={onApplyFullSuggestion}
                        fetchingSuggestionsForId={fetchingSuggestionsForId}
                      />
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

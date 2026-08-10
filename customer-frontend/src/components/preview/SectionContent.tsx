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
    <div className="w-full space-y-8">
      {section.title && section.title !== formTitle && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="h-0.5 w-4 bg-blue-500 rounded-full" />
            <h2 className={`text-[11px] font-black uppercase tracking-[0.2em] ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              <TranslatedText text={section.title} />
            </h2>
          </div>
          {section.description && (
            <p className={`text-[10px] font-medium leading-relaxed max-w-xl ${darkMode ? 'text-slate-500' : 'text-slate-500'}`}>
              <TranslatedText text={section.description} />
            </p>
          )}
        </div>
      )}

      <div className="space-y-8">
        {visibleQuestions.map((q) => (
          <div
            key={q.id}
            className={`transition-all duration-500 ${
              q.showWhen ? "ml-1.5 sm:ml-4 pl-2 sm:pl-4 border-l-2 border-blue-500/20 py-1" : ""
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
              <div className="mt-4 sm:mt-6 ml-2 sm:ml-4 space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-left-2 duration-500">
                {getFollowUpQuestionsForOption(q.id, answers[q.id]).map((fq) => (
                  <div
                    key={fq.id}
                    className={`pl-3 sm:pl-5 border-l-2 border-emerald-500/20 py-3 sm:py-4 rounded-r-2xl transition-colors ${darkMode ? 'bg-emerald-500/5' : 'bg-emerald-50/30'}`}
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
              <div className="mt-4 sm:mt-6 ml-2 sm:ml-4 space-y-4 sm:space-y-6 animate-in fade-in slide-in-from-left-2 duration-500">
                {answers[q.id].map((selectedOption: string) =>
                  getFollowUpQuestionsForOption(q.id, selectedOption).map((fq) => (
                    <div
                      key={fq.id}
                      className={`pl-3 sm:pl-5 border-l-2 border-emerald-500/20 py-3 sm:py-4 rounded-r-2xl transition-colors ${darkMode ? 'bg-emerald-500/5' : 'bg-emerald-50/30'}`}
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

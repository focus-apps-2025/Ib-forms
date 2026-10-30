import React from 'react';
import type { FollowUpQuestion } from '../../types';
import { useTheme } from "../../context/ThemeContext";

interface SatisfactionRatingQuestionProps {
  question: FollowUpQuestion;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  error?: boolean;
}

const SATISFACTION_MOODS = [
  { val: 1, emoji: "😡", label: "Very Unsatisfied", activeBg: "bg-rose-500 border-rose-500 text-white shadow-rose-500/25" },
  { val: 2, emoji: "🙁", label: "Unsatisfied", activeBg: "bg-orange-500 border-orange-500 text-white shadow-orange-500/25" },
  { val: 3, emoji: "😐", label: "Neutral", activeBg: "bg-amber-500 border-amber-500 text-white shadow-amber-500/25" },
  { val: 4, emoji: "🙂", label: "Satisfied", activeBg: "bg-teal-600 border-teal-600 text-white shadow-teal-500/25" },
  { val: 5, emoji: "😍", label: "Very Satisfied", activeBg: "bg-emerald-600 border-emerald-600 text-white shadow-emerald-500/25" },
];

export default function SatisfactionRatingQuestion({
  question,
  value,
  onChange,
  readOnly = false,
  error = false,
}: SatisfactionRatingQuestionProps) {
  const { darkMode } = useTheme();
  const currentValue = value !== "" && value !== undefined ? parseInt(value) : null;

  const minLabel = question.minLabel || "Very unsatisfied";
  const maxLabel = question.maxLabel || "Very satisfied";

  return (
    <div className={`space-y-4 p-3 rounded-2xl transition-all duration-300 ${
      error ? "border border-red-500/50 bg-red-50/20 dark:bg-red-950/20 ring-4 ring-red-500/10" : ""
    }`}>
      <div className="flex flex-col items-center max-w-md mx-auto">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3.5 mb-3 w-full">
          {SATISFACTION_MOODS.map((mood) => {
            const isSelected = currentValue === mood.val;
            return (
              <button
                key={mood.val}
                type="button"
                onClick={() => !readOnly && onChange(mood.val.toString())}
                disabled={readOnly}
                className={`flex flex-col items-center justify-center w-12 h-14 sm:w-14 sm:h-16 rounded-2xl border transition-all duration-200 ${
                  isSelected
                    ? `${mood.activeBg} shadow-lg scale-105 z-10 font-bold`
                    : darkMode
                      ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                } ${readOnly ? 'cursor-not-allowed opacity-60' : 'cursor-pointer active:scale-95'}`}
              >
                <span className="text-xl sm:text-2xl mb-0.5">{mood.emoji}</span>
                <span className="text-xs font-bold">{mood.val}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Mood Chip */}
        {currentValue && (
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 animate-fade-in">
            {SATISFACTION_MOODS[currentValue - 1]?.label}
          </div>
        )}

        <div className="flex justify-between w-full px-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {minLabel}
          </span>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 text-right">
            {maxLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

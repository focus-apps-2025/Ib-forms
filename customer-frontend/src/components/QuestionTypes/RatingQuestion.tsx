import React from 'react';
import type { FollowUpQuestion } from '../../types';
import { useTheme } from "../../context/ThemeContext";

interface RatingQuestionProps {
  question: FollowUpQuestion;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  error?: boolean;
}

export default function RatingQuestion({
  question,
  value,
  onChange,
  readOnly = false,
  error = false,
}: RatingQuestionProps) {
  const { darkMode } = useTheme();
  
  // Default values based on common patterns if not specified
  const max = question.max || 5;
  const min = question.min !== undefined ? question.min : (max === 10 ? 0 : 1);
  const currentValue = value !== "" && value !== undefined ? parseInt(value) : null;

  const range = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  // Default labels based on NPS/CSAT if not provided
  const minLabel = question.minLabel || (max === 10 ? "Not at all likely" : "Very unsatisfied");
  const maxLabel = question.maxLabel || (max === 10 ? "Extremely likely" : "Very satisfied");

  return (
    <div className={`space-y-4 p-3 rounded-2xl transition-all duration-300 ${
      error ? "border border-red-500/50 bg-red-50/20 dark:bg-red-950/20 ring-4 ring-red-500/10" : ""
    }`}>
      <div className="flex flex-col items-center">
        <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 mb-3 w-full">
          {range.map((num) => {
            const isSelected = currentValue === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => !readOnly && onChange(num.toString())}
                disabled={readOnly}
                className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center text-sm font-bold transition-all duration-200 ${
                  isSelected
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/30 scale-105 z-10'
                    : darkMode
                      ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-blue-500/60 hover:text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-blue-500/50 hover:bg-blue-50/50'
                } ${readOnly ? 'cursor-not-allowed opacity-60' : 'cursor-pointer active:scale-95'}`}
              >
                {num}
              </button>
            );
          })}
        </div>
        
        <div className="flex justify-between w-full px-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 max-w-[45%]">
            {minLabel}
          </span>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 text-right max-w-[45%]">
            {maxLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

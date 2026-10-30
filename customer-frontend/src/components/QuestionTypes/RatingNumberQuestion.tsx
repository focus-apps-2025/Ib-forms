import React from 'react';
import type { FollowUpQuestion } from '../../types';
import { useTheme } from "../../context/ThemeContext";

interface RatingNumberQuestionProps {
  question: FollowUpQuestion;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  error?: boolean;
}

export default function RatingNumberQuestion({
  question,
  value,
  onChange,
  readOnly = false,
  error = false,
}: RatingNumberQuestionProps) {
  const { darkMode } = useTheme();
  
  const max = question.max || 10;
  const min = question.min !== undefined ? question.min : 0;
  const currentValue = value !== "" && value !== undefined ? parseInt(value) : null;

  const range = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  const minLabel = question.minLabel || (max === 10 ? "Not at all likely" : "Very unsatisfied");
  const maxLabel = question.maxLabel || (max === 10 ? "Extremely likely" : "Very satisfied");

  const getButtonColor = (num: number, isSelected: boolean) => {
    if (!isSelected) {
      return darkMode
        ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-blue-500/60 hover:text-white'
        : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400 hover:bg-blue-50/50';
    }
    if (num <= 6) return 'bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/25 scale-105';
    if (num <= 8) return 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/25 scale-105';
    return 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-500/25 scale-105';
  };

  return (
    <div className={`space-y-3 p-3 rounded-2xl transition-all duration-300 ${
      error ? "border border-red-500/50 bg-red-50/20 dark:bg-red-950/20 ring-4 ring-red-500/10" : ""
    }`}>
      <div className="flex flex-col items-center">
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-3 w-full">
          {range.map((num) => {
            const isSelected = currentValue === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => !readOnly && onChange(num.toString())}
                disabled={readOnly}
                className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl border flex items-center justify-center text-xs sm:text-sm font-bold transition-all duration-200 ${
                  getButtonColor(num, isSelected)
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

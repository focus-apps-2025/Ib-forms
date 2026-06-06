import React from "react";
import type { FollowUpQuestion } from "../../types";
import { useTheme } from "../../context/ThemeContext";

interface ParagraphInputProps {
  question: FollowUpQuestion;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  error?: boolean;
}

export default function ParagraphInput({
  question,
  value,
  onChange,
  readOnly = false,
  error = false,
}: ParagraphInputProps) {
  const { darkMode } = useTheme();
  
  return (
    <textarea
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      required={question.required}
      readOnly={readOnly}
      className={`w-full px-3 py-2 border rounded-lg text-[11px] font-medium transition-all duration-200 ${
        darkMode 
          ? 'bg-slate-900/50 border-slate-800 text-slate-200 placeholder-slate-600 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10' 
          : 'bg-white/50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10'
      } ${readOnly ? "opacity-50 cursor-not-allowed" : ""} ${
        error ? "border-red-500 ring-4 ring-red-500/10" : ""
      } min-h-[80px] resize-y leading-relaxed`}
      placeholder="Enter your detailed response..."
      rows={4}
    />
  );
}

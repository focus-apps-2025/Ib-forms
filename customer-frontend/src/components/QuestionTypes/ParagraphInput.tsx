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
      className={`w-full px-4 py-3 border rounded-xl text-sm font-medium transition-all duration-200 outline-none ${
        darkMode 
          ? 'bg-slate-900 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20' 
          : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
      } ${readOnly ? "opacity-50 cursor-not-allowed" : ""} ${
        error ? "border-red-500 ring-4 ring-red-500/10" : ""
      } min-h-[100px] resize-y leading-relaxed shadow-sm`}
      placeholder="Enter your detailed response here..."
      rows={4}
    />
  );
}

import React from "react";
import type { FollowUpQuestion } from "../../types";
import { useTheme } from "../../context/ThemeContext";
import { Calendar, Clock } from "lucide-react";

interface DateTimeInputProps {
  question: FollowUpQuestion;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  error?: boolean;
}

export default function DateTimeInput({
  question,
  value,
  onChange,
  readOnly = false,
  error = false,
}: DateTimeInputProps) {
  const { darkMode } = useTheme();
  const isDate = question.type === "date";
  const type = isDate ? "date" : "time";

  const handleSetCurrent = () => {
    if (readOnly) return;
    const now = new Date();
    if (isDate) {
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      onChange(`${yyyy}-${mm}-${dd}`);
    } else {
      const hh = String(now.getHours()).padStart(2, '0');
      const min = String(now.getMinutes()).padStart(2, '0');
      onChange(`${hh}:${min}`);
    }
  };

  return (
    <div className="space-y-2">
      <div className="relative flex items-center max-w-sm">
        <div className="absolute left-3.5 pointer-events-none text-slate-400 dark:text-slate-500">
          {isDate ? <Calendar className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
        </div>
        <input
          type={type}
          value={value || ""}
          onChange={(e) => !readOnly && onChange(e.target.value)}
          disabled={readOnly}
          required={question.required}
          className={`w-full pl-10 pr-4 py-2.5 sm:py-3 border rounded-xl text-sm font-medium transition-all duration-200 outline-none ${
            darkMode 
              ? 'bg-slate-900 border-slate-800 text-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 [color-scheme:dark]' 
              : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 [color-scheme:light]'
          } ${readOnly ? "opacity-50 cursor-not-allowed" : ""} ${
            error ? "border-red-500 ring-4 ring-red-500/10" : ""
          } shadow-sm`}
        />
      </div>

      {!readOnly && !value && (
        <button
          type="button"
          onClick={handleSetCurrent}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-900 transition-colors"
        >
          {isDate ? <Calendar className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
          <span>{isDate ? "Set Today's Date" : "Set Current Time"}</span>
        </button>
      )}
    </div>
  );
}

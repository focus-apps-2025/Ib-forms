import React, { useEffect } from "react";
import type { FollowUpQuestion } from "../../types";
import { useTheme } from "../../context/ThemeContext";

interface GridQuestionProps {
  question: FollowUpQuestion;
  value: Record<string, string | string[]>;
  onChange: (value: Record<string, string | string[]>) => void;
  type: "radio" | "checkbox";
  readOnly?: boolean;
  error?: boolean;
}

export default function GridQuestion({
  question,
  value,
  onChange,
  type,
  readOnly = false,
  error = false,
}: GridQuestionProps) {
  const { darkMode } = useTheme();
  
  if (!question.gridOptions) return null;
  const { rows, columns } = question.gridOptions;

  // Initialize empty values for each row
  useEffect(() => {
    const initializedValue = { ...value };
    let hasChanged = false;
    rows.forEach((row) => {
      if (!initializedValue[row]) {
        initializedValue[row] = type === "radio" ? "" : [];
        hasChanged = true;
      }
    });
    if (hasChanged) {
      onChange(initializedValue);
    }
  }, [rows, type, value, onChange]);

  const handleChange = (row: string, col: string, checked: boolean) => {
    if (readOnly) return;
    if (type === "radio") {
      onChange({ ...value, [row]: col });
    } else {
      const currentValues = (value[row] as string[]) || [];
      const newValues = checked
        ? [...currentValues, col]
        : currentValues.filter((v) => v !== col);
      onChange({ ...value, [row]: newValues });
    }
  };

  return (
    <div className={`overflow-x-auto rounded-2xl border transition-all duration-300 ${
      darkMode ? 'border-slate-800 bg-slate-900/60' : 'border-slate-200 bg-white'
    } ${
      error ? "border-red-500/50 ring-4 ring-red-500/10" : ""
    } shadow-sm`}>
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        <thead className={darkMode ? 'bg-slate-900' : 'bg-slate-50'}>
          <tr>
            <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-600 dark:text-slate-400">
              {question.text || "Criteria"}
            </th>
            {columns.map((col) => (
              <th
                key={col}
                className="px-4 py-3.5 text-center text-xs font-bold text-slate-600 dark:text-slate-400 whitespace-nowrap"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={`divide-y ${darkMode ? 'divide-slate-800/80' : 'divide-slate-100'}`}>
          {rows.map((row, idx) => (
            <tr
              key={row}
              className={`transition-colors duration-150 ${
                idx % 2 === 0
                  ? darkMode ? 'bg-slate-900/30' : 'bg-white'
                  : darkMode ? 'bg-slate-900/70' : 'bg-slate-50/50'
              } hover:bg-blue-50/40 dark:hover:bg-blue-950/20`}
            >
              <td className="px-5 py-3.5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                {row}
              </td>
              {columns.map((col) => {
                const isSelected = type === "radio"
                  ? value[row] === col
                  : (value[row] as string[])?.includes(col);
                  
                return (
                  <td
                    key={col}
                    onClick={() => !readOnly && handleChange(row, col, !isSelected)}
                    className="px-4 py-3.5 whitespace-nowrap text-center cursor-pointer"
                  >
                    <div className="flex justify-center items-center">
                      <input
                        type={type}
                        name={`${question.id}-${row}`}
                        checked={isSelected}
                        onChange={(e) => handleChange(row, col, e.target.checked)}
                        disabled={readOnly}
                        className={`h-4 w-4 text-blue-600 focus:ring-blue-500/20 border-slate-300 dark:border-slate-700 dark:bg-slate-900 ${
                          readOnly ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                        } ${type === 'radio' ? 'rounded-full' : 'rounded'}`}
                        required={
                          question.required && type === "radio" && !value[row]
                        }
                      />
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

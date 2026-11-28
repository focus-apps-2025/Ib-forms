import React from "react";
import type { FollowUpQuestion } from "../../types";
import { useLanguage } from "../../context/LanguageContext";

interface ParagraphInputProps {
  question: FollowUpQuestion;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

export default function ParagraphInput({
  question,
  value,
  onChange,
  readOnly = false,
}: ParagraphInputProps) {
  const { t } = useLanguage();
  return (
    <div className="space-y-2">
      <textarea
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        required={question.required}
        readOnly={readOnly}
        className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${
          readOnly
            ? "bg-gray-100 cursor-not-allowed"
            : "bg-white focus:ring-2 focus:ring-blue-500"
        } min-h-[120px] resize-y`}
        placeholder={question.description ? t(question.description) : t("Enter your detailed response...")}
        rows={6}
      />
      {question.description && (
        <p className="text-sm text-gray-500 dark:text-gray-500">{t(question.description)}</p>
      )}
    </div>
  );
}

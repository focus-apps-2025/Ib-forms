import React from "react";
import { useLanguage } from "../../context/LanguageContext";

interface FormHeaderProps {
  title: string;
  description: string;
  imageUrl?: string;
}

export default function FormHeader({
  title,
  description,
  imageUrl,
}: FormHeaderProps) {
  const { t } = useLanguage();

  return (
    <div className="w-full border-b border-gray-200 dark:border-gray-700 pb-8 relative">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">{t(title)}</h1>
        <div className="flex items-center px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 shadow-sm animate-pulse shrink-0">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500">
            {t("Preview Mode")}
          </span>
        </div>
      </div>
      {description && (
        <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">{t(description)}</p>
      )}
      {imageUrl && (
        <img
          src={imageUrl}
          alt={t("Form header")}
          className="w-full max-h-80 object-cover rounded-lg mt-6"
        />
      )}
    </div>
  );
}

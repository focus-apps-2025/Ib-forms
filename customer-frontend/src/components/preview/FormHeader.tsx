import React from "react";
import { useTheme } from "../../context/ThemeContext";
import { TranslatedText } from "../../context/LanguageContext";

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
  const { darkMode } = useTheme();

  return (
    <div className={`w-full border-b pb-6 mb-6 transition-all duration-500 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
      <h1 className={`text-2xl font-black tracking-tighter uppercase mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
        <TranslatedText text={title} />
      </h1>
      {description && (
        <div className={`max-w-2xl px-3 py-2 rounded-lg border border-dashed ${darkMode ? 'border-slate-800 bg-slate-900/20' : 'border-slate-200 bg-slate-50/50'}`}>
          <p className={`text-[11px] font-medium leading-relaxed ${darkMode ? 'text-slate-500' : 'text-slate-500'}`}>
            <TranslatedText text={description} />
          </p>
        </div>
      )}
      {imageUrl && (
        <div className="relative mt-6 group overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <img
            src={imageUrl}
            alt="Form header"
            className="w-full max-h-56 object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 pointer-events-none" />
        </div>
      )}
    </div>
  );
}

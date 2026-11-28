import React from "react";
import { Heart, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

interface ThankYouMessageProps {
  redirectPath?: string;
  customMessage?: string;
}

export default function ThankYouMessage({
  redirectPath = "/dashboard",
  customMessage,
}: ThankYouMessageProps) {
  const { t } = useLanguage();

  return (
    <div className="w-full bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center py-6 sm:py-12 px-4 sm:px-6 min-h-screen">
      <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 sm:p-8 text-center">
        <div className="mb-8 animate-in fade-in zoom-in duration-700">
          <div className="w-24 h-24 mx-auto mb-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center ring-8 ring-blue-50 dark:ring-blue-900/10">
            <Heart className="w-12 h-12 text-blue-600 dark:text-blue-500 fill-blue-600 dark:fill-blue-500 animate-pulse" />
          </div>
          <h1 className="text-3xl font-black mb-4 text-gray-900 dark:text-white tracking-tight">
            {t("Thank you for your response!")}
          </h1>
          <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
            {customMessage ? t(customMessage) : t("Your response has been successfully submitted.")}
          </p>
        </div>

        <div className="flex justify-center">
          <Link
            to={redirectPath}
            className="inline-flex items-center px-6 py-2.5 bg-blue-600 text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-2" />
            {t("Go Back")}
          </Link>
        </div>
      </div>
    </div>
  );
}

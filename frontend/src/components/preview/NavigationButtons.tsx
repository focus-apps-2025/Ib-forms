import React from "react";
import { Send, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

interface NavigationButtonsProps {
  isFirstSection: boolean;
  isLastSection: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
  submitDisabled: boolean;
  isSubmitting?: boolean;
}

export default function NavigationButtons({
  isFirstSection,
  isLastSection,
  onPrevious,
  onNext,
  onSubmit,
  submitDisabled,
  isSubmitting = false,
}: NavigationButtonsProps) {
  const { t } = useLanguage();

  const submitButtonClasses = submitDisabled || isSubmitting
    ? "flex items-center px-4 sm:px-8 py-2.5 sm:py-3 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed font-medium text-sm sm:text-base"
    : "flex items-center px-4 sm:px-8 py-2.5 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm sm:text-base";

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-3 pt-6 sm:pt-8 border-t border-gray-200 dark:border-gray-700 mt-8 sm:mt-12 flex-wrap sm:flex-nowrap">
      {!isFirstSection && (
        <button
          type="button"
          onClick={onPrevious}
          disabled={isSubmitting}
          className="flex items-center px-4 sm:px-8 py-2.5 sm:py-3 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 dark:bg-gray-800 transition-colors font-medium text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
          {t("Previous")}
        </button>
      )}

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {!isLastSection && (
          <button
            type="button"
            onClick={onNext}
            disabled={isSubmitting}
            className="flex items-center px-4 sm:px-8 py-2.5 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t("Next")}
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 ml-1 sm:ml-2" />
          </button>
        )}
        <button
          type="submit"
          onClick={onSubmit}
          disabled={submitDisabled || isSubmitting}
          className={submitButtonClasses}
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-gray-500 mr-2"></div>
              {t("Submitting...")}
            </>
          ) : (
            <>
              {t("Submit Response")}
              <Send className="w-4 h-4 sm:w-5 sm:h-5 ml-1.5 sm:ml-2" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

import React from "react";
import { CheckCircle2, ChevronUp, Loader2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";

interface NavigationButtonsProps {
  isFirstSection: boolean;
  isLastSection: boolean;
  onPrevious: () => void;
  onNext: (e: React.FormEvent) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitDisabled: boolean;
  submitting?: boolean;
}

export default function NavigationButtons({
  isFirstSection,
  isLastSection,
  onPrevious,
  onNext,
  onSubmit,
  submitDisabled,
  submitting = false,
}: NavigationButtonsProps) {
  const { darkMode } = useTheme();
  const { t } = useLanguage();

  return (
    <div className={`border-t ${darkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-100 bg-slate-50/50'} px-3 sm:px-6 py-3 -mx-3 sm:-mx-6 -mb-6 mt-8 sm:mt-10`}>
      <div className="flex items-center justify-between gap-2 sm:gap-4 flex-wrap sm:flex-nowrap">
        <div className="flex gap-2">
          {!isFirstSection && (
            <button
              type="button"
              onClick={onPrevious}
              className={`inline-flex items-center justify-center gap-1 rounded-md px-3.5 py-2.5 min-h-[40px] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-all duration-200 ${
                darkMode 
                  ? 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-200' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <ChevronUp className="h-3 w-3" />
              <span>{t("Previous")}</span>
            </button>
          )}
        </div>

        <div className="flex gap-2 ml-auto">
          {!isLastSection ? (
            <button
              type="button"
              onClick={onNext}
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-blue-600 px-4 py-2.5 min-h-[40px] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 transition-all duration-200 shadow-sm shadow-blue-500/10"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>{t("Saving...")}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  <span>{t("Next Section")}</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="submit"
              onClick={onSubmit}
              disabled={submitting || submitDisabled}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2.5 min-h-[40px] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50 transition-all duration-200 shadow-sm shadow-emerald-500/10"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>{t("Submitting...")}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  <span>{t("Submit Response")}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { CheckCircle2, ChevronUp, Loader2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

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

  return (
    <div className={`border-t ${darkMode ? 'border-slate-800 bg-slate-900/40' : 'border-slate-100 bg-slate-50/50'} px-6 py-3 -mx-6 -mb-6 mt-10`}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-2">
          {!isFirstSection && (
            <button
              type="button"
              onClick={onPrevious}
              className={`inline-flex items-center justify-center gap-1 rounded-md px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-wider transition-all duration-200 ${
                darkMode 
                  ? 'bg-slate-800/50 text-slate-500 hover:bg-slate-800 hover:text-slate-200' 
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <ChevronUp className="h-2.5 w-2.5" />
              <span>Previous</span>
            </button>
          )}
        </div>

        <div className="flex gap-2">
          {!isLastSection ? (
            <button
              type="button"
              onClick={onNext}
              disabled={submitting}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-blue-600 px-4 py-1.5 text-[9.5px] font-bold uppercase tracking-wider text-white hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 transition-all duration-200 shadow-sm shadow-blue-500/10"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-2.5 w-2.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  <span>Next Section</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="submit"
              onClick={onSubmit}
              disabled={submitting || submitDisabled}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-4 py-1.5 text-[9.5px] font-bold uppercase tracking-wider text-white hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50 transition-all duration-200 shadow-sm shadow-emerald-500/10"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-2.5 w-2.5 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  <span>Submit Response</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

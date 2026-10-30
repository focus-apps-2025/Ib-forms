import React from "react";
import { CheckCircle2, AlertCircle, ArrowLeft, ShieldCheck, Home } from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

interface ThankYouMessageProps {
  isDuplicate?: boolean;
  email?: string;
  redirectPath?: string;
  customMessage?: string;
  tenantSlug?: string;
}

export default function ThankYouMessage({
  isDuplicate = false,
  email,
  redirectPath,
  customMessage,
  tenantSlug,
}: ThankYouMessageProps) {
  const { darkMode } = useTheme();
  const finalRedirectPath = redirectPath || (tenantSlug ? `/${tenantSlug}` : "/");

  if (isDuplicate) {
    return (
      <div className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-100" : "bg-gradient-to-b from-amber-50/50 via-white to-slate-50 text-slate-900"} flex items-center justify-center p-4 sm:p-6 transition-colors duration-300`}>
        <div className="max-w-lg w-full bg-white dark:bg-slate-900 rounded-3xl border border-amber-200 dark:border-amber-900/60 shadow-2xl p-8 sm:p-10 text-center space-y-6">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-sm animate-fade-in">
            <AlertCircle className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Already Submitted
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              This form response has already been recorded{email ? ` for ${email}` : ""}.
            </p>
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 pt-1">
              Each unique invitation link can only be used once.
            </p>
          </div>

          <div className="pt-2">
            <Link
              to={finalRedirectPath}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-md shadow-blue-500/25 active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Portal</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-100" : "bg-gradient-to-b from-blue-50/50 via-white to-slate-50 text-slate-900"} flex items-center justify-center p-4 sm:p-6 transition-colors duration-300`}>
      <div className="max-w-lg w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl p-8 sm:p-10 text-center space-y-6 relative overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-b-full" />

        {/* Success Icon */}
        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-lg shadow-emerald-500/10 animate-fade-in">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        {/* Content */}
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Submission Confirmed</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Thank you for your response!
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-sm mx-auto">
            {customMessage || "Your submission has been successfully processed and recorded in the database."}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to={finalRedirectPath}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-md shadow-blue-500/25 active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Forms</span>
          </Link>
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-semibold rounded-xl transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Portal Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

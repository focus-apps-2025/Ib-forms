import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  ArrowRight,
  ShieldCheck,
  Zap,
  Sparkles,
  Sun,
  Moon,
  Search,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../context/LanguageContext";
import { LanguageToggle } from "../common/LanguageToggle";

export default function CustomerLandingPage() {
  const [tenantCode, setTenantCode] = useState("");
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useTheme();
  const { t } = useLanguage();

  const handleAccess = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = tenantCode.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (cleanSlug) {
      navigate(`/${cleanSlug}`);
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-100" : "bg-gradient-to-b from-slate-50 via-white to-slate-100 text-slate-900"} flex flex-col transition-colors duration-300`}>
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 dark:bg-slate-950/70 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                Focus <span className="text-blue-600 dark:text-blue-400 text-xs px-2 py-0.5 rounded-full font-bold bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800">PORTAL</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle compact={true} />
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-200 shadow-sm"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12 sm:py-20 relative overflow-hidden">
        {/* Ambient Gradient Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-blue-500/10 via-indigo-500/10 to-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl w-full text-center relative z-10 space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold shadow-sm animate-fade-in">
            <Sparkles className="h-3.5 w-3.5 text-blue-500 animate-pulse" />
            <span>{t("Secure Response & Form Management")}</span>
          </div>

          {/* Heading */}
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              {t("Welcome to the")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500">
                {t("Customer Portal")}
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              {t("Access your organization's forms, complete feedback surveys, and track responses seamlessly with real-time sync.")}
            </p>
          </div>

          {/* Tenant Search / Access Input */}
          <div className="max-w-lg mx-auto">
            <form
              onSubmit={handleAccess}
              className="p-2 sm:p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-900/5 dark:shadow-black/30 flex flex-col sm:flex-row items-center gap-2"
            >
              <div className="relative flex-1 w-full flex items-center">
                <Search className="absolute left-3.5 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                <input
                  type="text"
                  value={tenantCode}
                  onChange={(e) => setTenantCode(e.target.value)}
                  placeholder={t("Enter organization code or slug...")}
                  className="w-full pl-10 pr-4 py-2.5 bg-transparent text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={!tenantCode.trim()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-semibold text-sm transition-all duration-200 shadow-md shadow-blue-500/25 active:scale-95 whitespace-nowrap"
              >
                <span>{t("Open Portal")}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            <div className="mt-3 flex items-center justify-center gap-2 flex-wrap text-xs text-slate-500 dark:text-slate-400">
              <span>{t("Quick Jump:")}</span>
              {["focus", "school", "demo"].map((slug) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => {
                    setTenantCode(slug);
                    navigate(`/${slug}`);
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 dark:hover:text-blue-400 font-semibold border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  /{slug}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 text-center">
              {t("Have a direct link? You can paste it directly into your browser address bar.")}
            </p>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 max-w-2xl mx-auto text-left">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-start gap-3">
              <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0">
                <Zap className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">{t("Instant Auto-Save")}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  {t("Drafts persist automatically so your work is never lost.")}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 shrink-0">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">{t("Secure & Verified")}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  {t("End-to-end encrypted submissions with location security.")}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-start gap-3">
              <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 shrink-0">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">{t("Smart Suggestions")}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  {t("Auto-fills repeated questions based on historical matches.")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200 dark:border-slate-800/80 text-center">
        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
          <span>Focus Customer Experience Portal</span>
          <span>•</span>
          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {t("Systems Operational")}
          </span>
        </p>
      </footer>
    </div>
  );
}


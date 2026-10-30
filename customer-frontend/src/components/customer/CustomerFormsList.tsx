import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ArrowRight,
  FileText,
  Sun,
  Moon,
  Sparkles,
  Building2,
  Clock,
  CheckCircle2,
  X,
  RefreshCw,
  FolderOpen,
} from "lucide-react";
import { apiClient } from "../../api/client";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage, TranslatedText } from "../../context/LanguageContext";
import { LanguageToggle } from "../common/LanguageToggle";

interface Form {
  id: string;
  title: string;
  description: string;
  isActive: boolean;
  sections?: any[];
}

interface CustomerFormsListProps {
  tenantSlug: string;
}

export default function CustomerFormsList({
  tenantSlug,
}: CustomerFormsListProps) {
  const [allForms, setAllForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { darkMode, toggleDarkMode } = useTheme();
  const { t } = useLanguage();

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const response = await apiClient.getPublicForms(tenantSlug);
        const activeForms = (response.forms || []).filter(
          (form: any) => form.isActive === true
        );
        setAllForms(activeForms);
      } catch (err) {
        setError("Failed to load forms");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchForms();
  }, [tenantSlug]);

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return t("Good morning");
    if (hr < 18) return t("Good afternoon");
    return t("Good evening");
  };

  const forms = React.useMemo(() => {
    if (!searchQuery.trim()) return allForms;
    const query = searchQuery.toLowerCase().trim();
    return allForms.filter((form) => {
      const titleMatch = form.title ? form.title.toLowerCase().includes(query) : false;
      const descMatch = form.description ? form.description.toLowerCase().includes(query) : false;
      return titleMatch || descMatch;
    });
  }, [searchQuery, allForms]);

  // Loading State
  if (loading) {
    return (
      <div className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-400" : "bg-slate-50 text-slate-600"} flex flex-col items-center justify-center p-6 transition-colors duration-300`}>
        <div className="relative mb-4">
          <div className="h-14 w-14 rounded-2xl bg-blue-600/10 dark:bg-blue-500/20 flex items-center justify-center animate-pulse">
            <FileText className="h-7 w-7 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="absolute -inset-1 rounded-2xl border-2 border-blue-500/30 border-t-blue-500 animate-spin" />
        </div>
        <h3 className="text-sm font-bold tracking-wider uppercase text-slate-900 dark:text-white">
          {t("Loading Workspace Forms")}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {t("Retrieving active modules for")} <span className="font-semibold text-blue-600 dark:text-blue-400">{tenantSlug}</span>...
        </p>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-200" : "bg-slate-50 text-slate-800"} flex items-center justify-center p-6 transition-colors duration-300`}>
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-red-200 dark:border-red-900/50 shadow-2xl p-8 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-center justify-center text-red-600 dark:text-red-400">
            <RefreshCw className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {t("Unable to Load Forms")}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {t("We encountered an issue connecting to")} <span className="font-semibold">{tenantSlug}</span>. {t("Please check your connection and try again.")}
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-500/25 active:scale-95"
          >
            <RefreshCw className="h-4 w-4" />
            <span>{t("Retry Connection")}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} flex flex-col transition-colors duration-300 selection:bg-blue-500/25`}>
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-slate-950/80 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand & Organization */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex items-center gap-2">
              <span className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                Focus
              </span>
              <span className="hidden sm:inline-block text-slate-300 dark:text-slate-700">/</span>
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                <Building2 className="h-3 w-3 text-blue-500 shrink-0" />
                <span className="truncate">{tenantSlug}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Input on Desktop */}
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
              <input
                type="text"
                placeholder={t("Filter forms...")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-56 lg:w-64 pl-9 pr-8 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <LanguageToggle compact={true} />

            <button
              onClick={toggleDarkMode}
              className="p-2 sm:p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 shadow-sm"
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Welcome Banner */}
      <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-blue-50/50 via-white to-transparent dark:from-blue-950/20 dark:via-slate-950 dark:to-transparent py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-blue-500 animate-pulse" />
                <span>{getGreeting()}! {t("Welcome to the Feedback & Forms Portal")}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {t("Available Modules for")}{" "}
                <span className="capitalize text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">{tenantSlug}</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                {t("Select any active form below to submit your details or share feedback. All progress is automatically saved to your device as you type.")}
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-3">
                <div className="h-8 w-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">
                  {forms.length}
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {t("Active Forms")}
                  </div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {forms.length} {t("Ready to Fill")}
                  </div>
                </div>
              </div>

              <div className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex items-center gap-3">
                <div className="h-8 w-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {t("Portal Status")}
                  </div>
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {t("Live & Active")}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="mt-6 md:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder={t("Search forms by title or keyword...")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-9 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Forms Grid */}
      <main className="flex-1 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Toolbar */}
          <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-200 dark:border-slate-800/80">
            <div className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {t("Available Modules")}
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {forms.length} {forms.length === 1 ? t("Form Available") : t("Forms Available")}
            </span>
          </div>

          {/* Empty State */}
          {forms.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 p-12 text-center max-w-lg mx-auto">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-4">
                {searchQuery ? <Search className="h-8 w-8" /> : <FileText className="h-8 w-8" />}
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                {searchQuery ? t("No matching forms found") : t("No active forms available")}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                {searchQuery
                  ? t("No modules match your search query. Try searching with different keywords.")
                  : t("There are currently no active public forms configured for this organization.")}
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{t("Clear Search Filter")}</span>
                </button>
              )}
            </div>
          ) : (
            /* Cards Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {forms.map((form) => {
                const sectionCount = form.sections ? form.sections.length : 1;
                return (
                  <Link
                    key={form.id}
                    to={`/${tenantSlug}/forms/${form.id}`}
                    className="group relative flex flex-col justify-between rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/60 dark:hover:border-blue-500/60 p-6 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1 overflow-hidden"
                  >
                    {/* Top Accent Gradient Bar on Hover */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    <div>
                      {/* Card Header with Icon & Active Badge */}
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="h-11 w-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm">
                          <FileText className="h-5 w-5" />
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          {t("Active")}
                        </span>
                      </div>

                      {/* Title & Description */}
                      <div className="space-y-2 mb-6">
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug">
                          <TranslatedText text={form.title} />
                        </h3>
                        {form.description ? (
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                            <TranslatedText text={form.description} />
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 dark:text-slate-600 italic">
                            {t("No specific instructions provided. Click to open and begin filling.")}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Metadata & Start Button */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span>~2-4 min</span>
                        </span>
                        {sectionCount > 1 && (
                          <span>• {sectionCount} {t("Sections")}</span>
                        )}
                      </div>

                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform duration-200">
                        <span>{t("Start Form")}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400">
        <p>Focus Enterprise Customer Experience • {tenantSlug}</p>
      </footer>
    </div>
  );
}

import React, { useState } from "react";
import { BrowserRouter, Routes, Route, useParams, useNavigate } from "react-router-dom";
import CustomerFormsList from "./components/customer/CustomerFormsList";
import CustomerFormFiller from "./components/customer/CustomerFormFiller";
import CustomerLandingPage from "./components/customer/CustomerLandingPage";
import NotificationContainer from "./components/ui/NotificationContainer";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { AlertCircle, ArrowRight, Home, Sun, Moon } from "lucide-react";
import { LanguageToggle } from "./components/common/LanguageToggle";

function InvalidAccessScreen() {
  const [inputSlug, setInputSlug] = useState("");
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useTheme();

  const handleRedirect = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputSlug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (clean) {
      navigate(`/${clean}`);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"} transition-colors duration-300`}>
      {/* Top Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 backdrop-blur-xl">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors uppercase tracking-wider"
        >
          <Home className="h-4 w-4" />
          <span>Home</span>
        </button>
        <div className="flex items-center gap-3">
          <LanguageToggle compact={true} />
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 transition-colors"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-8 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-center justify-center text-red-600 dark:text-red-400 shadow-inner">
            <AlertCircle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Invalid Portal Link
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              The organization or form link you accessed is not recognized. Please verify the link or enter the organization code below.
            </p>
          </div>

          <form onSubmit={handleRedirect} className="space-y-3">
            <input
              type="text"
              value={inputSlug}
              onChange={(e) => setInputSlug(e.target.value)}
              placeholder="Enter organization code..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
            />
            <button
              type="submit"
              disabled={!inputSlug.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-semibold text-xs uppercase tracking-wider transition-all shadow-md shadow-blue-500/25 active:scale-95"
            >
              <span>Access Organization</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              ← Return to Main Portal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TenantRouteWrapper() {
  const { tenantSlug } = useParams<{ tenantSlug: string }>();

  if (!tenantSlug) {
    return <InvalidAccessScreen />;
  }

  return (
    <Routes>
      <Route path="/" element={<CustomerFormsList tenantSlug={tenantSlug} />} />
      <Route path="/forms/:formId" element={<CustomerFormFiller tenantSlug={tenantSlug} />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <NotificationContainer />
        <Routes>
          <Route path="/:tenantSlug/*" element={<TenantRouteWrapper />} />
          <Route path="/" element={<CustomerLandingPage />} />
          <Route path="*" element={<InvalidAccessScreen />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

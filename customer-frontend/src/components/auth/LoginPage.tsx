import React, { useState, useEffect } from "react";
import { LogIn, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../../context/NotificationContext";
import { useLanguage } from "../../context/LanguageContext";
import { LanguageToggle } from "../common/LanguageToggle";

export default function LoginPage() {
  const {
    login,
    error: authError,
    loading: authLoading,
    isAuthenticated,
  } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState("superadmin@gmail.com");
  const [password, setPassword] = useState("srimathi123");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const success = await login(email, password);
    if (success) {
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 relative">
      <div className="absolute top-4 right-4 z-50">
        <LanguageToggle compact={true} />
      </div>

      <div className="bg-white rounded-lg w-full max-w-md border border-neutral-200 shadow-sm">
        {/* Header */}
        <div className="px-6 py-6 border-b border-neutral-200">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-lg mb-4">
              <LogIn className="w-8 h-8 text-white" />
            </div>
            <h1 className="font-medium mb-2">{t("Welcome Back")}</h1>
            <p className="text-primary-600">{t("Sign in to access your dashboard")}</p>
          </div>
        </div>

        {/* Form content */}
        <div className="px-6 py-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email field */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-primary-700">
                {t("Email Address")}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="w-5 h-5 text-primary-400" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`input-field pl-12 pr-4 border ${
                    authError
                      ? "border-red-400 focus:border-red-500"
                      : "border-neutral-200"
                  }`}
                  placeholder="admin@focus.com"
                  required
                  aria-invalid={!!authError}
                  aria-describedby={authError ? "auth-error" : undefined}
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-primary-700">
                {t("Password")}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-primary-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`input-field pl-12 pr-12 border ${
                    authError
                      ? "border-red-400 focus:border-red-500"
                      : "border-neutral-200"
                  }`}
                  placeholder="•••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400 hover:text-primary-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Error message */}
            {authError && (
              <div
                id="auth-error"
                className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600"
              >
                {authError}
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full btn-primary py-2.5 flex items-center justify-center space-x-2"
            >
              {authLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <span>{t("Sign In")}</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

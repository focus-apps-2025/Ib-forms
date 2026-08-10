import React from "react";
import { User, Menu } from "lucide-react";
import { useLogo } from "../context/LogoContext";
import { useAuth } from "../context/AuthContext";
import { useSidebar } from "../context/SidebarContext";
import { LanguageToggle } from "./common/LanguageToggle";

export default function Header() {
  const { logo } = useLogo();
  const { user, isAuthenticated } = useAuth();
  const { isCollapsed, toggleSidebar, isMobileOpen } = useSidebar();

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 h-16 bg-white border-b border-neutral-200 z-30 transition-all duration-300 ${
          isCollapsed ? "lg:pl-16" : "lg:pl-64"
        }`}
      >
        <div className="flex items-center justify-between h-full px-6">
          {/* Left side - mobile toggle and logo */}
          <div className="flex items-center">
            <button
              onClick={toggleSidebar}
              className="lg:hidden mr-4 p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            {/* Mobile logo when sidebar is closed */}
            <div className="lg:hidden flex items-center">
              <img
                src={logo}
                alt="Logo"
                className="h-8 w-auto object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          </div>

          {/* Right side - language toggle and user info */}
          <div className="flex items-center space-x-3">
            <LanguageToggle compact={true} />
            {isAuthenticated && (
              <div className="flex items-center space-x-3 px-3 py-2 bg-primary-50 rounded-lg">
                <User className="w-5 h-5 text-primary-600" />
                <span className="text-sm font-medium text-primary-600">
                  {user?.firstName} {user?.lastName}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}

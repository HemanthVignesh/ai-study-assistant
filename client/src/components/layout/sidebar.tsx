import { Link, useLocation } from "wouter";
import { useTheme } from "@/components/common/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: "fas fa-home" },
  { name: "Upload Documents", href: "/upload", icon: "fas fa-upload" },
  { name: "AI Chat", href: "/chat", icon: "fas fa-comments" },
  { name: "Flashcards", href: "/flashcards", icon: "fas fa-layer-group" },
  { name: "Study Plans", href: "/study-plans", icon: "fas fa-calendar-alt" },
  { name: "Mind Maps", href: "/mind-maps", icon: "fas fa-project-diagram" },
  { name: "Progress", href: "/progress", icon: "fas fa-chart-line" },
];

export function Sidebar() {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { logoutMutation } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div 
        className={cn(
          "fixed left-0 top-0 h-full w-64 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-r border-gray-200 dark:border-gray-700 shadow-lg z-40 transform transition-transform duration-300",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
        data-testid="sidebar"
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
              <i className="fas fa-brain text-white text-lg"></i>
            </div>
            <div>
              <h2 className="font-bold text-gray-800 dark:text-white">ABSA</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Study Assistant</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4 space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href || (location === "/" && item.href === "/dashboard");
            return (
              <Link key={item.name} href={item.href}>
                <div 
                  className={cn(
                    "flex items-center space-x-3 p-3 rounded-lg font-medium transition-colors cursor-pointer",
                    isActive 
                      ? "bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300" 
                      : "hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                  )}
                  data-testid={`nav-${item.href.substring(1) || 'dashboard'}`}
                >
                  <i className={`${item.icon} w-5`}></i>
                  <span>{item.name}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Settings & Theme Toggle */}
        <div className="absolute bottom-4 left-4 right-4 space-y-2">
          <button 
            onClick={toggleTheme}
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 w-full transition-colors cursor-pointer"
            data-testid="button-theme-toggle"
          >
            <i className={`fas ${theme === 'dark' ? 'fa-sun' : 'fa-moon'} w-5`}></i>
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button 
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400 w-full transition-colors font-medium cursor-pointer"
            data-testid="button-logout"
          >
            {logoutMutation.isPending ? (
              <i className="fas fa-spinner fa-spin w-5"></i>
            ) : (
              <i className="fas fa-sign-out-alt w-5"></i>
            )}
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden bg-white dark:bg-gray-800 p-2 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700"
        data-testid="button-menu-toggle"
      >
        <i className="fas fa-bars text-gray-600 dark:text-gray-300"></i>
      </button>
    </>
  );
}

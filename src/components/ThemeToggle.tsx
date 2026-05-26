"use client";

import { useState, useEffect } from "react";
import { getStoredTheme, setStoredTheme, applyTheme, type Theme } from "@/lib/theme";

interface ThemeToggleProps {
  className?: string;
}

/**
 * ThemeToggle renders a button that switches between light and dark mode.
 * It persists the user's preference to localStorage and applies the theme
 * by toggling the `dark` class on <html>.
 *
 * Requirements: 1.1, 1.2, 1.3, 1.4, 8.1, 8.2, 8.5
 */
export default function ThemeToggle({ className }: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    setTheme(getStoredTheme());
  }, []);

  function handleToggle() {
    const newTheme: Theme = theme === "light" ? "dark" : "light";
    setStoredTheme(newTheme);
    applyTheme(newTheme);
    setTheme(newTheme);
  }

  const ariaLabel =
    theme === "light" ? "Switch to dark mode" : "Switch to light mode";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={ariaLabel}
      className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900 transition-colors ${className ?? ""}`}
    >
      {theme === "dark" ? (
        // Sun icon — shown when dark mode is active (click to switch to light)
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5"
          aria-hidden="true"
        >
          <circle cx={12} cy={12} r={5} />
          <line x1={12} y1={1} x2={12} y2={3} />
          <line x1={12} y1={21} x2={12} y2={23} />
          <line x1={4.22} y1={4.22} x2={5.64} y2={5.64} />
          <line x1={18.36} y1={18.36} x2={19.78} y2={19.78} />
          <line x1={1} y1={12} x2={3} y2={12} />
          <line x1={21} y1={12} x2={23} y2={12} />
          <line x1={4.22} y1={19.78} x2={5.64} y2={18.36} />
          <line x1={18.36} y1={5.64} x2={19.78} y2={4.22} />
        </svg>
      ) : (
        // Moon icon — shown when light mode is active (click to switch to dark)
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}

const THEME_STORAGE_KEY = "cv-maker-theme";

export type Theme = "light" | "dark";

/**
 * Reads the stored theme from localStorage.
 * Returns "light" as default if no valid theme is found or localStorage is unavailable.
 */
export function getStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
    return "light";
  } catch {
    return "light";
  }
}

/**
 * Persists the given theme to localStorage.
 * Silently fails if localStorage is unavailable.
 */
export function setStoredTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Silently fail if localStorage unavailable
  }
}

/**
 * Applies the given theme by adding or removing the `dark` class
 * on `document.documentElement`.
 */
export function applyTheme(theme: Theme): void {
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

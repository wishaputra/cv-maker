/**
 * ThemeScript renders an inline script that executes before React hydration
 * to apply the stored theme class to <html>, preventing flash of incorrect theme (FOUC).
 *
 * Requirements: 3.2, 3.3, 3.4, 3.5
 */
export default function ThemeScript() {
  const script = `
(function() {
  try {
    var stored = localStorage.getItem("cv-maker-theme");
    if (stored === "light" || stored === "dark") {
      if (stored === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("cv-maker-theme", "light");
    }
  } catch (e) {
    document.documentElement.classList.remove("dark");
  }
})();
`;

  return (
    <script
      dangerouslySetInnerHTML={{ __html: script }}
      suppressHydrationWarning
    />
  );
}

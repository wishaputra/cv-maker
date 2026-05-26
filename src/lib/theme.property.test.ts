import { describe, it, expect, beforeEach } from "vitest";
import fc from "fast-check";
import { getStoredTheme, setStoredTheme } from "./theme";

// Feature: theme-and-optional-links, Property 3: Invalid theme values default to light

/**
 * **Validates: Requirements 3.4**
 *
 * For any string stored in the theme localStorage key that is not "light" or "dark",
 * getStoredTheme SHALL return "light".
 */
describe("Property 3: Invalid theme values default to light", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("any arbitrary string (excluding 'light'/'dark') stored in localStorage causes getStoredTheme to return 'light'", () => {
    fc.assert(
      fc.property(
        fc.string().filter((s) => s !== "light" && s !== "dark"),
        (invalidValue) => {
          localStorage.setItem("cv-maker-theme", invalidValue);
          expect(getStoredTheme()).toBe("light");
        }
      ),
      { numRuns: 100 }
    );
  });
});


// Feature: theme-and-optional-links, Property 2: Theme persistence round-trip
/**
 * **Validates: Requirements 3.1, 3.2**
 *
 * For any valid theme value ("light" or "dark"), storing it via `setStoredTheme`
 * and then reading it via `getStoredTheme` SHALL return the same theme value.
 */
describe("Property 2: Theme persistence round-trip", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("setStoredTheme followed by getStoredTheme returns the same value", () => {
    fc.assert(
      fc.property(fc.constantFrom("light" as const, "dark" as const), (theme) => {
        setStoredTheme(theme);
        const retrieved = getStoredTheme();
        expect(retrieved).toBe(theme);
      }),
      { numRuns: 100 }
    );
  });
});

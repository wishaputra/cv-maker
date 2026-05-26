import { describe, it, expect, beforeEach, vi } from "vitest";
import { getStoredTheme, setStoredTheme, applyTheme, Theme } from "./theme";

describe("getStoredTheme", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns "light" when no theme is stored', () => {
    expect(getStoredTheme()).toBe("light");
  });

  it('returns "light" when stored value is "light"', () => {
    localStorage.setItem("cv-maker-theme", "light");
    expect(getStoredTheme()).toBe("light");
  });

  it('returns "dark" when stored value is "dark"', () => {
    localStorage.setItem("cv-maker-theme", "dark");
    expect(getStoredTheme()).toBe("dark");
  });

  it('returns "light" when stored value is invalid', () => {
    localStorage.setItem("cv-maker-theme", "blue");
    expect(getStoredTheme()).toBe("light");
  });

  it('returns "light" when stored value is an empty string', () => {
    localStorage.setItem("cv-maker-theme", "");
    expect(getStoredTheme()).toBe("light");
  });

  it('returns "light" when localStorage throws', () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("localStorage unavailable");
    });
    expect(getStoredTheme()).toBe("light");
    vi.restoreAllMocks();
  });
});

describe("setStoredTheme", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists "light" to localStorage', () => {
    setStoredTheme("light");
    expect(localStorage.getItem("cv-maker-theme")).toBe("light");
  });

  it('persists "dark" to localStorage', () => {
    setStoredTheme("dark");
    expect(localStorage.getItem("cv-maker-theme")).toBe("dark");
  });

  it("does not throw when localStorage is unavailable", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("localStorage unavailable");
    });
    expect(() => setStoredTheme("dark")).not.toThrow();
    vi.restoreAllMocks();
  });
});

describe("applyTheme", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark");
  });

  it('adds "dark" class to documentElement when theme is "dark"', () => {
    applyTheme("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it('removes "dark" class from documentElement when theme is "light"', () => {
    document.documentElement.classList.add("dark");
    applyTheme("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it('does not add "dark" class when theme is "light"', () => {
    applyTheme("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("is idempotent — applying dark twice does not duplicate the class", () => {
    applyTheme("dark");
    applyTheme("dark");
    const darkCount = Array.from(document.documentElement.classList).filter(
      (c) => c === "dark"
    ).length;
    expect(darkCount).toBe(1);
  });
});

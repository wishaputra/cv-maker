import { render } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import ThemeScript from "./ThemeScript";

describe("ThemeScript", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("renders an inline script element", () => {
    const { container } = render(<ThemeScript />);
    const script = container.querySelector("script");
    expect(script).not.toBeNull();
    expect(script?.innerHTML).toContain("cv-maker-theme");
  });

  it("script content reads from localStorage", () => {
    const { container } = render(<ThemeScript />);
    const script = container.querySelector("script");
    expect(script?.innerHTML).toContain('localStorage.getItem("cv-maker-theme")');
  });

  it("script content validates for light and dark values", () => {
    const { container } = render(<ThemeScript />);
    const script = container.querySelector("script");
    const content = script?.innerHTML ?? "";
    expect(content).toContain('"light"');
    expect(content).toContain('"dark"');
  });

  it("script content applies dark class to documentElement", () => {
    const { container } = render(<ThemeScript />);
    const script = container.querySelector("script");
    const content = script?.innerHTML ?? "";
    expect(content).toContain("document.documentElement.classList.add");
    expect(content).toContain("document.documentElement.classList.remove");
  });

  it("script content overwrites invalid values with light", () => {
    const { container } = render(<ThemeScript />);
    const script = container.querySelector("script");
    const content = script?.innerHTML ?? "";
    expect(content).toContain('localStorage.setItem("cv-maker-theme", "light")');
  });

  it("script content wraps logic in try/catch for localStorage unavailability", () => {
    const { container } = render(<ThemeScript />);
    const script = container.querySelector("script");
    const content = script?.innerHTML ?? "";
    expect(content).toContain("try");
    expect(content).toContain("catch");
  });
});

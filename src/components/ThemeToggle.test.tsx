import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import ThemeToggle from "./ThemeToggle";

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("renders a button element", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();
  });

  it("has minimum 44x44px tap target via class", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    expect(button.className).toContain("min-w-[44px]");
    expect(button.className).toContain("min-h-[44px]");
  });

  it("displays moon icon when light mode is active (default)", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    const svg = button.querySelector("svg");
    expect(svg).not.toBeNull();
    // Moon icon has a path element with the moon shape
    const path = svg?.querySelector("path");
    expect(path).not.toBeNull();
  });

  it("has aria-label 'Switch to dark mode' when in light mode", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button", { name: "Switch to dark mode" });
    expect(button).toBeInTheDocument();
  });

  it("toggles to dark mode on click", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    fireEvent.click(button);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("cv-maker-theme")).toBe("dark");
  });

  it("displays sun icon after toggling to dark mode", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    fireEvent.click(button);

    // Sun icon has circle and line elements
    const circle = button.querySelector("circle");
    expect(circle).not.toBeNull();
  });

  it("updates aria-label after toggling to dark mode", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    fireEvent.click(button);

    expect(button).toHaveAttribute("aria-label", "Switch to light mode");
  });

  it("toggles back to light mode on second click", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    fireEvent.click(button);

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("cv-maker-theme")).toBe("light");
  });

  it("initializes from stored dark theme", () => {
    localStorage.setItem("cv-maker-theme", "dark");
    render(<ThemeToggle />);

    // After useEffect runs, should show sun icon (dark mode active)
    const button = screen.getByRole("button", { name: "Switch to light mode" });
    expect(button).toBeInTheDocument();
  });

  it("has visible focus indicator classes", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    expect(button.className).toContain("focus-visible:ring-2");
  });

  it("applies custom className when provided", () => {
    render(<ThemeToggle className="custom-class" />);
    const button = screen.getByRole("button");
    expect(button.className).toContain("custom-class");
  });
});

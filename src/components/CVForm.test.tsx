import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import CVForm from "./CVForm";
import { createDefaultCVData } from "@/lib/defaults";
import type { CVData, ValidationErrors } from "@/types/cv";

describe("CVForm", () => {
  const defaultProps = {
    data: createDefaultCVData(),
    errors: {} as ValidationErrors,
    onChange: vi.fn(),
    onExport: vi.fn(),
    onClear: vi.fn(),
  };

  it("renders all section sub-components", () => {
    render(<CVForm {...defaultProps} />);

    // HeaderSection
    expect(screen.getByText("Personal Information")).toBeInTheDocument();
    // SummarySection
    expect(screen.getByText("Professional Summary")).toBeInTheDocument();
    // SkillsSection
    expect(screen.getByText("Technical Skills")).toBeInTheDocument();
    // ExperienceSection
    expect(screen.getByText("Work Experience")).toBeInTheDocument();
    // ProjectsSection
    expect(screen.getByText("Projects")).toBeInTheDocument();
    // EducationSection
    expect(screen.getByText("Education")).toBeInTheDocument();
    // CertificationsSection
    expect(
      screen.getByText("Certifications & Additional Information")
    ).toBeInTheDocument();
  });

  it("renders Export PDF button", () => {
    render(<CVForm {...defaultProps} />);

    const exportButton = screen.getByRole("button", { name: /Export PDF/i });
    expect(exportButton).toBeInTheDocument();
  });

  it("renders Clear Data button", () => {
    render(<CVForm {...defaultProps} />);

    const clearButton = screen.getByRole("button", { name: /Clear Data/i });
    expect(clearButton).toBeInTheDocument();
  });

  it("calls onExport when Export PDF button is clicked", () => {
    const onExport = vi.fn();
    render(<CVForm {...defaultProps} onExport={onExport} />);

    fireEvent.click(screen.getByRole("button", { name: /Export PDF/i }));
    expect(onExport).toHaveBeenCalledTimes(1);
  });

  it("shows confirmation dialog and calls onClear when confirmed", () => {
    const onClear = vi.fn();
    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(<CVForm {...defaultProps} onClear={onClear} />);

    fireEvent.click(screen.getByRole("button", { name: /Clear Data/i }));

    expect(window.confirm).toHaveBeenCalledWith(
      "Are you sure you want to clear all data? This action cannot be undone."
    );
    expect(onClear).toHaveBeenCalledTimes(1);

    vi.restoreAllMocks();
  });

  it("does not call onClear when confirmation is cancelled", () => {
    const onClear = vi.fn();
    vi.spyOn(window, "confirm").mockReturnValue(false);

    render(<CVForm {...defaultProps} onClear={onClear} />);

    fireEvent.click(screen.getByRole("button", { name: /Clear Data/i }));

    expect(window.confirm).toHaveBeenCalled();
    expect(onClear).not.toHaveBeenCalled();

    vi.restoreAllMocks();
  });

  it("calls onChange with updated header data when header changes", () => {
    const onChange = vi.fn();
    render(<CVForm {...defaultProps} onChange={onChange} />);

    const fullNameInput = screen.getByLabelText(/Full Name/);
    fireEvent.change(fullNameInput, { target: { value: "Jane Doe" } });

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        header: expect.objectContaining({ fullName: "Jane Doe" }),
      })
    );
  });

  it("passes errors to HeaderSection", () => {
    const errors: ValidationErrors = {
      "header.fullName": "Full name is required",
    };

    render(<CVForm {...defaultProps} errors={errors} />);

    expect(screen.getByText("Full name is required")).toBeInTheDocument();
  });

  it("has minimum 44px tap targets on action buttons", () => {
    render(<CVForm {...defaultProps} />);

    const exportButton = screen.getByRole("button", { name: /Export PDF/i });
    const clearButton = screen.getByRole("button", { name: /Clear Data/i });

    expect(exportButton.className).toContain("min-h-[44px]");
    expect(exportButton.className).toContain("min-w-[44px]");
    expect(clearButton.className).toContain("min-h-[44px]");
    expect(clearButton.className).toContain("min-w-[44px]");
  });
});

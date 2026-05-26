import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import CertificationsSection from "./CertificationsSection";

describe("CertificationsSection", () => {
  it("renders a labeled textarea", () => {
    render(<CertificationsSection value="" onChange={() => {}} />);

    const textarea = screen.getByLabelText("Certifications");
    expect(textarea).toBeInTheDocument();
    expect(textarea.tagName).toBe("TEXTAREA");
  });

  it("displays the current value", () => {
    render(
      <CertificationsSection value="AWS Certified" onChange={() => {}} />
    );

    const textarea = screen.getByLabelText("Certifications");
    expect(textarea).toHaveValue("AWS Certified");
  });

  it("calls onChange when text is entered", () => {
    const handleChange = vi.fn();
    render(<CertificationsSection value="" onChange={handleChange} />);

    const textarea = screen.getByLabelText("Certifications");
    fireEvent.change(textarea, { target: { value: "New cert" } });

    expect(handleChange).toHaveBeenCalledWith("New cert");
  });

  it("enforces max 2000 character limit via maxLength attribute", () => {
    render(<CertificationsSection value="" onChange={() => {}} />);

    const textarea = screen.getByLabelText("Certifications");
    expect(textarea).toHaveAttribute("maxLength", "2000");
  });

  it("displays character count", () => {
    render(
      <CertificationsSection value="Hello" onChange={() => {}} />
    );

    expect(screen.getByText("5/2000 characters")).toBeInTheDocument();
  });

  it("displays 0/2000 when value is empty", () => {
    render(<CertificationsSection value="" onChange={() => {}} />);

    expect(screen.getByText("0/2000 characters")).toBeInTheDocument();
  });

  it("shows character count in red when at max", () => {
    const maxValue = "a".repeat(2000);
    render(
      <CertificationsSection value={maxValue} onChange={() => {}} />
    );

    const charCount = screen.getByText("2000/2000 characters");
    expect(charCount).toHaveClass("text-red-600");
  });

  it("has a section heading", () => {
    render(<CertificationsSection value="" onChange={() => {}} />);

    expect(
      screen.getByRole("heading", {
        name: "Certifications & Additional Information",
      })
    ).toBeInTheDocument();
  });
});

import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import SummarySection from "./SummarySection";

describe("SummarySection", () => {
  it("renders a labeled textarea", () => {
    render(<SummarySection value="" onChange={() => {}} />);

    const textarea = screen.getByLabelText("Summary");
    expect(textarea).toBeInTheDocument();
    expect(textarea.tagName).toBe("TEXTAREA");
  });

  it("displays the section heading", () => {
    render(<SummarySection value="" onChange={() => {}} />);

    expect(screen.getByText("Professional Summary")).toBeInTheDocument();
  });

  it("displays the current value", () => {
    render(<SummarySection value="My professional summary" onChange={() => {}} />);

    const textarea = screen.getByLabelText("Summary") as HTMLTextAreaElement;
    expect(textarea.value).toBe("My professional summary");
  });

  it("calls onChange when text is entered", () => {
    const handleChange = vi.fn();
    render(<SummarySection value="" onChange={handleChange} />);

    const textarea = screen.getByLabelText("Summary");
    fireEvent.change(textarea, { target: { value: "New summary" } });

    expect(handleChange).toHaveBeenCalledWith("New summary");
  });

  it("displays character count", () => {
    render(<SummarySection value="Hello" onChange={() => {}} />);

    expect(screen.getByText("5/2000 characters")).toBeInTheDocument();
  });

  it("shows 0/2000 when value is empty", () => {
    render(<SummarySection value="" onChange={() => {}} />);

    expect(screen.getByText("0/2000 characters")).toBeInTheDocument();
  });

  it("does not call onChange when input exceeds max characters", () => {
    const handleChange = vi.fn();
    const longText = "a".repeat(2001);
    render(<SummarySection value="" onChange={handleChange} />);

    const textarea = screen.getByLabelText("Summary");
    fireEvent.change(textarea, { target: { value: longText } });

    expect(handleChange).not.toHaveBeenCalled();
  });

  it("allows input at exactly max characters", () => {
    const handleChange = vi.fn();
    const maxText = "a".repeat(2000);
    render(<SummarySection value="" onChange={handleChange} />);

    const textarea = screen.getByLabelText("Summary");
    fireEvent.change(textarea, { target: { value: maxText } });

    expect(handleChange).toHaveBeenCalledWith(maxText);
  });

  it("has maxLength attribute set to 2000", () => {
    render(<SummarySection value="" onChange={() => {}} />);

    const textarea = screen.getByLabelText("Summary") as HTMLTextAreaElement;
    expect(textarea.maxLength).toBe(2000);
  });

  it("has aria-describedby linking to character count", () => {
    render(<SummarySection value="" onChange={() => {}} />);

    const textarea = screen.getByLabelText("Summary");
    expect(textarea).toHaveAttribute("aria-describedby", "summary-char-count");
    expect(document.getElementById("summary-char-count")).toBeInTheDocument();
  });
});

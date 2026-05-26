import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import EducationSection from "./EducationSection";
import type { Education } from "@/types/cv";

function createEducation(overrides: Partial<Education> = {}): Education {
  return {
    id: "test-id-1",
    institution: "",
    degree: "",
    fieldOfStudy: "",
    graduationDate: "",
    ...overrides,
  };
}

describe("EducationSection", () => {
  it("renders the section heading", () => {
    render(<EducationSection data={[]} onChange={() => {}} />);
    expect(screen.getByText("Education")).toBeInTheDocument();
  });

  it("renders education entries with all fields", () => {
    const data: Education[] = [
      createEducation({
        id: "1",
        institution: "MIT",
        degree: "BS",
        fieldOfStudy: "CS",
        graduationDate: "2024",
      }),
    ];
    render(<EducationSection data={data} onChange={() => {}} />);

    expect(screen.getByDisplayValue("MIT")).toBeInTheDocument();
    expect(screen.getByDisplayValue("BS")).toBeInTheDocument();
    expect(screen.getByDisplayValue("CS")).toBeInTheDocument();
    expect(screen.getByDisplayValue("2024")).toBeInTheDocument();
  });

  it("calls onChange with a new entry when add button is clicked", () => {
    const onChange = vi.fn();
    render(<EducationSection data={[createEducation()]} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText("Add education entry"));

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData).toHaveLength(2);
    expect(newData[1].institution).toBe("");
    expect(newData[1].degree).toBe("");
    expect(newData[1].fieldOfStudy).toBe("");
    expect(newData[1].graduationDate).toBe("");
  });

  it("calls onChange without the removed entry when remove button is clicked", () => {
    const onChange = vi.fn();
    const data: Education[] = [
      createEducation({ id: "1", institution: "MIT" }),
      createEducation({ id: "2", institution: "Stanford" }),
    ];
    render(<EducationSection data={data} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText("Remove education entry 1"));

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData).toHaveLength(1);
    expect(newData[0].institution).toBe("Stanford");
  });

  it("disables add button when 5 entries are reached", () => {
    const data: Education[] = Array.from({ length: 5 }, (_, i) =>
      createEducation({ id: `id-${i}` })
    );
    render(<EducationSection data={data} onChange={() => {}} />);

    const addButton = screen.getByLabelText("Add education entry");
    expect(addButton).toBeDisabled();
  });

  it("enables add button when fewer than 5 entries exist", () => {
    const data: Education[] = [createEducation()];
    render(<EducationSection data={data} onChange={() => {}} />);

    const addButton = screen.getByLabelText("Add education entry");
    expect(addButton).not.toBeDisabled();
  });

  it("updates field value when input changes", () => {
    const onChange = vi.fn();
    const data: Education[] = [createEducation({ id: "1" })];
    render(<EducationSection data={data} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText("Institution"), {
      target: { value: "Harvard" },
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData[0].institution).toBe("Harvard");
  });

  it("has minimum 44px tap targets for buttons", () => {
    const data: Education[] = [createEducation({ id: "1" })];
    render(<EducationSection data={data} onChange={() => {}} />);

    const addButton = screen.getByLabelText("Add education entry");
    const removeButton = screen.getByLabelText("Remove education entry 1");

    expect(addButton.className).toContain("min-h-[44px]");
    expect(addButton.className).toContain("min-w-[44px]");
    expect(removeButton.className).toContain("min-h-[44px]");
    expect(removeButton.className).toContain("min-w-[44px]");
  });
});

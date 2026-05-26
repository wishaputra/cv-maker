import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import ExperienceSection from "./ExperienceSection";
import type { WorkExperience } from "@/types/cv";

function createEntry(overrides: Partial<WorkExperience> = {}): WorkExperience {
  return {
    id: "test-id-1",
    company: "",
    jobTitle: "",
    startDate: "",
    endDate: "",
    location: "",
    bullets: [""],
    ...overrides,
  };
}

describe("ExperienceSection", () => {
  it("renders a single experience entry with all fields", () => {
    const data = [createEntry()];
    render(<ExperienceSection data={data} onChange={() => {}} />);

    expect(screen.getByLabelText("Company")).toBeInTheDocument();
    expect(screen.getByLabelText("Job Title")).toBeInTheDocument();
    expect(screen.getByLabelText("Start Date")).toBeInTheDocument();
    expect(screen.getByLabelText("End Date")).toBeInTheDocument();
    expect(screen.getByLabelText("Location")).toBeInTheDocument();
  });

  it("calls onChange with new entry when add button is clicked", () => {
    const onChange = vi.fn();
    const data = [createEntry()];
    render(<ExperienceSection data={data} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText("Add work experience entry"));

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData).toHaveLength(2);
  });

  it("calls onChange without the removed entry when remove is clicked", () => {
    const onChange = vi.fn();
    const data = [
      createEntry({ id: "a", company: "Company A" }),
      createEntry({ id: "b", company: "Company B" }),
    ];
    render(<ExperienceSection data={data} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText("Remove experience 1"));

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData).toHaveLength(1);
    expect(newData[0].company).toBe("Company B");
  });

  it("disables add button when 10 entries are reached", () => {
    const entries = Array.from({ length: 10 }, (_, i) =>
      createEntry({ id: `id-${i}` })
    );
    render(<ExperienceSection data={entries} onChange={() => {}} />);

    const addButton = screen.getByLabelText("Add work experience entry");
    expect(addButton).toBeDisabled();
  });

  it("adds a bullet point to an entry", () => {
    const onChange = vi.fn();
    const data = [createEntry({ bullets: ["First bullet"] })];
    render(<ExperienceSection data={data} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText("Add bullet point to experience 1"));

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData[0].bullets).toHaveLength(2);
    expect(newData[0].bullets[1]).toBe("");
  });

  it("removes a bullet point from an entry", () => {
    const onChange = vi.fn();
    const data = [createEntry({ bullets: ["Bullet 1", "Bullet 2"] })];
    render(<ExperienceSection data={data} onChange={onChange} />);

    fireEvent.click(
      screen.getByLabelText("Remove bullet point 1 from experience 1")
    );

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData[0].bullets).toHaveLength(1);
    expect(newData[0].bullets[0]).toBe("Bullet 2");
  });

  it("disables add bullet button when 8 bullets are reached", () => {
    const data = [
      createEntry({
        bullets: Array.from({ length: 8 }, (_, i) => `Bullet ${i + 1}`),
      }),
    ];
    render(<ExperienceSection data={data} onChange={() => {}} />);

    const addBulletBtn = screen.getByLabelText(
      "Add bullet point to experience 1"
    );
    expect(addBulletBtn).toBeDisabled();
  });

  it("updates entry field when input changes", () => {
    const onChange = vi.fn();
    const data = [createEntry()];
    render(<ExperienceSection data={data} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText("Company"), {
      target: { value: "Acme Corp" },
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData[0].company).toBe("Acme Corp");
  });

  it("enforces max 300 characters on bullet point inputs", () => {
    const data = [createEntry({ bullets: ["test"] })];
    render(<ExperienceSection data={data} onChange={() => {}} />);

    const bulletInput = screen.getByLabelText(
      "Experience 1, bullet point 1"
    );
    expect(bulletInput).toHaveAttribute("maxLength", "300");
  });

  it("all buttons have minimum 44x44px tap target", () => {
    const data = [createEntry()];
    const { container } = render(
      <ExperienceSection data={data} onChange={() => {}} />
    );

    const buttons = container.querySelectorAll("button");
    buttons.forEach((button) => {
      expect(button.className).toContain("min-h-[44px]");
      expect(button.className).toContain("min-w-[44px]");
    });
  });
});

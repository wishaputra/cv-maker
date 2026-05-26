import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import ProjectsSection from "./ProjectsSection";
import { createEmptyProject } from "@/lib/defaults";
import type { Project } from "@/types/cv";

function makeProject(overrides: Partial<Project> = {}): Project {
  return { ...createEmptyProject(), ...overrides };
}

describe("ProjectsSection", () => {
  it("renders a project entry with name and technologies fields", () => {
    const data = [makeProject({ name: "My App", technologies: "React, Node" })];
    render(<ProjectsSection data={data} onChange={() => {}} />);

    expect(screen.getByDisplayValue("My App")).toBeInTheDocument();
    expect(screen.getByDisplayValue("React, Node")).toBeInTheDocument();
  });

  it("calls onChange with a new project when add button is clicked", () => {
    const onChange = vi.fn();
    const data = [makeProject()];
    render(<ProjectsSection data={data} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText("Add project entry"));

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData).toHaveLength(2);
  });

  it("disables add button when 10 projects are reached", () => {
    const data = Array.from({ length: 10 }, () => makeProject());
    render(<ProjectsSection data={data} onChange={() => {}} />);

    const addButton = screen.getByLabelText("Add project entry");
    expect(addButton).toBeDisabled();
  });

  it("calls onChange without the removed project when remove is clicked", () => {
    const onChange = vi.fn();
    const data = [makeProject({ name: "First" }), makeProject({ name: "Second" })];
    render(<ProjectsSection data={data} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText("Remove project 1"));

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData).toHaveLength(1);
    expect(newData[0].name).toBe("Second");
  });

  it("adds a bullet point to a project", () => {
    const onChange = vi.fn();
    const data = [makeProject()];
    render(<ProjectsSection data={data} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText("Add bullet point to project 1"));

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData[0].bullets).toHaveLength(2);
  });

  it("removes a bullet point from a project", () => {
    const onChange = vi.fn();
    const data = [makeProject({ bullets: ["bullet 1", "bullet 2"] })];
    render(<ProjectsSection data={data} onChange={onChange} />);

    fireEvent.click(screen.getByLabelText("Remove bullet point 1 from project 1"));

    expect(onChange).toHaveBeenCalledTimes(1);
    const newData = onChange.mock.calls[0][0];
    expect(newData[0].bullets).toHaveLength(1);
    expect(newData[0].bullets[0]).toBe("bullet 2");
  });

  it("disables add bullet button when 6 bullets are reached", () => {
    const data = [makeProject({ bullets: ["1", "2", "3", "4", "5", "6"] })];
    render(<ProjectsSection data={data} onChange={() => {}} />);

    const addBulletBtn = screen.getByLabelText("Add bullet point to project 1");
    expect(addBulletBtn).toBeDisabled();
  });

  it("enforces max 300 characters on bullet point inputs", () => {
    const data = [makeProject({ bullets: ["test"] })];
    render(<ProjectsSection data={data} onChange={() => {}} />);

    const bulletInput = screen.getByLabelText("Project 1 bullet point 1");
    expect(bulletInput).toHaveAttribute("maxLength", "300");
  });

  it("has minimum 44x44px tap targets on buttons", () => {
    const data = [makeProject()];
    render(<ProjectsSection data={data} onChange={() => {}} />);

    const addButton = screen.getByLabelText("Add project entry");
    expect(addButton.className).toContain("min-h-[44px]");
    expect(addButton.className).toContain("min-w-[44px]");
  });
});

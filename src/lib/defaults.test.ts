import { describe, it, expect } from "vitest";
import {
  createDefaultCVData,
  createEmptyExperience,
  createEmptyProject,
  createEmptyEducation,
} from "./defaults";

describe("createEmptyExperience", () => {
  it("returns a work experience with empty fields and a unique id", () => {
    const exp = createEmptyExperience();
    expect(exp.id).toBeTruthy();
    expect(exp.company).toBe("");
    expect(exp.jobTitle).toBe("");
    expect(exp.startDate).toBe("");
    expect(exp.endDate).toBe("");
    expect(exp.location).toBe("");
    expect(exp.bullets).toEqual([""]);
  });

  it("generates unique ids on each call", () => {
    const a = createEmptyExperience();
    const b = createEmptyExperience();
    expect(a.id).not.toBe(b.id);
  });
});

describe("createEmptyProject", () => {
  it("returns a project with empty fields and a unique id", () => {
    const proj = createEmptyProject();
    expect(proj.id).toBeTruthy();
    expect(proj.name).toBe("");
    expect(proj.technologies).toBe("");
    expect(proj.bullets).toEqual([""]);
  });

  it("generates unique ids on each call", () => {
    const a = createEmptyProject();
    const b = createEmptyProject();
    expect(a.id).not.toBe(b.id);
  });
});

describe("createEmptyEducation", () => {
  it("returns an education entry with empty fields and a unique id", () => {
    const edu = createEmptyEducation();
    expect(edu.id).toBeTruthy();
    expect(edu.institution).toBe("");
    expect(edu.degree).toBe("");
    expect(edu.fieldOfStudy).toBe("");
    expect(edu.graduationDate).toBe("");
  });

  it("generates unique ids on each call", () => {
    const a = createEmptyEducation();
    const b = createEmptyEducation();
    expect(a.id).not.toBe(b.id);
  });
});

describe("createDefaultCVData", () => {
  it("returns CVData with all empty string fields in header", () => {
    const data = createDefaultCVData();
    expect(data.header.fullName).toBe("");
    expect(data.header.location).toBe("");
    expect(data.header.phone).toBe("");
    expect(data.header.email).toBe("");
    expect(data.header.githubUrl).toBe("");
    expect(data.header.portfolioUrl).toBe("");
  });

  it("returns empty summary and certifications", () => {
    const data = createDefaultCVData();
    expect(data.summary).toBe("");
    expect(data.certifications).toBe("");
  });

  it("returns all empty skill categories", () => {
    const data = createDefaultCVData();
    expect(data.skills.languages).toBe("");
    expect(data.skills.frameworksAndLibraries).toBe("");
    expect(data.skills.mobileAndRealtime).toBe("");
    expect(data.skills.databaseAndBackend).toBe("");
    expect(data.skills.toolsAndWorkflow).toBe("");
  });

  it("includes one empty work experience entry", () => {
    const data = createDefaultCVData();
    expect(data.experience).toHaveLength(1);
    expect(data.experience[0].company).toBe("");
    expect(data.experience[0].id).toBeTruthy();
  });

  it("includes one empty project entry", () => {
    const data = createDefaultCVData();
    expect(data.projects).toHaveLength(1);
    expect(data.projects[0].name).toBe("");
    expect(data.projects[0].id).toBeTruthy();
  });

  it("includes one empty education entry", () => {
    const data = createDefaultCVData();
    expect(data.education).toHaveLength(1);
    expect(data.education[0].institution).toBe("");
    expect(data.education[0].id).toBeTruthy();
  });
});

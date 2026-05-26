import { describe, it, expect } from "vitest";
import fc from "fast-check";
import {
  isHeaderVisible,
  isSummaryVisible,
  isSkillsVisible,
  isExperienceVisible,
  isProjectsVisible,
  isEducationVisible,
  isCertificationsVisible,
} from "@/components/CVPreview";
import { createDefaultCVData } from "@/lib/defaults";
import type { CVData, WorkExperience, Project, Education } from "@/types/cv";

/**
 * Feature: cv-maker-website, Property 7: Section visibility based on content
 *
 * Validates: Requirements 4.3, 4.4
 *
 * For any CVData, a section SHALL be visible in the preview if and only if
 * at least one field within that section contains a non-whitespace character.
 * Sections with only whitespace or empty fields SHALL be hidden.
 */
describe("Property 7: Section visibility based on content", () => {
  // Helper: generate a string that is either whitespace-only or has content
  const maybeContentArb = fc.oneof(
    // Whitespace-only or empty
    fc.constantFrom("", "   ", "\t", "\n", "  \t\n  "),
    // Has at least one non-whitespace character
    fc.string({ minLength: 1, maxLength: 50 }).filter((s) => s.trim().length > 0)
  );

  // Helper to check if a string has non-whitespace content
  function hasContent(s: string): boolean {
    return s.trim().length > 0;
  }

  it("isHeaderVisible returns true iff header.fullName has non-whitespace content", () => {
    const headerArb = fc.record({
      fullName: maybeContentArb,
      location: maybeContentArb,
      phone: maybeContentArb,
      email: maybeContentArb,
      githubUrl: maybeContentArb,
      portfolioUrl: maybeContentArb,
    });

    fc.assert(
      fc.property(headerArb, (header) => {
        const data = createDefaultCVData();
        data.header = header;

        const visible = isHeaderVisible(data);
        const expected = hasContent(header.fullName);

        expect(visible).toBe(expected);
      }),
      { numRuns: 100 }
    );
  });

  it("isSummaryVisible returns true iff summary has non-whitespace content", () => {
    fc.assert(
      fc.property(maybeContentArb, (summary) => {
        const data = createDefaultCVData();
        data.summary = summary;

        const visible = isSummaryVisible(data);
        const expected = hasContent(summary);

        expect(visible).toBe(expected);
      }),
      { numRuns: 100 }
    );
  });

  it("isSkillsVisible returns true iff at least one skill category has non-whitespace content", () => {
    const skillsArb = fc.record({
      languages: maybeContentArb,
      frameworksAndLibraries: maybeContentArb,
      mobileAndRealtime: maybeContentArb,
      databaseAndBackend: maybeContentArb,
      toolsAndWorkflow: maybeContentArb,
    });

    fc.assert(
      fc.property(skillsArb, (skills) => {
        const data = createDefaultCVData();
        data.skills = skills;

        const visible = isSkillsVisible(data);
        const expected =
          hasContent(skills.languages) ||
          hasContent(skills.frameworksAndLibraries) ||
          hasContent(skills.mobileAndRealtime) ||
          hasContent(skills.databaseAndBackend) ||
          hasContent(skills.toolsAndWorkflow);

        expect(visible).toBe(expected);
      }),
      { numRuns: 100 }
    );
  });

  it("isExperienceVisible returns true iff at least one experience entry has a non-whitespace field", () => {
    const bulletArb = fc.array(maybeContentArb, { minLength: 0, maxLength: 4 });

    const experienceEntryArb = fc.record({
      id: fc.uuid(),
      company: maybeContentArb,
      jobTitle: maybeContentArb,
      startDate: maybeContentArb,
      endDate: maybeContentArb,
      location: maybeContentArb,
      bullets: bulletArb,
    });

    const experienceArb = fc.array(experienceEntryArb, {
      minLength: 0,
      maxLength: 3,
    });

    fc.assert(
      fc.property(experienceArb, (experience) => {
        const data = createDefaultCVData();
        data.experience = experience as WorkExperience[];

        const visible = isExperienceVisible(data);
        const expected = experience.some(
          (entry) =>
            hasContent(entry.company) ||
            hasContent(entry.jobTitle) ||
            hasContent(entry.startDate) ||
            hasContent(entry.endDate) ||
            hasContent(entry.location) ||
            entry.bullets.some((b) => hasContent(b))
        );

        expect(visible).toBe(expected);
      }),
      { numRuns: 100 }
    );
  });

  it("isProjectsVisible returns true iff at least one project entry has a non-whitespace field", () => {
    const bulletArb = fc.array(maybeContentArb, { minLength: 0, maxLength: 4 });

    const projectEntryArb = fc.record({
      id: fc.uuid(),
      name: maybeContentArb,
      technologies: maybeContentArb,
      bullets: bulletArb,
    });

    const projectsArb = fc.array(projectEntryArb, {
      minLength: 0,
      maxLength: 3,
    });

    fc.assert(
      fc.property(projectsArb, (projects) => {
        const data = createDefaultCVData();
        data.projects = projects as Project[];

        const visible = isProjectsVisible(data);
        const expected = projects.some(
          (entry) =>
            hasContent(entry.name) ||
            hasContent(entry.technologies) ||
            entry.bullets.some((b) => hasContent(b))
        );

        expect(visible).toBe(expected);
      }),
      { numRuns: 100 }
    );
  });

  it("isEducationVisible returns true iff at least one education entry has a non-whitespace field", () => {
    const educationEntryArb = fc.record({
      id: fc.uuid(),
      institution: maybeContentArb,
      degree: maybeContentArb,
      fieldOfStudy: maybeContentArb,
      graduationDate: maybeContentArb,
    });

    const educationArb = fc.array(educationEntryArb, {
      minLength: 0,
      maxLength: 3,
    });

    fc.assert(
      fc.property(educationArb, (education) => {
        const data = createDefaultCVData();
        data.education = education as Education[];

        const visible = isEducationVisible(data);
        const expected = education.some(
          (entry) =>
            hasContent(entry.institution) ||
            hasContent(entry.degree) ||
            hasContent(entry.fieldOfStudy) ||
            hasContent(entry.graduationDate)
        );

        expect(visible).toBe(expected);
      }),
      { numRuns: 100 }
    );
  });

  it("isCertificationsVisible returns true iff certifications has non-whitespace content", () => {
    fc.assert(
      fc.property(maybeContentArb, (certifications) => {
        const data = createDefaultCVData();
        data.certifications = certifications;

        const visible = isCertificationsVisible(data);
        const expected = hasContent(certifications);

        expect(visible).toBe(expected);
      }),
      { numRuns: 100 }
    );
  });
});

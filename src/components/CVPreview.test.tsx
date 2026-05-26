import { describe, it, expect } from "vitest";
import { createDefaultCVData } from "@/lib/defaults";
import {
  isHeaderVisible,
  isSummaryVisible,
  isSkillsVisible,
  isExperienceVisible,
  isProjectsVisible,
  isEducationVisible,
  isCertificationsVisible,
  isAllEmpty,
} from "./CVPreview";

describe("CVPreview section visibility logic", () => {
  describe("isHeaderVisible", () => {
    it("returns false when fullName is empty", () => {
      const data = createDefaultCVData();
      expect(isHeaderVisible(data)).toBe(false);
    });

    it("returns false when fullName is only whitespace", () => {
      const data = createDefaultCVData();
      data.header.fullName = "   ";
      expect(isHeaderVisible(data)).toBe(false);
    });

    it("returns true when fullName has non-whitespace content", () => {
      const data = createDefaultCVData();
      data.header.fullName = "John Doe";
      expect(isHeaderVisible(data)).toBe(true);
    });
  });

  describe("isSummaryVisible", () => {
    it("returns false when summary is empty", () => {
      const data = createDefaultCVData();
      expect(isSummaryVisible(data)).toBe(false);
    });

    it("returns false when summary is only whitespace", () => {
      const data = createDefaultCVData();
      data.summary = "  \t\n  ";
      expect(isSummaryVisible(data)).toBe(false);
    });

    it("returns true when summary has non-whitespace content", () => {
      const data = createDefaultCVData();
      data.summary = "Experienced developer";
      expect(isSummaryVisible(data)).toBe(true);
    });
  });

  describe("isSkillsVisible", () => {
    it("returns false when all skill categories are empty", () => {
      const data = createDefaultCVData();
      expect(isSkillsVisible(data)).toBe(false);
    });

    it("returns true when languages has content", () => {
      const data = createDefaultCVData();
      data.skills.languages = "TypeScript";
      expect(isSkillsVisible(data)).toBe(true);
    });

    it("returns true when frameworksAndLibraries has content", () => {
      const data = createDefaultCVData();
      data.skills.frameworksAndLibraries = "React";
      expect(isSkillsVisible(data)).toBe(true);
    });

    it("returns true when databaseAndBackend has content", () => {
      const data = createDefaultCVData();
      data.skills.databaseAndBackend = "PostgreSQL";
      expect(isSkillsVisible(data)).toBe(true);
    });

    it("returns false when all categories are only whitespace", () => {
      const data = createDefaultCVData();
      data.skills.languages = "   ";
      data.skills.frameworksAndLibraries = " ";
      expect(isSkillsVisible(data)).toBe(false);
    });
  });

  describe("isExperienceVisible", () => {
    it("returns false when all experience entries are empty", () => {
      const data = createDefaultCVData();
      expect(isExperienceVisible(data)).toBe(false);
    });

    it("returns true when an experience entry has a company name", () => {
      const data = createDefaultCVData();
      data.experience[0].company = "Acme Corp";
      expect(isExperienceVisible(data)).toBe(true);
    });

    it("returns true when an experience entry has a bullet with content", () => {
      const data = createDefaultCVData();
      data.experience[0].bullets = ["Built a feature"];
      expect(isExperienceVisible(data)).toBe(true);
    });

    it("returns false when bullets are only whitespace", () => {
      const data = createDefaultCVData();
      data.experience[0].bullets = ["   ", "  "];
      expect(isExperienceVisible(data)).toBe(false);
    });
  });

  describe("isProjectsVisible", () => {
    it("returns false when all project entries are empty", () => {
      const data = createDefaultCVData();
      expect(isProjectsVisible(data)).toBe(false);
    });

    it("returns true when a project has a name", () => {
      const data = createDefaultCVData();
      data.projects[0].name = "My Project";
      expect(isProjectsVisible(data)).toBe(true);
    });

    it("returns true when a project has technologies", () => {
      const data = createDefaultCVData();
      data.projects[0].technologies = "React, Node.js";
      expect(isProjectsVisible(data)).toBe(true);
    });
  });

  describe("isEducationVisible", () => {
    it("returns false when all education entries are empty", () => {
      const data = createDefaultCVData();
      expect(isEducationVisible(data)).toBe(false);
    });

    it("returns true when an education entry has an institution", () => {
      const data = createDefaultCVData();
      data.education[0].institution = "MIT";
      expect(isEducationVisible(data)).toBe(true);
    });

    it("returns true when an education entry has a degree", () => {
      const data = createDefaultCVData();
      data.education[0].degree = "BSc";
      expect(isEducationVisible(data)).toBe(true);
    });
  });

  describe("isCertificationsVisible", () => {
    it("returns false when certifications is empty", () => {
      const data = createDefaultCVData();
      expect(isCertificationsVisible(data)).toBe(false);
    });

    it("returns true when certifications has content", () => {
      const data = createDefaultCVData();
      data.certifications = "AWS Certified";
      expect(isCertificationsVisible(data)).toBe(true);
    });
  });

  describe("isAllEmpty", () => {
    it("returns true for default empty data", () => {
      const data = createDefaultCVData();
      expect(isAllEmpty(data)).toBe(true);
    });

    it("returns false when any section has content", () => {
      const data = createDefaultCVData();
      data.header.fullName = "Jane";
      expect(isAllEmpty(data)).toBe(false);
    });

    it("returns false when only certifications has content", () => {
      const data = createDefaultCVData();
      data.certifications = "PMP";
      expect(isAllEmpty(data)).toBe(false);
    });
  });
});

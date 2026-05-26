import { describe, it, expect, beforeEach } from "vitest";
import fc from "fast-check";
import { loadSavedData } from "@/hooks/useAutoSave";
import type {
  CVData,
  HeaderData,
  SkillsData,
  WorkExperience,
  Project,
  Education,
} from "@/types/cv";

const STORAGE_KEY = "cv-maker-data";

/**
 * Arbitrary for generating random HeaderData.
 */
const headerArb: fc.Arbitrary<HeaderData> = fc.record({
  fullName: fc.string({ minLength: 0, maxLength: 50 }),
  location: fc.string({ minLength: 0, maxLength: 50 }),
  phone: fc.string({ minLength: 0, maxLength: 20 }),
  email: fc.string({ minLength: 0, maxLength: 50 }),
  githubUrl: fc.string({ minLength: 0, maxLength: 50 }),
  portfolioUrl: fc.string({ minLength: 0, maxLength: 50 }),
});

/**
 * Arbitrary for generating random SkillsData.
 */
const skillsArb: fc.Arbitrary<SkillsData> = fc.record({
  languages: fc.string({ minLength: 0, maxLength: 50 }),
  frameworksAndLibraries: fc.string({ minLength: 0, maxLength: 50 }),
  mobileAndRealtime: fc.string({ minLength: 0, maxLength: 50 }),
  databaseAndBackend: fc.string({ minLength: 0, maxLength: 50 }),
  toolsAndWorkflow: fc.string({ minLength: 0, maxLength: 50 }),
});

/**
 * Arbitrary for generating random WorkExperience entries.
 */
const workExperienceArb: fc.Arbitrary<WorkExperience> = fc.record({
  id: fc.uuid(),
  company: fc.string({ minLength: 0, maxLength: 30 }),
  jobTitle: fc.string({ minLength: 0, maxLength: 30 }),
  startDate: fc.string({ minLength: 0, maxLength: 15 }),
  endDate: fc.string({ minLength: 0, maxLength: 15 }),
  location: fc.string({ minLength: 0, maxLength: 30 }),
  bullets: fc.array(fc.string({ minLength: 0, maxLength: 50 }), {
    minLength: 0,
    maxLength: 8,
  }),
});

/**
 * Arbitrary for generating random Project entries.
 */
const projectArb: fc.Arbitrary<Project> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 0, maxLength: 30 }),
  technologies: fc.string({ minLength: 0, maxLength: 30 }),
  bullets: fc.array(fc.string({ minLength: 0, maxLength: 50 }), {
    minLength: 0,
    maxLength: 6,
  }),
});

/**
 * Arbitrary for generating random Education entries.
 */
const educationArb: fc.Arbitrary<Education> = fc.record({
  id: fc.uuid(),
  institution: fc.string({ minLength: 0, maxLength: 30 }),
  degree: fc.string({ minLength: 0, maxLength: 30 }),
  fieldOfStudy: fc.string({ minLength: 0, maxLength: 30 }),
  graduationDate: fc.string({ minLength: 0, maxLength: 15 }),
});

/**
 * Arbitrary for generating random valid CVData.
 */
const cvDataArb: fc.Arbitrary<CVData> = fc.record({
  header: headerArb,
  summary: fc.string({ minLength: 0, maxLength: 100 }),
  skills: skillsArb,
  experience: fc.array(workExperienceArb, { minLength: 0, maxLength: 5 }),
  projects: fc.array(projectArb, { minLength: 0, maxLength: 5 }),
  education: fc.array(educationArb, { minLength: 0, maxLength: 3 }),
  certifications: fc.string({ minLength: 0, maxLength: 100 }),
});

/**
 * Feature: cv-maker-website, Property 12: LocalStorage data round-trip
 *
 * Validates: Requirements 7.1, 7.2
 *
 * For any valid CVData object, serializing it to localStorage and then
 * deserializing it on page load SHALL produce a CVData object that is
 * deeply equal to the original.
 */
describe("Property 12: LocalStorage data round-trip", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("serializing valid CVData to localStorage and deserializing via loadSavedData produces deeply equal data", () => {
    fc.assert(
      fc.property(cvDataArb, (data) => {
        // Serialize to localStorage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

        // Deserialize via loadSavedData
        const result = loadSavedData();

        // Verify deep equality
        expect(result).toEqual(data);
      }),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: cv-maker-website, Property 13: Corrupted localStorage graceful recovery
 *
 * Validates: Requirements 7.5
 *
 * For any string stored in the localStorage key that is not valid JSON or does
 * not conform to the CVData schema, the application SHALL discard the data and
 * return null (load the default empty state).
 */
describe("Property 13: Corrupted localStorage graceful recovery", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns null for strings that are not valid JSON", () => {
    // Generate strings that are not valid JSON
    const invalidJsonArb = fc
      .string({ minLength: 1, maxLength: 200 })
      .filter((s) => {
        try {
          JSON.parse(s);
          return false;
        } catch {
          return true;
        }
      });

    fc.assert(
      fc.property(invalidJsonArb, (corrupted) => {
        localStorage.setItem(STORAGE_KEY, corrupted);
        const result = loadSavedData();
        expect(result).toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("returns null for valid JSON that does not conform to CVData schema", () => {
    // Generate valid JSON values that are not valid CVData
    const nonCVDataArb = fc.oneof(
      // Primitives
      fc.string().map((s) => JSON.stringify(s)),
      fc.integer().map((n) => JSON.stringify(n)),
      fc.boolean().map((b) => JSON.stringify(b)),
      fc.constant("null"),
      // Arrays
      fc.array(fc.integer(), { maxLength: 5 }).map((a) => JSON.stringify(a)),
      // Objects missing required fields
      fc
        .record({
          foo: fc.string(),
          bar: fc.integer(),
        })
        .map((obj) => JSON.stringify(obj)),
      // Objects with wrong types for header fields
      fc
        .record({
          header: fc.record({
            fullName: fc.integer(),
          }),
          summary: fc.string(),
          skills: fc.constant({}),
          experience: fc.constant([]),
          projects: fc.constant([]),
          education: fc.constant([]),
          certifications: fc.string(),
        })
        .map((obj) => JSON.stringify(obj)),
      // Objects with header but missing skills fields
      fc
        .record({
          header: fc.record({
            fullName: fc.string(),
            location: fc.string(),
            phone: fc.string(),
            email: fc.string(),
            githubUrl: fc.string(),
            portfolioUrl: fc.string(),
          }),
          summary: fc.string(),
          skills: fc.record({ languages: fc.string() }),
          experience: fc.constant([]),
          projects: fc.constant([]),
          education: fc.constant([]),
          certifications: fc.string(),
        })
        .map((obj) => JSON.stringify(obj)),
      // Objects with experience containing invalid bullet types
      fc
        .record({
          header: fc.record({
            fullName: fc.string(),
            location: fc.string(),
            phone: fc.string(),
            email: fc.string(),
            githubUrl: fc.string(),
            portfolioUrl: fc.string(),
          }),
          summary: fc.string(),
          skills: fc.record({
            languages: fc.string(),
            frameworksAndLibraries: fc.string(),
            mobileAndRealtime: fc.string(),
            databaseAndBackend: fc.string(),
            toolsAndWorkflow: fc.string(),
          }),
          experience: fc.constant([
            { id: "x", company: "c", jobTitle: "j", startDate: "s", endDate: "e", location: "l", bullets: [123] },
          ]),
          projects: fc.constant([]),
          education: fc.constant([]),
          certifications: fc.string(),
        })
        .map((obj) => JSON.stringify(obj))
    );

    fc.assert(
      fc.property(nonCVDataArb, (jsonStr) => {
        localStorage.setItem(STORAGE_KEY, jsonStr);
        const result = loadSavedData();
        expect(result).toBeNull();
      }),
      { numRuns: 100 }
    );
  });
});

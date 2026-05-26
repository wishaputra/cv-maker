import { describe, it, expect } from "vitest";
import fc from "fast-check";
import {
  createEmptyExperience,
  createEmptyProject,
  createEmptyEducation,
} from "@/lib/defaults";
import type { WorkExperience, Project, Education } from "@/types/cv";

/**
 * Feature: cv-maker-website, Property 5: Adding items to bounded lists
 *
 * Validates: Requirements 1.4, 1.5, 1.6, 3.1, 3.3, 3.5, 3.7
 *
 * For any dynamic list (work experience, projects, education, or bullet points
 * within an entry) that is below its maximum capacity, adding an item SHALL
 * increase the list length by exactly 1 and the new item SHALL appear at the
 * end of the list.
 */
describe("Property 5: Adding items to bounded lists", () => {
  // --- Helpers that replicate the add logic from the form components ---

  function addExperience(list: WorkExperience[]): WorkExperience[] {
    return [...list, createEmptyExperience()];
  }

  function addProject(list: Project[]): Project[] {
    return [...list, createEmptyProject()];
  }

  function addEducation(list: Education[]): Education[] {
    return [...list, createEmptyEducation()];
  }

  function addBullet(bullets: string[]): string[] {
    return [...bullets, ""];
  }

  // --- Arbitraries for generating list states below max capacity ---

  /** Generate a list of 0-9 WorkExperience entries */
  const experienceListArb = fc
    .integer({ min: 0, max: 9 })
    .chain((count) =>
      fc.constant(Array.from({ length: count }, () => createEmptyExperience()))
    );

  /** Generate a list of 0-9 Project entries */
  const projectListArb = fc
    .integer({ min: 0, max: 9 })
    .chain((count) =>
      fc.constant(Array.from({ length: count }, () => createEmptyProject()))
    );

  /** Generate a list of 0-4 Education entries */
  const educationListArb = fc
    .integer({ min: 0, max: 4 })
    .chain((count) =>
      fc.constant(Array.from({ length: count }, () => createEmptyEducation()))
    );

  /** Generate a list of 0-7 bullet strings (for experience, max 8) */
  const experienceBulletsArb = fc
    .integer({ min: 0, max: 7 })
    .chain((count) =>
      fc.array(fc.string({ minLength: 0, maxLength: 50 }), {
        minLength: count,
        maxLength: count,
      })
    );

  /** Generate a list of 0-5 bullet strings (for projects, max 6) */
  const projectBulletsArb = fc
    .integer({ min: 0, max: 5 })
    .chain((count) =>
      fc.array(fc.string({ minLength: 0, maxLength: 50 }), {
        minLength: count,
        maxLength: count,
      })
    );

  it("adding a WorkExperience to a list of 0-9 entries increases length by 1 and new item is at end", () => {
    /**
     * Validates: Requirements 1.4, 3.1
     */
    fc.assert(
      fc.property(experienceListArb, (list) => {
        const originalLength = list.length;
        const result = addExperience(list);

        // Length increases by exactly 1
        expect(result.length).toBe(originalLength + 1);

        // New item appears at the end
        const newItem = result[result.length - 1];
        expect(newItem).toBeDefined();
        expect(newItem.id).toBeDefined();
        expect(newItem.company).toBe("");
        expect(newItem.jobTitle).toBe("");
        expect(newItem.bullets).toEqual([""]);

        // All original items are preserved in order
        for (let i = 0; i < originalLength; i++) {
          expect(result[i]).toBe(list[i]);
        }
      }),
      { numRuns: 100 }
    );
  });

  it("adding a Project to a list of 0-9 entries increases length by 1 and new item is at end", () => {
    /**
     * Validates: Requirements 1.5, 3.3
     */
    fc.assert(
      fc.property(projectListArb, (list) => {
        const originalLength = list.length;
        const result = addProject(list);

        // Length increases by exactly 1
        expect(result.length).toBe(originalLength + 1);

        // New item appears at the end
        const newItem = result[result.length - 1];
        expect(newItem).toBeDefined();
        expect(newItem.id).toBeDefined();
        expect(newItem.name).toBe("");
        expect(newItem.technologies).toBe("");
        expect(newItem.bullets).toEqual([""]);

        // All original items are preserved in order
        for (let i = 0; i < originalLength; i++) {
          expect(result[i]).toBe(list[i]);
        }
      }),
      { numRuns: 100 }
    );
  });

  it("adding an Education to a list of 0-4 entries increases length by 1 and new item is at end", () => {
    /**
     * Validates: Requirements 1.6, 3.5
     */
    fc.assert(
      fc.property(educationListArb, (list) => {
        const originalLength = list.length;
        const result = addEducation(list);

        // Length increases by exactly 1
        expect(result.length).toBe(originalLength + 1);

        // New item appears at the end
        const newItem = result[result.length - 1];
        expect(newItem).toBeDefined();
        expect(newItem.id).toBeDefined();
        expect(newItem.institution).toBe("");
        expect(newItem.degree).toBe("");
        expect(newItem.fieldOfStudy).toBe("");
        expect(newItem.graduationDate).toBe("");

        // All original items are preserved in order
        for (let i = 0; i < originalLength; i++) {
          expect(result[i]).toBe(list[i]);
        }
      }),
      { numRuns: 100 }
    );
  });

  it("adding a bullet point to a list of 0-7 bullets increases length by 1 and new item is at end (experience)", () => {
    /**
     * Validates: Requirements 3.7
     */
    fc.assert(
      fc.property(experienceBulletsArb, (bullets) => {
        const originalLength = bullets.length;
        const result = addBullet(bullets);

        // Length increases by exactly 1
        expect(result.length).toBe(originalLength + 1);

        // New item appears at the end and is an empty string
        expect(result[result.length - 1]).toBe("");

        // All original items are preserved in order
        for (let i = 0; i < originalLength; i++) {
          expect(result[i]).toBe(bullets[i]);
        }
      }),
      { numRuns: 100 }
    );
  });

  it("adding a bullet point to a list of 0-5 bullets increases length by 1 and new item is at end (projects)", () => {
    /**
     * Validates: Requirements 3.7
     */
    fc.assert(
      fc.property(projectBulletsArb, (bullets) => {
        const originalLength = bullets.length;
        const result = addBullet(bullets);

        // Length increases by exactly 1
        expect(result.length).toBe(originalLength + 1);

        // New item appears at the end and is an empty string
        expect(result[result.length - 1]).toBe("");

        // All original items are preserved in order
        for (let i = 0; i < originalLength; i++) {
          expect(result[i]).toBe(bullets[i]);
        }
      }),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: cv-maker-website, Property 6: Removing items from lists
 *
 * Validates: Requirements 3.2, 3.4, 3.6, 3.8
 *
 * For any dynamic list (work experience, projects, education, or bullet points)
 * containing at least one item, removing an item at a valid index SHALL decrease
 * the list length by exactly 1, the removed item SHALL no longer be present, and
 * all other items SHALL remain in their original relative order.
 */
describe("Property 6: Removing items from lists", () => {
  /**
   * Simulates the removal logic used in the form components:
   * data.filter((_, i) => i !== index)
   */
  function removeAtIndex<T>(list: T[], index: number): T[] {
    return list.filter((_, i) => i !== index);
  }

  /**
   * Generates a list of WorkExperience entries with at least one item.
   */
  const workExperienceListArb = fc
    .integer({ min: 1, max: 10 })
    .chain((length) =>
      fc.tuple(
        fc.array(fc.constant(null), { minLength: length, maxLength: length }).map(() =>
          Array.from({ length }, () => createEmptyExperience())
        ),
        fc.integer({ min: 0, max: length - 1 })
      )
    );

  /**
   * Generates a list of Project entries with at least one item.
   */
  const projectListArb = fc
    .integer({ min: 1, max: 10 })
    .chain((length) =>
      fc.tuple(
        fc.array(fc.constant(null), { minLength: length, maxLength: length }).map(() =>
          Array.from({ length }, () => createEmptyProject())
        ),
        fc.integer({ min: 0, max: length - 1 })
      )
    );

  /**
   * Generates a list of Education entries with at least one item.
   */
  const educationListArb = fc
    .integer({ min: 1, max: 5 })
    .chain((length) =>
      fc.tuple(
        fc.array(fc.constant(null), { minLength: length, maxLength: length }).map(() =>
          Array.from({ length }, () => createEmptyEducation())
        ),
        fc.integer({ min: 0, max: length - 1 })
      )
    );

  /**
   * Generates a list of bullet point strings with at least one item.
   */
  const bulletListArb = fc
    .integer({ min: 1, max: 8 })
    .chain((length) =>
      fc.tuple(
        fc.array(fc.string({ minLength: 0, maxLength: 50 }), {
          minLength: length,
          maxLength: length,
        }),
        fc.integer({ min: 0, max: length - 1 })
      )
    );

  it("removing a WorkExperience at a valid index decreases length by 1, item is gone, and relative order preserved", () => {
    fc.assert(
      fc.property(workExperienceListArb, ([list, indexToRemove]) => {
        const originalLength = list.length;
        const removedItem = list[indexToRemove];
        const result = removeAtIndex(list, indexToRemove);

        // Length decreases by exactly 1
        expect(result.length).toBe(originalLength - 1);

        // Removed item (by id) is no longer present
        expect(result.find((item) => item.id === removedItem.id)).toBeUndefined();

        // Relative order preserved: items before the removed index stay in order,
        // items after the removed index stay in order
        const expectedItems = [
          ...list.slice(0, indexToRemove),
          ...list.slice(indexToRemove + 1),
        ];
        expect(result.map((item) => item.id)).toEqual(
          expectedItems.map((item) => item.id)
        );
      }),
      { numRuns: 100 }
    );
  });

  it("removing a Project at a valid index decreases length by 1, item is gone, and relative order preserved", () => {
    fc.assert(
      fc.property(projectListArb, ([list, indexToRemove]) => {
        const originalLength = list.length;
        const removedItem = list[indexToRemove];
        const result = removeAtIndex(list, indexToRemove);

        // Length decreases by exactly 1
        expect(result.length).toBe(originalLength - 1);

        // Removed item (by id) is no longer present
        expect(result.find((item) => item.id === removedItem.id)).toBeUndefined();

        // Relative order preserved
        const expectedItems = [
          ...list.slice(0, indexToRemove),
          ...list.slice(indexToRemove + 1),
        ];
        expect(result.map((item) => item.id)).toEqual(
          expectedItems.map((item) => item.id)
        );
      }),
      { numRuns: 100 }
    );
  });

  it("removing an Education at a valid index decreases length by 1, item is gone, and relative order preserved", () => {
    fc.assert(
      fc.property(educationListArb, ([list, indexToRemove]) => {
        const originalLength = list.length;
        const removedItem = list[indexToRemove];
        const result = removeAtIndex(list, indexToRemove);

        // Length decreases by exactly 1
        expect(result.length).toBe(originalLength - 1);

        // Removed item (by id) is no longer present
        expect(result.find((item) => item.id === removedItem.id)).toBeUndefined();

        // Relative order preserved
        const expectedItems = [
          ...list.slice(0, indexToRemove),
          ...list.slice(indexToRemove + 1),
        ];
        expect(result.map((item) => item.id)).toEqual(
          expectedItems.map((item) => item.id)
        );
      }),
      { numRuns: 100 }
    );
  });

  it("removing a bullet point at a valid index decreases length by 1, item is gone, and relative order preserved", () => {
    fc.assert(
      fc.property(bulletListArb, ([list, indexToRemove]) => {
        const originalLength = list.length;
        const removedItem = list[indexToRemove];
        const result = removeAtIndex(list, indexToRemove);

        // Length decreases by exactly 1
        expect(result.length).toBe(originalLength - 1);

        // The specific item at that index is removed
        // For bullet points (strings), we verify by checking the resulting array
        // matches the expected splice result
        const expectedItems = [
          ...list.slice(0, indexToRemove),
          ...list.slice(indexToRemove + 1),
        ];
        expect(result).toEqual(expectedItems);

        // Verify the removed item is not at the same position
        // (unless there are duplicates, in which case we verify structural correctness)
        if (result.length > 0 && indexToRemove < result.length) {
          // The item that was after the removed index should now be at that index
          expect(result[indexToRemove]).toBe(list[indexToRemove + 1]);
        }
      }),
      { numRuns: 100 }
    );
  });
});

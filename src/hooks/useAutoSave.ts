import { useState, useEffect, useRef } from "react";
import type { CVData } from "@/types/cv";

const STORAGE_KEY = "cv-maker-data";
const DEFAULT_DELAY = 1000;

/**
 * Validates that a parsed object conforms to the CVData structure.
 * Performs basic type checking on required fields and nested objects.
 */
function isValidCVData(data: unknown): data is CVData {
  if (data === null || typeof data !== "object") return false;

  const obj = data as Record<string, unknown>;

  // Check header
  if (!obj.header || typeof obj.header !== "object") return false;
  const header = obj.header as Record<string, unknown>;
  if (typeof header.fullName !== "string") return false;
  if (typeof header.location !== "string") return false;
  if (typeof header.phone !== "string") return false;
  if (typeof header.email !== "string") return false;
  if (typeof header.githubUrl !== "string") return false;
  if (typeof header.portfolioUrl !== "string") return false;

  // Check summary
  if (typeof obj.summary !== "string") return false;

  // Check skills
  if (!obj.skills || typeof obj.skills !== "object") return false;
  const skills = obj.skills as Record<string, unknown>;
  if (typeof skills.languages !== "string") return false;
  if (typeof skills.frameworksAndLibraries !== "string") return false;
  if (typeof skills.mobileAndRealtime !== "string") return false;
  if (typeof skills.databaseAndBackend !== "string") return false;
  if (typeof skills.toolsAndWorkflow !== "string") return false;

  // Check experience array
  if (!Array.isArray(obj.experience)) return false;
  for (const exp of obj.experience) {
    if (!exp || typeof exp !== "object") return false;
    if (typeof exp.id !== "string") return false;
    if (typeof exp.company !== "string") return false;
    if (typeof exp.jobTitle !== "string") return false;
    if (typeof exp.startDate !== "string") return false;
    if (typeof exp.endDate !== "string") return false;
    if (typeof exp.location !== "string") return false;
    if (!Array.isArray(exp.bullets)) return false;
    for (const bullet of exp.bullets) {
      if (typeof bullet !== "string") return false;
    }
  }

  // Check projects array
  if (!Array.isArray(obj.projects)) return false;
  for (const proj of obj.projects) {
    if (!proj || typeof proj !== "object") return false;
    if (typeof proj.id !== "string") return false;
    if (typeof proj.name !== "string") return false;
    if (typeof proj.technologies !== "string") return false;
    if (!Array.isArray(proj.bullets)) return false;
    for (const bullet of proj.bullets) {
      if (typeof bullet !== "string") return false;
    }
  }

  // Check education array
  if (!Array.isArray(obj.education)) return false;
  for (const edu of obj.education) {
    if (!edu || typeof edu !== "object") return false;
    if (typeof edu.id !== "string") return false;
    if (typeof edu.institution !== "string") return false;
    if (typeof edu.degree !== "string") return false;
    if (typeof edu.fieldOfStudy !== "string") return false;
    if (typeof edu.graduationDate !== "string") return false;
  }

  // Check certifications
  if (typeof obj.certifications !== "string") return false;

  return true;
}

/**
 * Loads saved CV data from localStorage.
 * Returns the parsed data if valid, or null if missing/corrupted.
 */
export function loadSavedData(): CVData | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return null;
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;

    const parsed = JSON.parse(raw);
    if (isValidCVData(parsed)) {
      return parsed;
    }

    // Data is corrupted/invalid — discard it
    return null;
  } catch {
    // JSON parse error or localStorage access error
    return null;
  }
}

/**
 * Hook that auto-saves CVData to localStorage with a debounced delay.
 * Returns the last saved timestamp and any save error.
 */
export function useAutoSave(
  data: CVData,
  delay: number = DEFAULT_DELAY
): {
  lastSaved: Date | null;
  saveError: string | null;
} {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Skip saving on the initial render to avoid overwriting loaded data
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Clear any existing timer
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      try {
        if (typeof window === "undefined" || !window.localStorage) {
          setSaveError(
            "Auto-save is not available: localStorage is unavailable."
          );
          return;
        }

        const serialized = JSON.stringify(data);
        localStorage.setItem(STORAGE_KEY, serialized);
        setLastSaved(new Date());
        setSaveError(null);
      } catch (error: unknown) {
        if (
          error instanceof DOMException &&
          (error.name === "QuotaExceededError" ||
            error.code === 22 ||
            error.code === 1014)
        ) {
          setSaveError(
            "Auto-save failed: storage quota exceeded. Please export your CV to avoid data loss."
          );
        } else if (
          error instanceof DOMException &&
          error.name === "SecurityError"
        ) {
          setSaveError(
            "Auto-save is not available: localStorage access is blocked."
          );
        } else {
          setSaveError("Auto-save failed: unable to save data.");
        }
      }
    }, delay);

    // Cleanup timer on unmount or when data/delay changes
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, [data, delay]);

  return { lastSaved, saveError };
}

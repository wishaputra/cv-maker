import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { useAutoSave, loadSavedData } from "./useAutoSave";
import { createDefaultCVData } from "@/lib/defaults";
import type { CVData } from "@/types/cv";

const STORAGE_KEY = "cv-maker-data";

describe("loadSavedData", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns null when no data is stored", () => {
    expect(loadSavedData()).toBeNull();
  });

  it("returns parsed CVData when valid data is stored", () => {
    const data = createDefaultCVData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    const result = loadSavedData();
    expect(result).toEqual(data);
  });

  it("returns null when stored data is invalid JSON", () => {
    localStorage.setItem(STORAGE_KEY, "not valid json {{{");
    expect(loadSavedData()).toBeNull();
  });

  it("returns null when stored data does not match CVData structure", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ foo: "bar" }));
    expect(loadSavedData()).toBeNull();
  });

  it("returns null when header is missing required fields", () => {
    const data = createDefaultCVData();
    const broken = { ...data, header: { fullName: "Test" } };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(broken));
    expect(loadSavedData()).toBeNull();
  });

  it("returns null when experience has invalid bullet type", () => {
    const data = createDefaultCVData();
    data.experience[0].bullets = [123 as unknown as string];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    expect(loadSavedData()).toBeNull();
  });

  it("returns null when skills is missing a field", () => {
    const data = createDefaultCVData();
    const broken = {
      ...data,
      skills: { languages: "JS" },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(broken));
    expect(loadSavedData()).toBeNull();
  });
});

describe("useAutoSave", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("does not save on initial render", () => {
    const data = createDefaultCVData();
    renderHook(() => useAutoSave(data));

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("saves data to localStorage after debounce delay", () => {
    const data = createDefaultCVData();
    const { rerender } = renderHook(
      ({ d }: { d: CVData }) => useAutoSave(d),
      { initialProps: { d: data } }
    );

    // Trigger a change
    const updatedData = {
      ...data,
      header: { ...data.header, fullName: "John Doe" },
    };
    rerender({ d: updatedData });

    // Before delay, nothing saved
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

    // After delay, data is saved
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    const stored = localStorage.getItem(STORAGE_KEY);
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored!)).toEqual(updatedData);
  });

  it("returns lastSaved timestamp after successful save", () => {
    const data = createDefaultCVData();
    const { result, rerender } = renderHook(
      ({ d }: { d: CVData }) => useAutoSave(d),
      { initialProps: { d: data } }
    );

    expect(result.current.lastSaved).toBeNull();

    const updatedData = {
      ...data,
      header: { ...data.header, fullName: "Jane" },
    };
    rerender({ d: updatedData });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.lastSaved).toBeInstanceOf(Date);
  });

  it("debounces multiple rapid changes", () => {
    const data = createDefaultCVData();
    const { rerender } = renderHook(
      ({ d }: { d: CVData }) => useAutoSave(d),
      { initialProps: { d: data } }
    );

    // Rapid changes
    rerender({ d: { ...data, summary: "A" } });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    rerender({ d: { ...data, summary: "AB" } });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    rerender({ d: { ...data, summary: "ABC" } });

    // Only the last value should be saved after the full delay
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    expect(stored.summary).toBe("ABC");
  });

  it("sets saveError on QuotaExceededError", () => {
    const data = createDefaultCVData();
    const { result, rerender } = renderHook(
      ({ d }: { d: CVData }) => useAutoSave(d),
      { initialProps: { d: data } }
    );

    // Mock localStorage.setItem to throw QuotaExceededError
    const quotaError = new DOMException(
      "Quota exceeded",
      "QuotaExceededError"
    );
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw quotaError;
    });

    rerender({ d: { ...data, summary: "test" } });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.saveError).toContain("quota exceeded");
    expect(result.current.lastSaved).toBeNull();

    vi.restoreAllMocks();
  });

  it("sets saveError on SecurityError", () => {
    const data = createDefaultCVData();
    const { result, rerender } = renderHook(
      ({ d }: { d: CVData }) => useAutoSave(d),
      { initialProps: { d: data } }
    );

    const securityError = new DOMException(
      "Access denied",
      "SecurityError"
    );
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw securityError;
    });

    rerender({ d: { ...data, summary: "test" } });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.saveError).toContain("blocked");

    vi.restoreAllMocks();
  });

  it("clears saveError on successful save after previous error", () => {
    const data = createDefaultCVData();
    const { result, rerender } = renderHook(
      ({ d }: { d: CVData }) => useAutoSave(d),
      { initialProps: { d: data } }
    );

    // First: cause an error
    const quotaError = new DOMException(
      "Quota exceeded",
      "QuotaExceededError"
    );
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(
      () => {
        throw quotaError;
      }
    );

    rerender({ d: { ...data, summary: "fail" } });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.saveError).not.toBeNull();

    // Then: restore and save successfully
    spy.mockRestore();
    rerender({ d: { ...data, summary: "success" } });
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.saveError).toBeNull();
    expect(result.current.lastSaved).toBeInstanceOf(Date);
  });

  it("uses custom delay when provided", () => {
    const data = createDefaultCVData();
    const { rerender } = renderHook(
      ({ d, delay }: { d: CVData; delay: number }) => useAutoSave(d, delay),
      { initialProps: { d: data, delay: 2000 } }
    );

    rerender({ d: { ...data, summary: "test" }, delay: 2000 });

    // Not saved after 1 second
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

    // Saved after 2 seconds
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
  });
});

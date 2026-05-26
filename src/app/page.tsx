"use client";

import { useState, useEffect } from "react";
import CVForm from "@/components/CVForm";
import { CVPreview } from "@/components/CVPreview";
import ThemeToggle from "@/components/ThemeToggle";
import { useAutoSave, loadSavedData } from "@/hooks/useAutoSave";
import { useExport } from "@/hooks/useExport";
import { validate } from "@/lib/validation";
import { createDefaultCVData } from "@/lib/defaults";
import type { CVData, ValidationErrors } from "@/types/cv";

const STORAGE_KEY = "cv-maker-data";

export default function Home() {
  const [data, setData] = useState<CVData>(createDefaultCVData);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [mounted, setMounted] = useState(false);

  // Load saved data from localStorage on mount
  useEffect(() => {
    const saved = loadSavedData();
    if (saved) {
      setData(saved);
    }
    setMounted(true);
  }, []);

  // Auto-save hook
  const { saveError } = useAutoSave(data);

  // Export hook
  const { exporting, error: exportError, exportPDF } = useExport();

  // Validate on data change for inline errors
  useEffect(() => {
    const validationErrors = validate(data);
    setErrors(validationErrors);
  }, [data]);

  function handleChange(newData: CVData) {
    setData(newData);
  }

  function handleExport() {
    exportPDF(data);
  }

  function handleClear() {
    const defaultData = createDefaultCVData();
    setData(defaultData);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore localStorage errors on clear
    }
  }

  // Show a minimal loading state until client-side hydration is complete
  if (!mounted) {
    return (
      <main className="min-h-screen overflow-x-hidden dark:bg-gray-950">
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-500 dark:text-gray-400">Loading...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden dark:bg-gray-950">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-4 py-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
              CV Maker
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Fill in your details and export a professional PDF resume.
            </p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Save error warning banner */}
      {saveError && (
        <div
          role="alert"
          className="bg-yellow-50 dark:bg-yellow-900/30 border-b border-yellow-200 dark:border-yellow-700 px-4 py-3 sm:px-6 lg:px-8"
        >
          <div className="max-w-7xl mx-auto flex items-center gap-2">
            <svg
              className="h-5 w-5 text-yellow-600 dark:text-yellow-400 shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.345 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z"
                clipRule="evenodd"
              />
            </svg>
            <p className="text-sm text-yellow-800 dark:text-yellow-200">{saveError}</p>
          </div>
        </div>
      )}

      {/* Export error banner */}
      {exportError && (
        <div
          role="alert"
          className="bg-red-50 dark:bg-red-900/30 border-b border-red-200 dark:border-red-700 px-4 py-3 sm:px-6 lg:px-8"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <svg
                className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="text-sm text-red-800 dark:text-red-200">{exportError}</p>
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="min-w-[44px] min-h-[44px] px-3 py-1 text-sm font-medium text-red-700 dark:text-red-200 bg-red-100 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-800/50 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Loading overlay for export */}
      {exporting && (
        <div className="fixed inset-0 bg-black/30 dark:bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-xl flex items-center gap-3">
            <svg
              className="animate-spin h-5 w-5 text-blue-600 dark:text-blue-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <p className="text-gray-700 dark:text-gray-200 font-medium">Generating PDF...</p>
          </div>
        </div>
      )}

      {/* Main content: responsive layout */}
      <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:flex lg:flex-row lg:gap-8">
        {/* Left column: Form */}
        <div className="w-full lg:w-1/2 lg:overflow-y-auto lg:max-h-[calc(100vh-140px)]">
          <CVForm
            data={data}
            errors={errors}
            onChange={handleChange}
            onExport={handleExport}
            onClear={handleClear}
          />
        </div>

        {/* Right column: Preview */}
        <div className="w-full lg:w-1/2 mt-8 lg:mt-0 lg:sticky lg:top-6 lg:self-start lg:max-h-[calc(100vh-140px)]">
          <CVPreview data={data} />
        </div>
      </div>
    </main>
  );
}

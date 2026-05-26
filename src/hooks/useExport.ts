"use client";

import { useState, useCallback } from "react";
import { CVData } from "@/types/cv";
import { validate } from "@/lib/validation";
import React from "react";

const TIMEOUT_MS = 30000;

/**
 * Generates a PDF filename from the user's full name.
 * Replaces all spaces with underscores and appends "_CV.pdf".
 */
export function generateFilename(fullName: string): string {
  return fullName.replace(/ /g, "_") + "_CV.pdf";
}

/**
 * Hook for exporting CV data as a PDF download.
 * Handles loading state, timeout (>30s), errors, and validation blocking.
 */
export function useExport(): {
  exporting: boolean;
  error: string | null;
  exportPDF: (data: CVData) => Promise<void>;
} {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportPDF = useCallback(async (data: CVData) => {
    // Block export if validation errors exist
    const errors = validate(data);
    if (Object.keys(errors).length > 0) {
      setError("Cannot export: please fix validation errors before exporting.");
      return;
    }

    setExporting(true);
    setError(null);

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    try {
      // Create a timeout promise that rejects after 30s
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error("PDF generation timed out. Please try again."));
        }, TIMEOUT_MS);
      });

      // Dynamically import @react-pdf/renderer and build the document
      const generateBlob = async (): Promise<Blob> => {
        const { pdf } = await import("@react-pdf/renderer");
        const { CVDocument } = await import("@/components/pdf/CVDocument");
        const { CVPage } = await import("@/components/pdf/CVPage");
        const { HeaderBlock } = await import("@/components/pdf/HeaderBlock");
        const { SummaryBlock } = await import("@/components/pdf/SummaryBlock");
        const { SkillsBlock } = await import("@/components/pdf/SkillsBlock");
        const { ExperienceBlock } = await import(
          "@/components/pdf/ExperienceBlock"
        );
        const { ProjectsBlock } = await import(
          "@/components/pdf/ProjectsBlock"
        );
        const { EducationBlock } = await import(
          "@/components/pdf/EducationBlock"
        );
        const { CertificationsBlock } = await import(
          "@/components/pdf/CertificationsBlock"
        );

        // Build the PDF document using the same template components as the preview
        const document = React.createElement(
          CVDocument,
          null,
          React.createElement(
            CVPage,
            null,
            data.header.fullName.trim() &&
              React.createElement(HeaderBlock, { data: data.header }),
            data.summary.trim() &&
              React.createElement(SummaryBlock, { summary: data.summary }),
            (data.skills.languages.trim() ||
              data.skills.frameworksAndLibraries.trim() ||
              data.skills.mobileAndRealtime.trim() ||
              data.skills.databaseAndBackend.trim() ||
              data.skills.toolsAndWorkflow.trim()) &&
              React.createElement(SkillsBlock, { data: data.skills }),
            data.experience.some(
              (e) =>
                e.company.trim() ||
                e.jobTitle.trim() ||
                e.startDate.trim() ||
                e.endDate.trim() ||
                e.location.trim() ||
                e.bullets.some((b) => b.trim())
            ) &&
              React.createElement(ExperienceBlock, { data: data.experience }),
            data.projects.some(
              (p) =>
                p.name.trim() ||
                p.technologies.trim() ||
                p.bullets.some((b) => b.trim())
            ) && React.createElement(ProjectsBlock, { data: data.projects }),
            data.education.some(
              (e) =>
                e.institution.trim() ||
                e.degree.trim() ||
                e.fieldOfStudy.trim() ||
                e.graduationDate.trim()
            ) &&
              React.createElement(EducationBlock, { data: data.education }),
            data.certifications.trim() &&
              React.createElement(CertificationsBlock, {
                certifications: data.certifications,
              })
          )
        );

        // The pdf() function expects a Document element; our createElement produces the correct structure
        const blob = await pdf(document as unknown as React.ReactElement<import("@react-pdf/renderer").DocumentProps>).toBlob();
        return blob;
      };

      // Race between PDF generation and timeout
      const blob = await Promise.race([generateBlob(), timeoutPromise]);

      // Clear the timeout since generation succeeded
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      // Trigger download via temporary anchor element
      const url = URL.createObjectURL(blob);
      const filename = generateFilename(data.header.fullName);

      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.style.display = "none";
      document.body.appendChild(anchor);
      anchor.click();

      // Clean up
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch (err) {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      const message =
        err instanceof Error
          ? err.message
          : "PDF generation failed. Please try again.";
      setError(message);
    } finally {
      setExporting(false);
    }
  }, []);

  return { exporting, error, exportPDF };
}

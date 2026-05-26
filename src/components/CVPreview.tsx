"use client";

import { useEffect, useState } from "react";
import { CVData } from "@/types/cv";
import { CVDocument } from "./pdf/CVDocument";
import { CVPage } from "./pdf/CVPage";
import { HeaderBlock } from "./pdf/HeaderBlock";
import { SummaryBlock } from "./pdf/SummaryBlock";
import { SkillsBlock } from "./pdf/SkillsBlock";
import { ExperienceBlock } from "./pdf/ExperienceBlock";
import { ProjectsBlock } from "./pdf/ProjectsBlock";
import { EducationBlock } from "./pdf/EducationBlock";
import { CertificationsBlock } from "./pdf/CertificationsBlock";

export interface CVPreviewProps {
  data: CVData;
}

export function isHeaderVisible(data: CVData): boolean {
  return data.header.fullName.trim().length > 0;
}

export function isSummaryVisible(data: CVData): boolean {
  return data.summary.trim().length > 0;
}

export function isSkillsVisible(data: CVData): boolean {
  const { skills } = data;
  return (
    skills.languages.trim().length > 0 ||
    skills.frameworksAndLibraries.trim().length > 0 ||
    skills.mobileAndRealtime.trim().length > 0 ||
    skills.databaseAndBackend.trim().length > 0 ||
    skills.toolsAndWorkflow.trim().length > 0
  );
}

export function isExperienceVisible(data: CVData): boolean {
  return data.experience.some(
    (entry) =>
      entry.company.trim().length > 0 ||
      entry.jobTitle.trim().length > 0 ||
      entry.startDate.trim().length > 0 ||
      entry.endDate.trim().length > 0 ||
      entry.location.trim().length > 0 ||
      entry.bullets.some((b) => b.trim().length > 0)
  );
}

export function isProjectsVisible(data: CVData): boolean {
  return data.projects.some(
    (entry) =>
      entry.name.trim().length > 0 ||
      entry.technologies.trim().length > 0 ||
      entry.bullets.some((b) => b.trim().length > 0)
  );
}

export function isEducationVisible(data: CVData): boolean {
  return data.education.some(
    (entry) =>
      entry.institution.trim().length > 0 ||
      entry.degree.trim().length > 0 ||
      entry.fieldOfStudy.trim().length > 0 ||
      entry.graduationDate.trim().length > 0
  );
}

export function isCertificationsVisible(data: CVData): boolean {
  return data.certifications.trim().length > 0;
}

export function isAllEmpty(data: CVData): boolean {
  return (
    !isHeaderVisible(data) &&
    !isSummaryVisible(data) &&
    !isSkillsVisible(data) &&
    !isExperienceVisible(data) &&
    !isProjectsVisible(data) &&
    !isEducationVisible(data) &&
    !isCertificationsVisible(data)
  );
}

export function CVPreview({ data }: CVPreviewProps) {
  const [PDFViewer, setPDFViewer] = useState<React.ComponentType<{
    width?: string | number;
    height?: string | number;
    style?: React.CSSProperties;
    children: React.ReactNode;
  }> | null>(null);

  useEffect(() => {
    import("@react-pdf/renderer").then((mod) => {
      setPDFViewer(() => mod.PDFViewer as unknown as React.ComponentType<{
        width?: string | number;
        height?: string | number;
        style?: React.CSSProperties;
        children: React.ReactNode;
      }>);
    });
  }, []);

  if (isAllEmpty(data)) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px] bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <div className="text-center p-8">
          <p className="text-gray-500 text-lg font-medium">
            Your CV preview will appear here
          </p>
          <p className="text-gray-400 text-sm mt-2">
            Start entering your information in the form to see a live preview
          </p>
        </div>
      </div>
    );
  }

  if (!PDFViewer) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px] bg-gray-50 rounded-lg">
        <p className="text-gray-500">Loading preview...</p>
      </div>
    );
  }

  return (
    <PDFViewer width="100%" height="100%" style={{ minHeight: "600px" }}>
      <CVDocument>
        <CVPage>
          {isHeaderVisible(data) && <HeaderBlock data={data.header} />}
          {isSummaryVisible(data) && <SummaryBlock summary={data.summary} />}
          {isSkillsVisible(data) && <SkillsBlock data={data.skills} />}
          {isExperienceVisible(data) && (
            <ExperienceBlock data={data.experience} />
          )}
          {isProjectsVisible(data) && <ProjectsBlock data={data.projects} />}
          {isEducationVisible(data) && <EducationBlock data={data.education} />}
          {isCertificationsVisible(data) && (
            <CertificationsBlock certifications={data.certifications} />
          )}
        </CVPage>
      </CVDocument>
    </PDFViewer>
  );
}

"use client";

import type { CVData, ValidationErrors } from "@/types/cv";
import HeaderSection from "./form/HeaderSection";
import SummarySection from "./form/SummarySection";
import SkillsSection from "./form/SkillsSection";
import ExperienceSection from "./form/ExperienceSection";
import ProjectsSection from "./form/ProjectsSection";
import EducationSection from "./form/EducationSection";
import CertificationsSection from "./form/CertificationsSection";

interface CVFormProps {
  data: CVData;
  errors: ValidationErrors;
  onChange: (data: CVData) => void;
  onExport: () => void;
  onClear: () => void;
}

export default function CVForm({
  data,
  errors,
  onChange,
  onExport,
  onClear,
}: CVFormProps) {
  function handleClear() {
    const confirmed = window.confirm(
      "Are you sure you want to clear all data? This action cannot be undone."
    );
    if (confirmed) {
      onClear();
    }
  }

  return (
    <div className="space-y-8">
      <HeaderSection
        data={data.header}
        errors={errors}
        onChange={(header) => onChange({ ...data, header })}
      />

      <SummarySection
        value={data.summary}
        onChange={(summary) => onChange({ ...data, summary })}
      />

      <SkillsSection
        data={data.skills}
        onChange={(skills) => onChange({ ...data, skills })}
      />

      <ExperienceSection
        data={data.experience}
        onChange={(experience) => onChange({ ...data, experience })}
      />

      <ProjectsSection
        data={data.projects}
        onChange={(projects) => onChange({ ...data, projects })}
      />

      <EducationSection
        data={data.education}
        onChange={(education) => onChange({ ...data, education })}
      />

      <CertificationsSection
        value={data.certifications}
        onChange={(certifications) => onChange({ ...data, certifications })}
      />

      <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onExport}
          className="min-w-[44px] min-h-[44px] px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Export PDF
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="min-w-[44px] min-h-[44px] px-6 py-2 text-sm font-medium text-red-600 bg-white hover:bg-red-50 border border-red-300 rounded-md shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
        >
          Clear Data
        </button>
      </div>
    </div>
  );
}

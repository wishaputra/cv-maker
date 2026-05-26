"use client";

import type { SkillsData } from "@/types/cv";

interface SkillsSectionProps {
  data: SkillsData;
  onChange: (data: SkillsData) => void;
}

const skillCategories: { key: keyof SkillsData; label: string }[] = [
  { key: "languages", label: "Languages" },
  { key: "frameworksAndLibraries", label: "Frameworks & Libraries" },
  { key: "mobileAndRealtime", label: "Mobile & Real-time" },
  { key: "databaseAndBackend", label: "Database & Backend" },
  { key: "toolsAndWorkflow", label: "Tools & Workflow" },
];

export default function SkillsSection({ data, onChange }: SkillsSectionProps) {
  const handleChange = (key: keyof SkillsData, value: string) => {
    onChange({ ...data, [key]: value });
  };

  return (
    <section aria-labelledby="skills-heading">
      <h2 id="skills-heading" className="text-lg font-semibold mb-4 dark:text-gray-100">
        Technical Skills
      </h2>
      <div className="space-y-4">
        {skillCategories.map(({ key, label }) => (
          <div key={key}>
            <label
              htmlFor={`skills-${key}`}
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {label}
            </label>
            <input
              id={`skills-${key}`}
              type="text"
              value={data[key]}
              onChange={(e) => handleChange(key, e.target.value)}
              maxLength={500}
              placeholder={`Enter ${label.toLowerCase()} separated by commas`}
              className="w-full rounded-md border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

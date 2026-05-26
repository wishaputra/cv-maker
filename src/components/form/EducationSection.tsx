"use client";

import type { Education } from "@/types/cv";
import { createEmptyEducation } from "@/lib/defaults";

interface EducationSectionProps {
  data: Education[];
  onChange: (data: Education[]) => void;
}

const MAX_ENTRIES = 5;

export default function EducationSection({
  data,
  onChange,
}: EducationSectionProps) {
  function handleFieldChange(
    index: number,
    key: keyof Omit<Education, "id">,
    value: string
  ) {
    const updated = data.map((entry, i) =>
      i === index ? { ...entry, [key]: value } : entry
    );
    onChange(updated);
  }

  function handleAdd() {
    if (data.length >= MAX_ENTRIES) return;
    onChange([...data, createEmptyEducation()]);
  }

  function handleRemove(index: number) {
    onChange(data.filter((_, i) => i !== index));
  }

  return (
    <section aria-labelledby="education-section-title">
      <h2
        id="education-section-title"
        className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4"
      >
        Education
      </h2>

      <div className="space-y-6">
        {data.map((entry, index) => (
          <div
            key={entry.id}
            className="border border-gray-200 dark:border-gray-700 rounded-md p-4 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Education Entry {index + 1}
              </h3>
              <button
                type="button"
                onClick={() => handleRemove(index)}
                aria-label={`Remove education entry ${index + 1}`}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-red-600 hover:text-red-800 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 rounded-md transition-colors"
              >
                Remove
              </button>
            </div>

            <div>
              <label
                htmlFor={`education-${index}-institution`}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Institution
              </label>
              <input
                id={`education-${index}-institution`}
                name={`education-${index}-institution`}
                type="text"
                value={entry.institution}
                onChange={(e) =>
                  handleFieldChange(index, "institution", e.target.value)
                }
                placeholder="University of Example"
                className="block w-full min-h-[44px] px-3 py-2 rounded-md border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor={`education-${index}-degree`}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Degree
              </label>
              <input
                id={`education-${index}-degree`}
                name={`education-${index}-degree`}
                type="text"
                value={entry.degree}
                onChange={(e) =>
                  handleFieldChange(index, "degree", e.target.value)
                }
                placeholder="Bachelor of Science"
                className="block w-full min-h-[44px] px-3 py-2 rounded-md border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor={`education-${index}-fieldOfStudy`}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Field of Study
              </label>
              <input
                id={`education-${index}-fieldOfStudy`}
                name={`education-${index}-fieldOfStudy`}
                type="text"
                value={entry.fieldOfStudy}
                onChange={(e) =>
                  handleFieldChange(index, "fieldOfStudy", e.target.value)
                }
                placeholder="Computer Science"
                className="block w-full min-h-[44px] px-3 py-2 rounded-md border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor={`education-${index}-graduationDate`}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Graduation Date
              </label>
              <input
                id={`education-${index}-graduationDate`}
                name={`education-${index}-graduationDate`}
                type="text"
                value={entry.graduationDate}
                onChange={(e) =>
                  handleFieldChange(index, "graduationDate", e.target.value)
                }
                placeholder="May 2024"
                className="block w-full min-h-[44px] px-3 py-2 rounded-md border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleAdd}
        disabled={data.length >= MAX_ENTRIES}
        aria-label="Add education entry"
        className="mt-4 min-w-[44px] min-h-[44px] px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 dark:text-blue-400 dark:hover:text-blue-300 dark:bg-transparent dark:hover:bg-gray-800 rounded-md border border-blue-200 dark:border-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-50"
      >
        + Add Education
      </button>
    </section>
  );
}

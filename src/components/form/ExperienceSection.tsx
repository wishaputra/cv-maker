"use client";

import React from "react";
import type { WorkExperience } from "@/types/cv";
import { createEmptyExperience } from "@/lib/defaults";

interface ExperienceSectionProps {
  data: WorkExperience[];
  onChange: (data: WorkExperience[]) => void;
}

const MAX_ENTRIES = 10;
const MAX_BULLETS = 8;
const MAX_BULLET_CHARS = 300;

export default function ExperienceSection({
  data,
  onChange,
}: ExperienceSectionProps) {
  const addEntry = () => {
    if (data.length >= MAX_ENTRIES) return;
    onChange([...data, createEmptyExperience()]);
  };

  const removeEntry = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  const updateEntry = (index: number, field: keyof WorkExperience, value: string) => {
    const updated = data.map((entry, i) =>
      i === index ? { ...entry, [field]: value } : entry
    );
    onChange(updated);
  };

  const addBullet = (entryIndex: number) => {
    if (data[entryIndex].bullets.length >= MAX_BULLETS) return;
    const updated = data.map((entry, i) =>
      i === entryIndex
        ? { ...entry, bullets: [...entry.bullets, ""] }
        : entry
    );
    onChange(updated);
  };

  const removeBullet = (entryIndex: number, bulletIndex: number) => {
    const updated = data.map((entry, i) =>
      i === entryIndex
        ? { ...entry, bullets: entry.bullets.filter((_, bi) => bi !== bulletIndex) }
        : entry
    );
    onChange(updated);
  };

  const updateBullet = (entryIndex: number, bulletIndex: number, value: string) => {
    const updated = data.map((entry, i) =>
      i === entryIndex
        ? {
            ...entry,
            bullets: entry.bullets.map((b, bi) =>
              bi === bulletIndex ? value : b
            ),
          }
        : entry
    );
    onChange(updated);
  };

  return (
    <section aria-labelledby="experience-heading">
      <h2 id="experience-heading" className="text-lg font-semibold mb-4 dark:text-gray-100">
        Work Experience
      </h2>

      {data.map((entry, entryIndex) => (
        <div
          key={entry.id}
          className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-4"
        >
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Experience {entryIndex + 1}
            </h3>
            <button
              type="button"
              onClick={() => removeEntry(entryIndex)}
              aria-label={`Remove experience ${entryIndex + 1}`}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-red-600 hover:text-red-800 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-transparent rounded-md transition-colors"
            >
              Remove
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={`experience-company-${entryIndex}`}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Company
              </label>
              <input
                id={`experience-company-${entryIndex}`}
                type="text"
                value={entry.company}
                onChange={(e) => updateEntry(entryIndex, "company", e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor={`experience-jobTitle-${entryIndex}`}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Job Title
              </label>
              <input
                id={`experience-jobTitle-${entryIndex}`}
                type="text"
                value={entry.jobTitle}
                onChange={(e) => updateEntry(entryIndex, "jobTitle", e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor={`experience-startDate-${entryIndex}`}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Start Date
              </label>
              <input
                id={`experience-startDate-${entryIndex}`}
                type="text"
                value={entry.startDate}
                onChange={(e) => updateEntry(entryIndex, "startDate", e.target.value)}
                placeholder="e.g. Jan 2020"
                className="w-full min-h-[44px] px-3 py-2 border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor={`experience-endDate-${entryIndex}`}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                End Date
              </label>
              <input
                id={`experience-endDate-${entryIndex}`}
                type="text"
                value={entry.endDate}
                onChange={(e) => updateEntry(entryIndex, "endDate", e.target.value)}
                placeholder="e.g. Present"
                className="w-full min-h-[44px] px-3 py-2 border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor={`experience-location-${entryIndex}`}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Location
              </label>
              <input
                id={`experience-location-${entryIndex}`}
                type="text"
                value={entry.location}
                onChange={(e) => updateEntry(entryIndex, "location", e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Bullet Points */}
          <div className="mt-4">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Bullet Points
            </h4>
            {entry.bullets.map((bullet, bulletIndex) => (
              <div key={bulletIndex} className="flex items-start gap-2 mb-2">
                <input
                  id={`experience-bullet-${entryIndex}-${bulletIndex}`}
                  type="text"
                  value={bullet}
                  onChange={(e) =>
                    updateBullet(entryIndex, bulletIndex, e.target.value)
                  }
                  maxLength={MAX_BULLET_CHARS}
                  aria-label={`Experience ${entryIndex + 1}, bullet point ${bulletIndex + 1}`}
                  className="flex-1 min-h-[44px] px-3 py-2 border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => removeBullet(entryIndex, bulletIndex)}
                  aria-label={`Remove bullet point ${bulletIndex + 1} from experience ${entryIndex + 1}`}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-red-600 hover:text-red-800 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-transparent rounded-md transition-colors"
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addBullet(entryIndex)}
              disabled={entry.bullets.length >= MAX_BULLETS}
              aria-label={`Add bullet point to experience ${entryIndex + 1}`}
              className="min-w-[44px] min-h-[44px] px-3 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-transparent rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              + Add Bullet Point
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addEntry}
        disabled={data.length >= MAX_ENTRIES}
        aria-label="Add work experience entry"
        className="min-w-[44px] min-h-[44px] w-full px-4 py-2 text-sm font-medium text-blue-600 border border-blue-300 dark:text-blue-400 dark:hover:text-blue-300 dark:border-gray-600 rounded-md hover:bg-blue-50 dark:hover:bg-transparent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        + Add Work Experience
      </button>
    </section>
  );
}

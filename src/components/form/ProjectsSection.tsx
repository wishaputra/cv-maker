"use client";

import React from "react";
import type { Project } from "@/types/cv";
import { createEmptyProject } from "@/lib/defaults";

interface ProjectsSectionProps {
  data: Project[];
  onChange: (data: Project[]) => void;
}

const MAX_PROJECTS = 10;
const MAX_BULLETS = 6;
const MAX_BULLET_CHARS = 300;

export default function ProjectsSection({ data, onChange }: ProjectsSectionProps) {
  const addProject = () => {
    if (data.length >= MAX_PROJECTS) return;
    onChange([...data, createEmptyProject()]);
  };

  const removeProject = (index: number) => {
    onChange(data.filter((_, i) => i !== index));
  };

  const updateProject = (index: number, field: keyof Omit<Project, "id" | "bullets">, value: string) => {
    const updated = data.map((project, i) =>
      i === index ? { ...project, [field]: value } : project
    );
    onChange(updated);
  };

  const addBullet = (projectIndex: number) => {
    if (data[projectIndex].bullets.length >= MAX_BULLETS) return;
    const updated = data.map((project, i) =>
      i === projectIndex
        ? { ...project, bullets: [...project.bullets, ""] }
        : project
    );
    onChange(updated);
  };

  const removeBullet = (projectIndex: number, bulletIndex: number) => {
    const updated = data.map((project, i) =>
      i === projectIndex
        ? { ...project, bullets: project.bullets.filter((_, bi) => bi !== bulletIndex) }
        : project
    );
    onChange(updated);
  };

  const updateBullet = (projectIndex: number, bulletIndex: number, value: string) => {
    const updated = data.map((project, i) =>
      i === projectIndex
        ? {
            ...project,
            bullets: project.bullets.map((b, bi) => (bi === bulletIndex ? value : b)),
          }
        : project
    );
    onChange(updated);
  };

  return (
    <section aria-labelledby="projects-heading" className="space-y-6">
      <h2 id="projects-heading" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        Projects
      </h2>

      {data.map((project, projectIndex) => (
        <div
          key={project.id}
          className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Project {projectIndex + 1}
            </h3>
            <button
              type="button"
              onClick={() => removeProject(projectIndex)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-red-600 hover:text-red-800 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 rounded-md transition-colors"
              aria-label={`Remove project ${projectIndex + 1}`}
            >
              Remove
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`project-name-${project.id}`}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Project Name
              </label>
              <input
                id={`project-name-${project.id}`}
                type="text"
                value={project.name}
                onChange={(e) => updateProject(projectIndex, "name", e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
              />
            </div>

            <div>
              <label
                htmlFor={`project-technologies-${project.id}`}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Technologies
              </label>
              <input
                id={`project-technologies-${project.id}`}
                type="text"
                value={project.technologies}
                onChange={(e) => updateProject(projectIndex, "technologies", e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
              />
            </div>
          </div>

          {/* Bullet Points */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Bullet Points
            </span>
            {project.bullets.map((bullet, bulletIndex) => (
              <div key={bulletIndex} className="flex items-start gap-2">
                <input
                  id={`project-bullet-${project.id}-${bulletIndex}`}
                  type="text"
                  value={bullet}
                  maxLength={MAX_BULLET_CHARS}
                  onChange={(e) => updateBullet(projectIndex, bulletIndex, e.target.value)}
                  aria-label={`Project ${projectIndex + 1} bullet point ${bulletIndex + 1}`}
                  className="flex-1 min-h-[44px] px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
                />
                <button
                  type="button"
                  onClick={() => removeBullet(projectIndex, bulletIndex)}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-red-600 hover:text-red-800 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 rounded-md transition-colors"
                  aria-label={`Remove bullet point ${bulletIndex + 1} from project ${projectIndex + 1}`}
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addBullet(projectIndex)}
              disabled={project.bullets.length >= MAX_BULLETS}
              className="min-w-[44px] min-h-[44px] px-3 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-900/20 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={`Add bullet point to project ${projectIndex + 1}`}
            >
              + Add Bullet Point
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addProject}
        disabled={data.length >= MAX_PROJECTS}
        className="min-w-[44px] min-h-[44px] w-full px-4 py-2 text-sm font-medium text-blue-600 border border-blue-300 rounded-md hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:border-blue-700 dark:hover:bg-blue-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Add project entry"
      >
        + Add Project
      </button>
    </section>
  );
}

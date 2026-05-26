"use client";

import React from "react";

interface SummarySectionProps {
  value: string;
  onChange: (value: string) => void;
}

const MAX_CHARACTERS = 2000;

export default function SummarySection({ value, onChange }: SummarySectionProps) {
  const characterCount = value.length;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (newValue.length <= MAX_CHARACTERS) {
      onChange(newValue);
    }
  };

  return (
    <section aria-labelledby="summary-heading">
      <h2
        id="summary-heading"
        className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4"
      >
        Professional Summary
      </h2>

      <div className="space-y-1">
        <label
          htmlFor="summary"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Summary
        </label>
        <textarea
          id="summary"
          name="summary"
          value={value}
          onChange={handleChange}
          maxLength={MAX_CHARACTERS}
          rows={5}
          placeholder="Write a brief professional summary highlighting your experience, skills, and career objectives..."
          className="w-full min-h-[44px] rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 dark:bg-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:border-blue-400 dark:focus:ring-blue-400 resize-y"
          aria-describedby="summary-char-count"
        />
        <p
          id="summary-char-count"
          className={`text-xs text-right ${
            characterCount >= MAX_CHARACTERS
              ? "text-red-600 dark:text-red-400"
              : characterCount >= MAX_CHARACTERS * 0.9
              ? "text-yellow-600 dark:text-yellow-400"
              : "text-gray-500 dark:text-gray-400"
          }`}
        >
          {characterCount}/{MAX_CHARACTERS} characters
        </p>
      </div>
    </section>
  );
}

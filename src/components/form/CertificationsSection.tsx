"use client";

import React from "react";

interface CertificationsSectionProps {
  value: string;
  onChange: (value: string) => void;
}

const MAX_CHARS = 2000;

export default function CertificationsSection({
  value,
  onChange,
}: CertificationsSectionProps) {
  const charCount = value.length;

  return (
    <section aria-labelledby="certifications-heading">
      <h2
        id="certifications-heading"
        className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4"
      >
        Certifications & Additional Information
      </h2>

      <div>
        <label
          htmlFor="certifications"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          Certifications
        </label>
        <textarea
          id="certifications"
          name="certifications"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={MAX_CHARS}
          rows={5}
          placeholder="List your certifications, licenses, or additional information..."
          className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 dark:bg-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-y min-h-[44px]"
          aria-describedby="certifications-char-count"
        />
        <p
          id="certifications-char-count"
          className={`mt-1 text-xs text-right ${
            charCount >= MAX_CHARS ? "text-red-600 dark:text-red-400" : "text-gray-500 dark:text-gray-400"
          }`}
        >
          {charCount}/{MAX_CHARS} characters
        </p>
      </div>
    </section>
  );
}

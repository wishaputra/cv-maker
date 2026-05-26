"use client";

import type { HeaderData, ValidationErrors } from "@/types/cv";

interface HeaderSectionProps {
  data: HeaderData;
  errors: ValidationErrors;
  onChange: (data: HeaderData) => void;
}

interface FieldConfig {
  key: keyof HeaderData;
  label: string;
  type: string;
  placeholder: string;
  maxLength: number;
  required?: boolean;
  errorKey: string;
}

const FIELDS: FieldConfig[] = [
  {
    key: "fullName",
    label: "Full Name",
    type: "text",
    placeholder: "John Doe",
    maxLength: 100,
    required: true,
    errorKey: "header.fullName",
  },
  {
    key: "location",
    label: "Location",
    type: "text",
    placeholder: "New York, NY",
    maxLength: 100,
    errorKey: "header.location",
  },
  {
    key: "phone",
    label: "Phone",
    type: "tel",
    placeholder: "+1 (555) 123-4567",
    maxLength: 20,
    errorKey: "header.phone",
  },
  {
    key: "email",
    label: "Email",
    type: "email",
    placeholder: "john@example.com",
    maxLength: 254,
    errorKey: "header.email",
  },
  {
    key: "githubUrl",
    label: "GitHub URL",
    type: "url",
    placeholder: "https://github.com/username",
    maxLength: 200,
    errorKey: "header.githubUrl",
  },
  {
    key: "portfolioUrl",
    label: "Portfolio URL",
    type: "url",
    placeholder: "https://yourportfolio.com",
    maxLength: 200,
    errorKey: "header.portfolioUrl",
  },
];

export default function HeaderSection({
  data,
  errors,
  onChange,
}: HeaderSectionProps) {
  function handleChange(key: keyof HeaderData, value: string) {
    onChange({ ...data, [key]: value });
  }

  return (
    <section aria-labelledby="header-section-title">
      <h2
        id="header-section-title"
        className="text-lg font-semibold text-gray-900 mb-4"
      >
        Personal Information
      </h2>

      <div className="space-y-4">
        {FIELDS.map((field) => {
          const errorMessage = errors[field.errorKey];
          const errorId = `${field.key}-error`;

          return (
            <div key={field.key}>
              <label
                htmlFor={field.key}
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                {field.label}
                {field.required && (
                  <span className="text-red-500 ml-1" aria-hidden="true">
                    *
                  </span>
                )}
              </label>
              <input
                id={field.key}
                name={field.key}
                type={field.type}
                value={data[field.key]}
                onChange={(e) => handleChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                maxLength={field.maxLength}
                required={field.required}
                aria-describedby={errorMessage ? errorId : undefined}
                aria-invalid={errorMessage ? true : undefined}
                className={`block w-full min-h-[44px] px-3 py-2 rounded-md border text-sm shadow-sm
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                  ${
                    errorMessage
                      ? "border-red-500 focus:ring-red-500 focus:border-red-500"
                      : "border-gray-300"
                  }`}
              />
              {errorMessage && (
                <p
                  id={errorId}
                  role="alert"
                  className="mt-1 text-sm text-red-600"
                >
                  {errorMessage}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

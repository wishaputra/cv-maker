import type { CVData, ValidationErrors } from "@/types/cv";

/**
 * Validates a full name field.
 * Rejects if empty or contains only whitespace characters.
 */
function validateFullName(value: string): string | null {
  if (!value || value.trim().length === 0) {
    return "Full name is required";
  }
  return null;
}

/**
 * Validates an email field.
 * Accepts if empty (optional field).
 * Rejects if not matching local@domain.tld pattern:
 * - Exactly one "@"
 * - Non-empty local part
 * - Non-empty domain with at least one "."
 */
function validateEmail(value: string): string | null {
  if (!value || value.length === 0) {
    return null;
  }

  const atParts = value.split("@");
  if (atParts.length !== 2) {
    return "Email must be in the format local@domain.tld";
  }

  const [local, domain] = atParts;

  if (local.length === 0) {
    return "Email must be in the format local@domain.tld";
  }

  if (domain.length === 0 || !domain.includes(".")) {
    return "Email must be in the format local@domain.tld";
  }

  // Ensure the domain doesn't start or end with a dot and has non-empty parts
  const domainParts = domain.split(".");
  if (domainParts.some((part) => part.length === 0)) {
    return "Email must be in the format local@domain.tld";
  }

  return null;
}

/**
 * Validates a URL field.
 * Accepts if empty (optional field).
 * Rejects if non-empty and not starting with "http://" or "https://"
 * followed by a valid domain.
 */
function validateUrl(value: string): string | null {
  if (!value || value.length === 0) {
    return null;
  }

  const httpPrefix = "http://";
  const httpsPrefix = "https://";

  let domain: string;

  if (value.startsWith(httpsPrefix)) {
    domain = value.slice(httpsPrefix.length);
  } else if (value.startsWith(httpPrefix)) {
    domain = value.slice(httpPrefix.length);
  } else {
    return "URL must start with http:// or https://";
  }

  // Extract domain (everything before the first "/" or end of string)
  const slashIndex = domain.indexOf("/");
  const domainPart = slashIndex !== -1 ? domain.slice(0, slashIndex) : domain;

  if (domainPart.length === 0) {
    return "URL must start with http:// or https:// followed by a valid domain";
  }

  // Domain must contain at least one dot
  if (!domainPart.includes(".")) {
    return "URL must start with http:// or https:// followed by a valid domain";
  }

  // Domain parts must be non-empty (no leading/trailing/consecutive dots)
  const parts = domainPart.split(".");
  if (parts.some((part) => part.length === 0)) {
    return "URL must start with http:// or https:// followed by a valid domain";
  }

  return null;
}

/**
 * Validates a single field by name and value.
 * Returns an error message string if invalid, or null if valid.
 */
export function validateField(field: string, value: string): string | null {
  switch (field) {
    case "header.fullName":
      return validateFullName(value);
    case "header.email":
      return validateEmail(value);
    case "header.githubUrl":
    case "header.portfolioUrl":
      return validateUrl(value);
    default:
      return null;
  }
}

/**
 * Validates all fields in CVData in a single pass.
 * Returns all errors simultaneously using dot-notation field paths.
 */
export function validate(data: CVData): ValidationErrors {
  const errors: ValidationErrors = {};

  // Validate full name (required)
  const fullNameError = validateFullName(data.header.fullName);
  if (fullNameError) {
    errors["header.fullName"] = fullNameError;
  }

  // Validate email (optional, but must be valid format if provided)
  const emailError = validateEmail(data.header.email);
  if (emailError) {
    errors["header.email"] = emailError;
  }

  // Validate GitHub URL (optional, but must be valid format if provided)
  const githubUrlError = validateUrl(data.header.githubUrl);
  if (githubUrlError) {
    errors["header.githubUrl"] = githubUrlError;
  }

  // Validate portfolio URL (optional, but must be valid format if provided)
  const portfolioUrlError = validateUrl(data.header.portfolioUrl);
  if (portfolioUrlError) {
    errors["header.portfolioUrl"] = portfolioUrlError;
  }

  return errors;
}

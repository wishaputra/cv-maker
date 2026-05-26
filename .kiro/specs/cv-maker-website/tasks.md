# Implementation Plan: CV Maker Website

## Overview

A client-side Next.js application with TypeScript and TailwindCSS that provides a structured form for entering professional information and generates a polished PDF resume using `@react-pdf/renderer`. The implementation follows an incremental approach: project setup → data models → validation → form components → PDF template → preview → persistence → export → responsive layout → testing.

## Tasks

- [x] 1. Set up Next.js project with TypeScript and TailwindCSS
  - [x] 1.1 Initialize Next.js project with TypeScript, TailwindCSS, and install dependencies
    - Initialize a Next.js project with TypeScript and TailwindCSS
    - Install `@react-pdf/renderer`, `uuid` (for generating unique IDs), `fast-check` (dev dependency)
    - Configure the project with a test runner (Vitest) and `@testing-library/react`
    - Set up the base directory structure: `src/components/`, `src/hooks/`, `src/lib/`, `src/types/`
    - _Requirements: 1.1, 8.1, 8.2_

- [x] 2. Define data models and types
  - [x] 2.1 Create TypeScript interfaces and type definitions
    - Create `src/types/cv.ts` with all interfaces: `CVData`, `HeaderData`, `SkillsData`, `WorkExperience`, `Project`, `Education`, `ValidationErrors`
    - Create `src/lib/defaults.ts` with factory functions for default/empty state: `createDefaultCVData()`, `createEmptyExperience()`, `createEmptyProject()`, `createEmptyEducation()`
    - Default state must include one empty work experience, one empty project, and one empty education entry
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

- [x] 3. Implement validation engine
  - [x] 3.1 Create the validation engine module
    - Create `src/lib/validation.ts` implementing the `ValidationEngine` interface
    - Implement `validate(data: CVData): ValidationErrors` that checks all fields in a single pass
    - Implement `validateField(field: string, value: string): string | null` for individual field validation
    - Full name validation: reject if empty or only whitespace
    - Email validation: accept if empty; reject if not matching `local@domain.tld` pattern (exactly one "@", non-empty local part, non-empty domain with at least one ".")
    - URL validation: accept if empty; reject if non-empty and not starting with "http://" or "https://" followed by a valid domain
    - Return all errors simultaneously using dot-notation field paths
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [x] 3.2 Write property test for full name validation
    - **Property 1: Full name validation correctness**
    - Generate arbitrary strings with fast-check; verify the validation engine rejects if and only if the string has no non-whitespace characters
    - **Validates: Requirements 2.1, 2.4**

  - [x] 3.3 Write property test for email validation
    - **Property 2: Email validation correctness**
    - Generate arbitrary strings; verify acceptance if and only if the string matches the email pattern or is empty
    - **Validates: Requirements 2.2**

  - [x] 3.4 Write property test for URL validation
    - **Property 3: URL validation correctness**
    - Generate arbitrary strings; verify acceptance if and only if the string is empty or starts with http(s):// followed by a valid domain
    - **Validates: Requirements 2.3, 2.5**

  - [x] 3.5 Write property test for simultaneous error reporting
    - **Property 4: Simultaneous validation error reporting**
    - Generate random CVData with multiple invalid fields; verify the returned error keys equal the set of all individually failing fields
    - **Validates: Requirements 2.6**

- [x] 4. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement form sub-components
  - [x] 5.1 Create HeaderSection component
    - Create `src/components/form/HeaderSection.tsx`
    - Render input fields for full name (required), location, phone, email, GitHub URL, portfolio URL
    - Display validation errors inline adjacent to each field
    - Enforce max character limits on inputs
    - All inputs must have associated labels and aria-describedby for errors
    - _Requirements: 1.1, 2.1, 2.2, 2.3, 8.4_

  - [x] 5.2 Create SummarySection component
    - Create `src/components/form/SummarySection.tsx`
    - Render a textarea for professional summary with max 2000 characters
    - _Requirements: 1.2_

  - [x] 5.3 Create SkillsSection component
    - Create `src/components/form/SkillsSection.tsx`
    - Render text inputs for each skill category: Languages, Frameworks & Libraries, Mobile & Real-time, Database & Backend, Tools & Workflow
    - Each input accepts comma-separated values with max 500 characters
    - _Requirements: 1.3_

  - [x] 5.4 Create ExperienceSection component with dynamic entries
    - Create `src/components/form/ExperienceSection.tsx`
    - Render dynamic list of work experience entries with add/remove buttons
    - Each entry: company, job title, start date, end date, location, and dynamic bullet points (up to 8)
    - Disable add button when 10 entries reached
    - Minimum tap target 44x44px for buttons
    - _Requirements: 1.4, 3.1, 3.2, 3.7, 3.8, 3.9, 8.4_

  - [x] 5.5 Create ProjectsSection component with dynamic entries
    - Create `src/components/form/ProjectsSection.tsx`
    - Render dynamic list of project entries with add/remove buttons
    - Each entry: project name, technologies, and dynamic bullet points (up to 6)
    - Disable add button when 10 entries reached
    - _Requirements: 1.5, 3.3, 3.4, 3.7, 3.8, 3.10, 8.4_

  - [x] 5.6 Create EducationSection component with dynamic entries
    - Create `src/components/form/EducationSection.tsx`
    - Render dynamic list of education entries with add/remove buttons
    - Each entry: institution, degree, field of study, graduation date
    - Disable add button when 5 entries reached
    - _Requirements: 1.6, 3.5, 3.6, 3.11, 8.4_

  - [x] 5.7 Create CertificationsSection component
    - Create `src/components/form/CertificationsSection.tsx`
    - Render a textarea for certifications with max 2000 characters
    - _Requirements: 1.7_

  - [x] 5.8 Write property test for adding items to bounded lists
    - **Property 5: Adding items to bounded lists**
    - Generate random list states below max capacity; verify adding increases length by 1 and new item appears at end
    - **Validates: Requirements 1.4, 1.5, 1.6, 3.1, 3.3, 3.5, 3.7**

  - [x] 5.9 Write property test for removing items from lists
    - **Property 6: Removing items from lists**
    - Generate random lists with at least one item; verify removing at valid index decreases length by 1, item is gone, and relative order preserved
    - **Validates: Requirements 3.2, 3.4, 3.6, 3.8**

- [x] 6. Implement CVForm container component
  - [x] 6.1 Create CVForm component that composes all sub-components
    - Create `src/components/CVForm.tsx`
    - Accept `CVFormProps` (data, errors, onChange, onExport, onClear)
    - Compose all section sub-components and pass appropriate data slices
    - Include Export PDF button and Clear Data button
    - Show confirmation dialog on clear
    - _Requirements: 1.1, 1.8, 5.6, 7.3_

- [x] 7. Implement PDF template components
  - [x] 7.1 Create PDF template base components
    - Create `src/components/pdf/CVDocument.tsx` — Root `<Document>` wrapper
    - Create `src/components/pdf/CVPage.tsx` — `<Page>` with A4 size and margins
    - Create `src/components/pdf/SectionHeading.tsx` — Bold uppercase heading with horizontal rule
    - Register fonts if needed for consistent rendering
    - _Requirements: 6.8_

  - [x] 7.2 Create PDF HeaderBlock component
    - Create `src/components/pdf/HeaderBlock.tsx`
    - Render full name in bold at minimum 18pt centered
    - Render contact info (location, phone, email, GitHub, portfolio) on one line centered, separated by bullet (•) dividers
    - Render colored horizontal rule below header
    - _Requirements: 6.1, 6.2_

  - [x] 7.3 Create PDF SummaryBlock and SkillsBlock components
    - Create `src/components/pdf/SummaryBlock.tsx` — Professional summary as single paragraph
    - Create `src/components/pdf/SkillsBlock.tsx` — Skills grouped by category, category name bold followed by colon and comma-separated values
    - _Requirements: 6.3, 6.4_

  - [x] 7.4 Create PDF ExperienceBlock and ProjectsBlock components
    - Create `src/components/pdf/ExperienceBlock.tsx` — Job title bold + company left, dates right-aligned, indented bullets
    - Create `src/components/pdf/ProjectsBlock.tsx` — Project name bold + dash + technologies italic, indented bullets
    - _Requirements: 6.5, 6.6_

  - [x] 7.5 Create PDF EducationBlock and CertificationsBlock components
    - Create `src/components/pdf/EducationBlock.tsx` — Degree + field bold, institution below, date right-aligned
    - Create `src/components/pdf/CertificationsBlock.tsx` — Certifications text block
    - _Requirements: 6.7_

  - [x]* 7.6 Write property test for template rendering all entry data
    - **Property 10: Template renders all entry data**
    - Generate random work experience, project, and education entries with non-empty fields; verify rendered output contains all provided data values
    - **Validates: Requirements 6.4, 6.5, 6.6, 6.7**

  - [x]* 7.7 Write property test for section headings
    - **Property 11: Section headings rendered uppercase with separator**
    - Generate random section heading text; verify rendered output displays text in uppercase bold with horizontal rule
    - **Validates: Requirements 6.8**

- [x] 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement CVPreview component with section visibility logic
  - [x] 9.1 Create CVPreview component with PDFViewer
    - Create `src/components/CVPreview.tsx`
    - Use `@react-pdf/renderer` `PDFViewer` to render the PDF template with current form data
    - Implement section visibility logic: only show sections with at least one non-whitespace field
    - Display empty state placeholder when all fields are empty
    - Sections rendered in order: Header, Professional Summary, Technical Skills, Work Experience, Projects, Education, Certifications
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 9.2 Write property test for section visibility
    - **Property 7: Section visibility based on content**
    - Generate random CVData; verify a section is visible if and only if at least one field in that section contains a non-whitespace character
    - **Validates: Requirements 4.3, 4.4**

- [x] 10. Implement useAutoSave hook for localStorage persistence
  - [x] 10.1 Create useAutoSave hook
    - Create `src/hooks/useAutoSave.ts`
    - Implement debounced save to localStorage with 1-second delay
    - Use storage key `cv-maker-data`
    - Handle storage unavailability (show non-blocking warning)
    - Handle quota exceeded errors
    - Return `lastSaved` timestamp and `saveError` state
    - On load: parse stored data, validate structure, populate form or discard if corrupted
    - _Requirements: 7.1, 7.2, 7.4, 7.5_

  - [x] 10.2 Write property test for localStorage round-trip
    - **Property 12: LocalStorage data round-trip**
    - Generate random valid CVData; serialize to JSON and deserialize; verify deep equality with original
    - **Validates: Requirements 7.1, 7.2**

  - [x]* 10.3 Write property test for corrupted localStorage recovery
    - **Property 13: Corrupted localStorage graceful recovery**
    - Generate random strings that are not valid JSON or don't conform to CVData schema; verify the application discards data and loads default state
    - **Validates: Requirements 7.5**

- [x] 11. Implement useExport hook for PDF download
  - [x] 11.1 Create useExport hook
    - Create `src/hooks/useExport.ts`
    - Use `@react-pdf/renderer`'s `pdf()` function to generate a blob
    - Trigger download via temporary anchor element
    - Filename format: `{full_name}_CV.pdf` with spaces replaced by underscores
    - Show loading state during generation
    - Handle timeout (>30s) and errors with retry option
    - Block export if validation errors exist
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

  - [x]* 11.2 Write property test for export filename generation
    - **Property 8: Export filename generation**
    - Generate random full name strings with at least one non-whitespace character; verify filename equals name with spaces replaced by underscores plus "_CV.pdf"
    - **Validates: Requirements 5.2**

  - [x]* 11.3 Write property test for export blocked on invalid data
    - **Property 9: Export blocked on invalid data**
    - Generate random CVData that produces validation errors; verify export is prevented and all errors are displayed
    - **Validates: Requirements 5.6**

- [x] 12. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 13. Wire everything together in the page layout
  - [x] 13.1 Implement the main page component with responsive layout
    - Create/update `src/app/page.tsx` as the root page component
    - Integrate CVForm, CVPreview, useAutoSave, useExport, and validation engine
    - Manage central form state with `useState`
    - Implement responsive layout: side-by-side at ≥1024px, stacked at <1024px using TailwindCSS
    - Ensure all inputs render at full container width on mobile (375px–1023px)
    - Ensure no horizontal scrollbar at ≥375px viewport
    - Ensure minimum 44x44px tap targets for all interactive elements
    - Wire clear data button with confirmation prompt
    - Wire export button with validation check
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 7.3_

- [x] 14. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document using fast-check
- Unit tests validate specific examples and edge cases
- The application is fully client-side with no server dependencies after initial page load
- All PDF template components are shared between preview and export to ensure visual consistency

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["3.1"] },
    { "id": 3, "tasks": ["3.2", "3.3", "3.4", "3.5"] },
    { "id": 4, "tasks": ["5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7"] },
    { "id": 5, "tasks": ["5.8", "5.9", "6.1"] },
    { "id": 6, "tasks": ["7.1"] },
    { "id": 7, "tasks": ["7.2", "7.3", "7.4", "7.5"] },
    { "id": 8, "tasks": ["7.6", "7.7", "9.1"] },
    { "id": 9, "tasks": ["9.2", "10.1", "11.1"] },
    { "id": 10, "tasks": ["10.2", "10.3", "11.2", "11.3"] },
    { "id": 11, "tasks": ["13.1"] }
  ]
}
```

# Design Document

## Overview

The CV Maker Website is a client-side Next.js application that provides a structured form interface for users to input professional information and generate a polished PDF resume matching a specific template. The application uses `@react-pdf/renderer` for PDF generation, React state management for form handling, and browser localStorage for data persistence.

**Key Design Decisions:**
- **Client-side PDF generation**: Using `@react-pdf/renderer` allows defining the PDF layout as React components with a flexbox-based styling system, ensuring pixel-perfect control over the template layout. This avoids server-side dependencies and keeps the app fully client-side.
- **Single-page architecture**: The form and preview live on a single page, enabling real-time feedback as users type.
- **Debounced auto-save**: Form data is persisted to localStorage with a 1-second debounce to avoid excessive writes while meeting the persistence requirements.
- **Component-based template**: The PDF template is defined as composable React components, making it easy to maintain and modify individual sections.

## Architecture

```mermaid
graph TD
    subgraph "Next.js Application"
        A[Page Layout] --> B[CV Form Panel]
        A --> C[CV Preview Panel]
        B --> D[Form State Manager]
        D --> E[Validation Engine]
        D --> F[Auto-Save Hook]
        F --> G[LocalStorage]
        D --> C
        C --> H[PDF Template Components]
        H --> I["@react-pdf/renderer PDFViewer"]
        B --> J[Export Button]
        J --> K[PDF Exporter]
        K --> H
        K --> L[File Download]
    end
```

The application follows a unidirectional data flow:
1. User inputs data via the CV Form
2. Form state is managed centrally and validated
3. State changes trigger preview updates (debounced at 500ms)
4. State changes trigger localStorage persistence (debounced at 1s)
5. Export action generates a PDF blob from the same template components used in preview

## Components and Interfaces

### Page Component (`app/page.tsx`)

The root page component that orchestrates the layout. Renders the form and preview side-by-side on desktop (≥1024px) or stacked on mobile/tablet (<1024px).

### CVForm Component

Responsible for rendering all input sections and managing dynamic entries.

```typescript
interface CVFormProps {
  data: CVData;
  errors: ValidationErrors;
  onChange: (data: CVData) => void;
  onExport: () => void;
  onClear: () => void;
}
```

Sub-components:
- `HeaderSection` — Name, location, phone, email, GitHub, portfolio
- `SummarySection` — Professional summary textarea
- `SkillsSection` — Skill category inputs
- `ExperienceSection` — Dynamic work experience entries
- `ProjectsSection` — Dynamic project entries
- `EducationSection` — Dynamic education entries
- `CertificationsSection` — Certifications textarea

### CVPreview Component

Renders the live preview using `@react-pdf/renderer`'s `PDFViewer` component.

```typescript
interface CVPreviewProps {
  data: CVData;
}
```

### PDF Template Components

React PDF components that define the template layout:
- `CVDocument` — Root `<Document>` wrapper
- `CVPage` — `<Page>` with A4 size and margins
- `HeaderBlock` — Name, contact info, horizontal rule
- `SummaryBlock` — Professional summary paragraph
- `SkillsBlock` — Skills by category
- `ExperienceBlock` — Work experience entries
- `ProjectsBlock` — Project entries
- `EducationBlock` — Education entries
- `CertificationsBlock` — Certifications list
- `SectionHeading` — Reusable bold uppercase heading with rule

### Validation Engine

```typescript
interface ValidationEngine {
  validate(data: CVData): ValidationErrors;
  validateField(field: string, value: string): string | null;
}
```

Validates:
- Required full name (non-whitespace)
- Email format (local@domain.tld pattern)
- URL format (http:// or https:// prefix with valid domain)
- Only validates optional fields when non-empty

### Auto-Save Hook (`useAutoSave`)

```typescript
function useAutoSave(data: CVData, delay: number): {
  lastSaved: Date | null;
  saveError: string | null;
}
```

Debounces writes to localStorage. Handles storage unavailability and quota errors.

### PDF Export Hook (`useExport`)

```typescript
function useExport(): {
  exporting: boolean;
  error: string | null;
  exportPDF: (data: CVData) => Promise<void>;
}
```

Uses `@react-pdf/renderer`'s `pdf()` function to generate a blob, then triggers a download via a temporary anchor element.

## Data Models

### CVData (Core Data Model)

```typescript
interface CVData {
  header: HeaderData;
  summary: string;
  skills: SkillsData;
  experience: WorkExperience[];
  projects: Project[];
  education: Education[];
  certifications: string;
}

interface HeaderData {
  fullName: string;       // required, max 100 chars
  location: string;       // max 100 chars
  phone: string;          // max 20 chars
  email: string;          // max 254 chars
  githubUrl: string;      // max 200 chars
  portfolioUrl: string;   // max 200 chars
}

interface SkillsData {
  languages: string;              // comma-separated, max 500 chars
  frameworksAndLibraries: string; // comma-separated, max 500 chars
  mobileAndRealtime: string;     // comma-separated, max 500 chars
  databaseAndBackend: string;    // comma-separated, max 500 chars
  toolsAndWorkflow: string;      // comma-separated, max 500 chars
}

interface WorkExperience {
  id: string;             // unique identifier for React keys
  company: string;
  jobTitle: string;
  startDate: string;
  endDate: string;
  location: string;
  bullets: string[];      // max 8 items, max 300 chars each
}

interface Project {
  id: string;
  name: string;
  technologies: string;
  bullets: string[];      // max 6 items, max 300 chars each
}

interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  graduationDate: string;
}
```

### ValidationErrors

```typescript
interface ValidationErrors {
  [fieldPath: string]: string;  // e.g., "header.fullName": "Full name is required"
}
```

Field paths use dot notation for nested fields and bracket notation for arrays:
- `header.fullName`
- `header.email`
- `header.githubUrl`
- `experience[0].bullets[2]`

### LocalStorage Schema

Data is stored under a single key `cv-maker-data` as a JSON-serialized `CVData` object. On load, the application attempts to parse this value and validates the structure before populating the form.

```typescript
const STORAGE_KEY = "cv-maker-data";

// Save
localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

// Load
const raw = localStorage.getItem(STORAGE_KEY);
const parsed: CVData = JSON.parse(raw);
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Full name validation correctness

*For any* string, the validation engine SHALL reject it (produce a fullName error) if and only if it contains no non-whitespace characters. Equivalently, any string with at least one non-whitespace character SHALL pass full name validation.

**Validates: Requirements 2.1, 2.4**

### Property 2: Email validation correctness

*For any* string, the validation engine SHALL accept it as a valid email if and only if it contains exactly one "@" symbol with a non-empty local part before it and a non-empty domain part after it that contains at least one ".". Empty strings SHALL not trigger validation errors (optional field).

**Validates: Requirements 2.2**

### Property 3: URL validation correctness

*For any* non-empty string in a URL field, the validation engine SHALL accept it if and only if it begins with "http://" or "https://" followed by a valid domain name. Empty strings SHALL not trigger validation errors (optional field).

**Validates: Requirements 2.3, 2.5**

### Property 4: Simultaneous validation error reporting

*For any* CVData containing multiple invalid fields, the validation engine SHALL return errors for all invalid fields in a single pass — the set of returned error keys SHALL equal the set of all fields that individually fail validation.

**Validates: Requirements 2.6**

### Property 5: Adding items to bounded lists

*For any* dynamic list (work experience, projects, education, or bullet points within an entry) that is below its maximum capacity, adding an item SHALL increase the list length by exactly 1 and the new item SHALL appear at the end of the list.

**Validates: Requirements 1.4, 1.5, 1.6, 3.1, 3.3, 3.5, 3.7**

### Property 6: Removing items from lists

*For any* dynamic list (work experience, projects, education, or bullet points) containing at least one item, removing an item at a valid index SHALL decrease the list length by exactly 1, the removed item SHALL no longer be present, and all other items SHALL remain in their original relative order.

**Validates: Requirements 3.2, 3.4, 3.6, 3.8**

### Property 7: Section visibility based on content

*For any* CVData, a section SHALL be visible in the preview if and only if at least one field within that section contains a non-whitespace character. Sections with only whitespace or empty fields SHALL be hidden.

**Validates: Requirements 4.3, 4.4**

### Property 8: Export filename generation

*For any* full name string containing at least one non-whitespace character, the generated filename SHALL equal the full name with all space characters replaced by underscores, followed by "_CV.pdf".

**Validates: Requirements 5.2**

### Property 9: Export blocked on invalid data

*For any* CVData that produces validation errors, attempting to export SHALL be prevented and all validation errors SHALL be displayed.

**Validates: Requirements 5.6**

### Property 10: Template renders all entry data

*For any* work experience entry, project entry, or education entry with non-empty fields, the rendered template output SHALL contain all provided data values (job title, company, dates, bullets, project name, technologies, degree, institution, etc.) in the correct structural positions.

**Validates: Requirements 6.4, 6.5, 6.6, 6.7**

### Property 11: Section headings rendered uppercase with separator

*For any* section heading text, the rendered output SHALL display the text in uppercase bold with a horizontal rule separator below it.

**Validates: Requirements 6.8**

### Property 12: LocalStorage data round-trip

*For any* valid CVData object, serializing it to localStorage and then deserializing it on page load SHALL produce a CVData object that is deeply equal to the original.

**Validates: Requirements 7.1, 7.2**

### Property 13: Corrupted localStorage graceful recovery

*For any* string stored in the localStorage key that is not valid JSON or does not conform to the CVData schema, the application SHALL discard the data, load the default empty state, and display a warning message.

**Validates: Requirements 7.5**

## Error Handling

### Form Validation Errors
- Displayed inline adjacent to the invalid field
- All errors shown simultaneously on submit
- Errors clear when the field is corrected
- Non-blocking — user can continue editing other fields

### PDF Generation Errors
- Loading indicator shown during generation
- On failure or timeout (>30s): display error message with retry button
- Error message is dismissible
- Export button re-enabled after error dismissal

### LocalStorage Errors
- **Storage unavailable/full**: Non-blocking warning banner displayed, auto-save disabled, user can still use the app and export PDFs
- **Corrupted data on load**: Data discarded, form loads in default state, warning message shown explaining data could not be restored
- **Write failures**: Silently retry once, then show warning if still failing

### Network Errors
- Not applicable — the application is fully client-side with no network dependencies after initial page load

## Testing Strategy

### Property-Based Tests (using `fast-check`)

The project will use [fast-check](https://github.com/dubzzz/fast-check) as the property-based testing library, integrated with the project's test runner (Jest or Vitest).

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with: `Feature: cv-maker-website, Property {number}: {title}`

**Properties to implement:**
1. Validation engine properties (Properties 1-4): Generate random strings and CVData, verify validation correctness
2. List management properties (Properties 5-6): Generate random list states, verify add/remove behavior
3. Section visibility property (Property 7): Generate random CVData, verify visibility logic
4. Filename generation property (Property 8): Generate random names, verify filename format
5. Export guard property (Property 9): Generate invalid CVData, verify export is blocked
6. Template rendering properties (Properties 10-11): Generate random entries, verify rendered output contains all data
7. Persistence properties (Properties 12-13): Generate random CVData and corrupted strings, verify round-trip and recovery

### Unit Tests (example-based)

- Form rendering: Verify all expected fields exist with correct attributes
- Default state: Verify initial form state with one empty entry per section
- Responsive layout: Verify breakpoint behavior at 1024px boundary
- PDF export flow: Mock PDF generation, verify loading state and download trigger
- Clear data flow: Verify confirmation prompt and reset behavior
- Template visual structure: Verify header layout, horizontal rules, font styles

### Integration Tests

- Full form → preview → export workflow
- LocalStorage persistence across simulated page reloads
- PDF generation with realistic data (verify blob is produced)

### Accessibility Tests

- All form inputs have associated labels
- Error messages linked to fields via `aria-describedby`
- Keyboard navigation through all interactive elements
- Minimum 44x44px tap targets verified at mobile viewport


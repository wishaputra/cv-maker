import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { validate, validateField } from "@/lib/validation";
import { createDefaultCVData } from "@/lib/defaults";

/**
 * Feature: cv-maker-website, Property 4: Simultaneous validation error reporting
 *
 * Validates: Requirements 2.6
 *
 * For any CVData containing multiple invalid fields, the validation engine
 * SHALL return errors for all invalid fields in a single pass — the set of
 * returned error keys SHALL equal the set of all fields that individually
 * fail validation.
 */
describe("Property 4: Simultaneous validation error reporting", () => {
  const VALIDATED_FIELDS = [
    "header.fullName",
    "header.email",
    "header.githubUrl",
    "header.portfolioUrl",
  ] as const;

  /**
   * Helper to get the field value from CVData given a dot-notation path.
   */
  function getFieldValue(
    data: ReturnType<typeof createDefaultCVData>,
    field: string
  ): string {
    switch (field) {
      case "header.fullName":
        return data.header.fullName;
      case "header.email":
        return data.header.email;
      case "header.githubUrl":
        return data.header.githubUrl;
      case "header.portfolioUrl":
        return data.header.portfolioUrl;
      default:
        return "";
    }
  }

  it("validate() error keys equal the union of all individually failing fields", () => {
    // Arbitrary for generating header field values that may or may not be valid
    const headerArb = fc.record({
      fullName: fc.oneof(
        // Valid: at least one non-whitespace character
        fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
        // Invalid: empty or whitespace-only
        fc.constantFrom("", "   ", "\t\n", "  \t  ")
      ),
      email: fc.oneof(
        // Valid: empty (optional) or proper email format
        fc.constantFrom("", "user@example.com", "a@b.co", "test@mail.domain.org"),
        // Invalid: non-empty but bad format
        fc.constantFrom(
          "no-at-sign",
          "@missing-local.com",
          "user@",
          "user@nodot",
          "user@@double.com",
          "user@.start.com",
          "user@end.",
          "plaintext"
        )
      ),
      githubUrl: fc.oneof(
        // Valid: empty (optional) or proper URL
        fc.constantFrom("", "https://github.com/user", "http://example.com/path"),
        // Invalid: non-empty but bad format
        fc.constantFrom(
          "not-a-url",
          "ftp://github.com",
          "https://",
          "https://nodot",
          "https://.bad.com",
          "github.com/user"
        )
      ),
      portfolioUrl: fc.oneof(
        // Valid: empty (optional) or proper URL
        fc.constantFrom("", "https://mysite.com", "http://portfolio.io/page"),
        // Invalid: non-empty but bad format
        fc.constantFrom(
          "bad-url",
          "ftp://site.com",
          "https://",
          "https://nodot",
          "https://.invalid.com",
          "mysite.com"
        )
      ),
    });

    fc.assert(
      fc.property(headerArb, (header) => {
        // Build CVData with the generated header values
        const data = createDefaultCVData();
        data.header.fullName = header.fullName;
        data.header.email = header.email;
        data.header.githubUrl = header.githubUrl;
        data.header.portfolioUrl = header.portfolioUrl;

        // Get errors from validate() (single pass)
        const errors = validate(data);
        const errorKeys = new Set(Object.keys(errors));

        // Compute expected error keys by checking each field individually
        const expectedErrorKeys = new Set<string>();
        for (const field of VALIDATED_FIELDS) {
          const value = getFieldValue(data, field);
          const individualError = validateField(field, value);
          if (individualError !== null) {
            expectedErrorKeys.add(field);
          }
        }

        // The sets must be equal
        expect(errorKeys).toEqual(expectedErrorKeys);
      }),
      { numRuns: 100 }
    );
  });
});


/**
 * Feature: cv-maker-website, Property 2: Email validation correctness
 *
 * Validates: Requirements 2.2
 *
 * For any string, the validation engine SHALL accept it as a valid email if and only if
 * it contains exactly one "@" symbol with a non-empty local part before it and a non-empty
 * domain part after it that contains at least one ".". Empty strings SHALL not trigger
 * validation errors (optional field).
 */
describe("Property 2: Email validation correctness", () => {
  /**
   * Reference implementation of email validation rules:
   * - Empty string → accepted (null)
   * - Must have exactly one "@"
   * - Non-empty local part before "@"
   * - Non-empty domain after "@" with at least one "."
   * - No empty domain parts (no leading/trailing/consecutive dots in domain)
   */
  function isValidEmail(value: string): boolean {
    if (value.length === 0) {
      return true;
    }

    const atParts = value.split("@");
    if (atParts.length !== 2) {
      return false;
    }

    const [local, domain] = atParts;

    if (local.length === 0) {
      return false;
    }

    if (domain.length === 0 || !domain.includes(".")) {
      return false;
    }

    const domainParts = domain.split(".");
    if (domainParts.some((part) => part.length === 0)) {
      return false;
    }

    return true;
  }

  it("accepts empty strings without error (optional field)", () => {
    fc.assert(
      fc.property(fc.constant(""), (value) => {
        const result = validateField("header.email", value);
        expect(result).toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("accepts valid emails that match the pattern", () => {
    // Generate emails that conform to the valid pattern:
    // non-empty local part + "@" + domain with at least 2 non-empty parts joined by "."
    const localPartArb = fc.stringMatching(/^[a-zA-Z0-9._+\-]{1,30}$/);
    const domainPartArb = fc.stringMatching(/^[a-zA-Z0-9\-]{1,10}$/);
    const validEmailArb = fc
      .tuple(
        localPartArb,
        fc.array(domainPartArb, { minLength: 2, maxLength: 4 })
      )
      .map(([local, domainParts]) => `${local}@${domainParts.join(".")}`);

    fc.assert(
      fc.property(validEmailArb, (email) => {
        const result = validateField("header.email", email);
        expect(result).toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("rejects strings without any '@' symbol", () => {
    const noAtArb = fc
      .string({ minLength: 1 })
      .filter((s) => !s.includes("@"));

    fc.assert(
      fc.property(noAtArb, (value) => {
        const result = validateField("header.email", value);
        expect(result).not.toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("rejects strings with multiple '@' symbols", () => {
    const multipleAtArb = fc
      .string({ minLength: 3 })
      .filter((s) => s.split("@").length > 2);

    fc.assert(
      fc.property(multipleAtArb, (value) => {
        const result = validateField("header.email", value);
        expect(result).not.toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("rejects strings with empty local part", () => {
    // Generate "@domain.tld" patterns (empty local part)
    const domainPartArb = fc.stringMatching(/^[a-zA-Z0-9\-]{1,10}$/);
    const emptyLocalArb = fc
      .array(domainPartArb, { minLength: 2, maxLength: 4 })
      .map((domainParts) => `@${domainParts.join(".")}`);

    fc.assert(
      fc.property(emptyLocalArb, (value) => {
        const result = validateField("header.email", value);
        expect(result).not.toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("rejects strings with domain missing a dot", () => {
    // Generate "local@domain" where domain has no dot
    const localArb = fc.stringMatching(/^[a-zA-Z0-9._+\-]{1,10}$/);
    const domainNoDotArb = fc.stringMatching(/^[a-zA-Z0-9\-]{1,10}$/);
    const noDotDomainArb = fc
      .tuple(localArb, domainNoDotArb)
      .map(([local, domain]) => `${local}@${domain}`);

    fc.assert(
      fc.property(noDotDomainArb, (value) => {
        const result = validateField("header.email", value);
        expect(result).not.toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("rejects strings with empty domain parts (leading/trailing/consecutive dots)", () => {
    // Generate emails where domain has empty parts
    const localArb = fc.stringMatching(/^[a-zA-Z0-9._+\-]{1,10}$/);
    const emptyDomainPartArb = fc
      .tuple(
        localArb,
        fc.constantFrom(
          ".example.com",
          "example.",
          "example..com",
          ".com",
          "a.b..c",
          "..com"
        )
      )
      .map(([local, domain]) => `${local}@${domain}`);

    fc.assert(
      fc.property(emptyDomainPartArb, (value) => {
        const result = validateField("header.email", value);
        expect(result).not.toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("for any arbitrary string, acceptance matches the email pattern rules", () => {
    // The core property: for any string, validateField accepts it iff isValidEmail returns true
    fc.assert(
      fc.property(fc.string({ minLength: 0, maxLength: 100 }), (value) => {
        const result = validateField("header.email", value);
        const shouldBeValid = isValidEmail(value);

        if (shouldBeValid) {
          expect(result).toBeNull();
        } else {
          expect(result).not.toBeNull();
        }
      }),
      { numRuns: 200 }
    );
  });
});


/**
 * Feature: cv-maker-website, Property 3: URL validation correctness
 *
 * Validates: Requirements 2.3, 2.5
 *
 * For any non-empty string in a URL field, the validation engine SHALL accept it
 * if and only if it begins with "http://" or "https://" followed by a valid domain name.
 * Empty strings SHALL not trigger validation errors (optional field).
 */
describe("Property 3: URL validation correctness", () => {
  /**
   * Reference oracle for URL validation.
   * A URL is valid if:
   * - It is empty (optional field)
   * - It starts with "http://" or "https://"
   * - After the protocol, the domain (everything before first "/" or end of string) is non-empty
   * - The domain contains at least one "."
   * - All domain parts (split by ".") are non-empty
   */
  function isValidUrl(value: string): boolean {
    if (value === "") {
      return true;
    }

    const httpPrefix = "http://";
    const httpsPrefix = "https://";

    let afterProtocol: string;

    if (value.startsWith(httpsPrefix)) {
      afterProtocol = value.slice(httpsPrefix.length);
    } else if (value.startsWith(httpPrefix)) {
      afterProtocol = value.slice(httpPrefix.length);
    } else {
      return false;
    }

    // Extract domain (everything before the first "/" or end of string)
    const slashIndex = afterProtocol.indexOf("/");
    const domain =
      slashIndex !== -1 ? afterProtocol.slice(0, slashIndex) : afterProtocol;

    // Domain must be non-empty
    if (domain.length === 0) {
      return false;
    }

    // Domain must contain at least one "."
    if (!domain.includes(".")) {
      return false;
    }

    // Domain parts (split by ".") must all be non-empty
    const parts = domain.split(".");
    if (parts.some((part) => part.length === 0)) {
      return false;
    }

    return true;
  }

  it("accepts empty strings without error (optional field)", () => {
    // **Validates: Requirements 2.5**
    const result = validateField("header.githubUrl", "");
    expect(result).toBeNull();
  });

  it("for any arbitrary string, accepts if and only if it is empty or starts with http(s):// followed by a valid domain", () => {
    // **Validates: Requirements 2.3, 2.5**
    fc.assert(
      fc.property(fc.string(), (value) => {
        const result = validateField("header.githubUrl", value);
        const shouldBeValid = isValidUrl(value);

        if (shouldBeValid) {
          expect(result).toBeNull();
        } else {
          expect(result).not.toBeNull();
        }
      }),
      { numRuns: 100 }
    );
  });

  it("accepts any well-formed URL with valid protocol and domain", () => {
    // **Validates: Requirements 2.3**
    // Generate domain parts using alphanumeric strings (no dots, slashes, or spaces)
    const domainPartArb = fc
      .string({ minLength: 1, maxLength: 10 })
      .filter((s) => !s.includes(".") && !s.includes("/") && !s.includes(" ") && s.length > 0);

    const validUrlArb = fc
      .record({
        protocol: fc.constantFrom("http://", "https://"),
        domainParts: fc.array(domainPartArb, { minLength: 2, maxLength: 5 }),
        path: fc.constantFrom("", "/", "/path", "/path/to/resource"),
      })
      .map(
        ({ protocol, domainParts, path }) =>
          protocol + domainParts.join(".") + path
      );

    fc.assert(
      fc.property(validUrlArb, (url) => {
        const result = validateField("header.githubUrl", url);
        expect(result).toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("rejects any non-empty string that does not start with http:// or https://", () => {
    // **Validates: Requirements 2.3**
    const nonHttpArb = fc
      .string({ minLength: 1 })
      .filter((s) => !s.startsWith("http://") && !s.startsWith("https://"));

    fc.assert(
      fc.property(nonHttpArb, (value) => {
        const result = validateField("header.githubUrl", value);
        expect(result).not.toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("rejects URLs where domain has no dot", () => {
    // **Validates: Requirements 2.3**
    // Generate a domain string with no dots, slashes, or spaces
    const noDotDomainArb = fc
      .record({
        protocol: fc.constantFrom("http://", "https://"),
        domain: fc
          .string({ minLength: 1, maxLength: 20 })
          .filter((s) => !s.includes(".") && !s.includes("/") && !s.includes(" ") && s.length > 0),
      })
      .map(({ protocol, domain }) => protocol + domain);

    fc.assert(
      fc.property(noDotDomainArb, (url) => {
        const result = validateField("header.githubUrl", url);
        expect(result).not.toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("rejects URLs where domain has empty parts (leading, trailing, or consecutive dots)", () => {
    // **Validates: Requirements 2.3**
    const emptyPartDomainArb = fc
      .record({
        protocol: fc.constantFrom("http://", "https://"),
        domain: fc.constantFrom(
          ".example.com",
          "example.",
          "example..com",
          "..example.com",
          "example.com.",
          "..",
          "."
        ),
      })
      .map(({ protocol, domain }) => protocol + domain);

    fc.assert(
      fc.property(emptyPartDomainArb, (url) => {
        const result = validateField("header.githubUrl", url);
        expect(result).not.toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  it("rejects URLs with empty domain (protocol only)", () => {
    // **Validates: Requirements 2.3**
    const emptyDomainArb = fc.constantFrom(
      "http://",
      "https://",
      "http:///path",
      "https:///path"
    );

    fc.assert(
      fc.property(emptyDomainArb, (url) => {
        const result = validateField("header.githubUrl", url);
        expect(result).not.toBeNull();
      }),
      { numRuns: 100 }
    );
  });
});

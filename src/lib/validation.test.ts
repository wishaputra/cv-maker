import { describe, it, expect } from "vitest";
import { validate, validateField } from "./validation";
import { createDefaultCVData } from "./defaults";

describe("validateField", () => {
  describe("header.fullName", () => {
    it("rejects empty string", () => {
      expect(validateField("header.fullName", "")).toBe("Full name is required");
    });

    it("rejects whitespace-only string", () => {
      expect(validateField("header.fullName", "   ")).toBe("Full name is required");
    });

    it("rejects tabs and newlines only", () => {
      expect(validateField("header.fullName", "\t\n")).toBe("Full name is required");
    });

    it("accepts a valid name", () => {
      expect(validateField("header.fullName", "John Doe")).toBeNull();
    });

    it("accepts a name with leading/trailing spaces", () => {
      expect(validateField("header.fullName", "  Jane  ")).toBeNull();
    });
  });

  describe("header.email", () => {
    it("accepts empty string (optional field)", () => {
      expect(validateField("header.email", "")).toBeNull();
    });

    it("accepts valid email", () => {
      expect(validateField("header.email", "user@example.com")).toBeNull();
    });

    it("accepts email with subdomain", () => {
      expect(validateField("header.email", "user@mail.example.com")).toBeNull();
    });

    it("rejects email without @", () => {
      expect(validateField("header.email", "userexample.com")).not.toBeNull();
    });

    it("rejects email with multiple @", () => {
      expect(validateField("header.email", "user@@example.com")).not.toBeNull();
    });

    it("rejects email with empty local part", () => {
      expect(validateField("header.email", "@example.com")).not.toBeNull();
    });

    it("rejects email with empty domain", () => {
      expect(validateField("header.email", "user@")).not.toBeNull();
    });

    it("rejects email without dot in domain", () => {
      expect(validateField("header.email", "user@example")).not.toBeNull();
    });

    it("rejects email with domain starting with dot", () => {
      expect(validateField("header.email", "user@.example.com")).not.toBeNull();
    });

    it("rejects email with domain ending with dot", () => {
      expect(validateField("header.email", "user@example.")).not.toBeNull();
    });
  });

  describe("header.githubUrl", () => {
    it("accepts empty string (optional field)", () => {
      expect(validateField("header.githubUrl", "")).toBeNull();
    });

    it("accepts valid https URL", () => {
      expect(validateField("header.githubUrl", "https://github.com/user")).toBeNull();
    });

    it("accepts valid http URL", () => {
      expect(validateField("header.githubUrl", "http://github.com/user")).toBeNull();
    });

    it("rejects URL without protocol", () => {
      expect(validateField("header.githubUrl", "github.com/user")).not.toBeNull();
    });

    it("rejects URL with ftp protocol", () => {
      expect(validateField("header.githubUrl", "ftp://github.com")).not.toBeNull();
    });

    it("rejects URL without domain dot", () => {
      expect(validateField("header.githubUrl", "https://localhost")).not.toBeNull();
    });

    it("rejects URL with empty domain", () => {
      expect(validateField("header.githubUrl", "https://")).not.toBeNull();
    });

    it("rejects URL with domain starting with dot", () => {
      expect(validateField("header.githubUrl", "https://.github.com")).not.toBeNull();
    });
  });

  describe("header.portfolioUrl", () => {
    it("accepts empty string (optional field)", () => {
      expect(validateField("header.portfolioUrl", "")).toBeNull();
    });

    it("accepts valid URL", () => {
      expect(validateField("header.portfolioUrl", "https://mysite.com")).toBeNull();
    });

    it("rejects invalid URL", () => {
      expect(validateField("header.portfolioUrl", "not-a-url")).not.toBeNull();
    });
  });

  describe("unknown fields", () => {
    it("returns null for unknown field names", () => {
      expect(validateField("header.location", "anything")).toBeNull();
    });
  });
});

describe("validate", () => {
  it("returns fullName error when name is empty", () => {
    const data = createDefaultCVData();
    data.header.fullName = "";
    const errors = validate(data);
    expect(errors["header.fullName"]).toBe("Full name is required");
  });

  it("returns no errors when only fullName is provided and valid", () => {
    const data = createDefaultCVData();
    data.header.fullName = "John Doe";
    const errors = validate(data);
    expect(Object.keys(errors)).toHaveLength(0);
  });

  it("returns email error when email is invalid", () => {
    const data = createDefaultCVData();
    data.header.fullName = "John Doe";
    data.header.email = "invalid-email";
    const errors = validate(data);
    expect(errors["header.email"]).toBeDefined();
    expect(errors["header.fullName"]).toBeUndefined();
  });

  it("returns multiple errors simultaneously", () => {
    const data = createDefaultCVData();
    data.header.fullName = "";
    data.header.email = "bad-email";
    data.header.githubUrl = "not-a-url";
    data.header.portfolioUrl = "also-bad";
    const errors = validate(data);
    expect(errors["header.fullName"]).toBeDefined();
    expect(errors["header.email"]).toBeDefined();
    expect(errors["header.githubUrl"]).toBeDefined();
    expect(errors["header.portfolioUrl"]).toBeDefined();
  });

  it("does not validate empty optional fields", () => {
    const data = createDefaultCVData();
    data.header.fullName = "Jane Smith";
    data.header.email = "";
    data.header.githubUrl = "";
    data.header.portfolioUrl = "";
    const errors = validate(data);
    expect(Object.keys(errors)).toHaveLength(0);
  });
});

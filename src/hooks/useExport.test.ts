import { describe, it, expect } from "vitest";
import { generateFilename } from "./useExport";

describe("generateFilename", () => {
  it("replaces spaces with underscores and appends _CV.pdf", () => {
    expect(generateFilename("John Doe")).toBe("John_Doe_CV.pdf");
  });

  it("handles a single name with no spaces", () => {
    expect(generateFilename("Alice")).toBe("Alice_CV.pdf");
  });

  it("handles multiple spaces", () => {
    expect(generateFilename("John Michael Doe")).toBe("John_Michael_Doe_CV.pdf");
  });

  it("handles name with leading/trailing spaces", () => {
    expect(generateFilename(" Jane Doe ")).toBe("_Jane_Doe__CV.pdf");
  });

  it("handles empty string", () => {
    expect(generateFilename("")).toBe("_CV.pdf");
  });
});

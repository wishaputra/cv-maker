import { describe, it, expect } from "vitest";

describe("Project Setup", () => {
  it("should run tests successfully", () => {
    expect(1 + 1).toBe(2);
  });

  it("should resolve path aliases", async () => {
    // Verify that the @/ alias resolves correctly
    const pageModule = await import("@/app/page");
    expect(pageModule.default).toBeDefined();
  });
});

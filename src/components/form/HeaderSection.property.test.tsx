import { describe, it, expect, vi, afterEach } from "vitest";
import fc from "fast-check";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import HeaderSection from "./HeaderSection";
import type { HeaderData } from "@/types/cv";

// Feature: theme-and-optional-links, Property 5: Toggle deactivation clears the URL value

/**
 * **Validates: Requirements 5.5, 6.5, 7.5**
 *
 * For any HeaderData object where githubUrl or portfolioUrl is non-empty,
 * deactivating the corresponding toggle SHALL produce an onChange call
 * with that URL field set to an empty string.
 */
describe("Property 5: Toggle deactivation clears the URL value", () => {
  afterEach(() => {
    cleanup();
  });

  it("deactivating GitHub toggle calls onChange with githubUrl set to empty string", () => {
    fc.assert(
      fc.property(
        fc.string().filter((s) => s.length > 0),
        (githubUrl) => {
          const onChange = vi.fn();
          const data: HeaderData = {
            fullName: "Test User",
            location: "Somewhere",
            phone: "555-0000",
            email: "test@example.com",
            githubUrl,
            portfolioUrl: "",
          };

          render(
            <HeaderSection data={data} errors={{}} onChange={onChange} />
          );

          const githubToggle = screen.getByLabelText(/I have a GitHub/);
          fireEvent.click(githubToggle);

          expect(onChange).toHaveBeenCalledWith(
            expect.objectContaining({ githubUrl: "" })
          );

          cleanup();
        }
      ),
      { numRuns: 100 }
    );
  });

  it("deactivating Portfolio toggle calls onChange with portfolioUrl set to empty string", () => {
    fc.assert(
      fc.property(
        fc.string().filter((s) => s.length > 0),
        (portfolioUrl) => {
          const onChange = vi.fn();
          const data: HeaderData = {
            fullName: "Test User",
            location: "Somewhere",
            phone: "555-0000",
            email: "test@example.com",
            githubUrl: "",
            portfolioUrl,
          };

          render(
            <HeaderSection data={data} errors={{}} onChange={onChange} />
          );

          const portfolioToggle = screen.getByLabelText(/I have a Portfolio/);
          fireEvent.click(portfolioToggle);

          expect(onChange).toHaveBeenCalledWith(
            expect.objectContaining({ portfolioUrl: "" })
          );

          cleanup();
        }
      ),
      { numRuns: 100 }
    );
  });
});

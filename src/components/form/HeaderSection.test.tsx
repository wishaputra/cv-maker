import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import HeaderSection from "./HeaderSection";
import type { HeaderData, ValidationErrors } from "@/types/cv";

function createDefaultHeaderData(): HeaderData {
  return {
    fullName: "",
    location: "",
    phone: "",
    email: "",
    githubUrl: "",
    portfolioUrl: "",
  };
}

describe("HeaderSection", () => {
  it("renders always-visible input fields with labels", () => {
    render(
      <HeaderSection
        data={createDefaultHeaderData()}
        errors={{}}
        onChange={() => {}}
      />
    );

    expect(screen.getByLabelText(/Full Name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Location/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Phone/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/)).toBeInTheDocument();
  });

  it("hides optional fields when their values are empty", () => {
    render(
      <HeaderSection
        data={createDefaultHeaderData()}
        errors={{}}
        onChange={() => {}}
      />
    );

    // GitHub and Portfolio URL inputs should not be visible when values are empty
    expect(screen.queryByLabelText(/GitHub URL/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Portfolio URL/)).not.toBeInTheDocument();
  });

  it("shows optional fields when their values are non-empty", () => {
    const data: HeaderData = {
      fullName: "John Doe",
      location: "San Francisco, CA",
      phone: "+1 555-0123",
      email: "john@example.com",
      githubUrl: "https://github.com/johndoe",
      portfolioUrl: "https://johndoe.dev",
    };

    render(
      <HeaderSection data={data} errors={{}} onChange={() => {}} />
    );

    expect(screen.getByLabelText(/GitHub URL/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Portfolio URL/)).toBeInTheDocument();
  });

  it("renders toggle checkboxes for optional fields", () => {
    render(
      <HeaderSection
        data={createDefaultHeaderData()}
        errors={{}}
        onChange={() => {}}
      />
    );

    expect(screen.getByLabelText(/I have a GitHub/)).toBeInTheDocument();
    expect(screen.getByLabelText(/I have a Portfolio/)).toBeInTheDocument();
  });

  it("shows GitHub URL field when toggle is activated", () => {
    render(
      <HeaderSection
        data={createDefaultHeaderData()}
        errors={{}}
        onChange={() => {}}
      />
    );

    const githubToggle = screen.getByLabelText(/I have a GitHub/);
    fireEvent.click(githubToggle);

    expect(screen.getByLabelText(/GitHub URL/)).toBeInTheDocument();
  });

  it("shows Portfolio URL field when toggle is activated", () => {
    render(
      <HeaderSection
        data={createDefaultHeaderData()}
        errors={{}}
        onChange={() => {}}
      />
    );

    const portfolioToggle = screen.getByLabelText(/I have a Portfolio/);
    fireEvent.click(portfolioToggle);

    expect(screen.getByLabelText(/Portfolio URL/)).toBeInTheDocument();
  });

  it("clears GitHub URL and hides field when toggle is deactivated", () => {
    const onChange = vi.fn();
    const data: HeaderData = {
      fullName: "John Doe",
      location: "",
      phone: "",
      email: "",
      githubUrl: "https://github.com/johndoe",
      portfolioUrl: "",
    };

    render(
      <HeaderSection data={data} errors={{}} onChange={onChange} />
    );

    const githubToggle = screen.getByLabelText(/I have a GitHub/);
    fireEvent.click(githubToggle);

    expect(onChange).toHaveBeenCalledWith({
      ...data,
      githubUrl: "",
    });
  });

  it("clears Portfolio URL and hides field when toggle is deactivated", () => {
    const onChange = vi.fn();
    const data: HeaderData = {
      fullName: "John Doe",
      location: "",
      phone: "",
      email: "",
      githubUrl: "",
      portfolioUrl: "https://johndoe.dev",
    };

    render(
      <HeaderSection data={data} errors={{}} onChange={onChange} />
    );

    const portfolioToggle = screen.getByLabelText(/I have a Portfolio/);
    fireEvent.click(portfolioToggle);

    expect(onChange).toHaveBeenCalledWith({
      ...data,
      portfolioUrl: "",
    });
  });

  it("marks full name as required", () => {
    render(
      <HeaderSection
        data={createDefaultHeaderData()}
        errors={{}}
        onChange={() => {}}
      />
    );

    const fullNameInput = screen.getByLabelText(/Full Name/);
    expect(fullNameInput).toBeRequired();
  });

  it("enforces maxLength on always-visible inputs", () => {
    render(
      <HeaderSection
        data={createDefaultHeaderData()}
        errors={{}}
        onChange={() => {}}
      />
    );

    expect(screen.getByLabelText(/Full Name/)).toHaveAttribute(
      "maxLength",
      "100"
    );
    expect(screen.getByLabelText(/Location/)).toHaveAttribute(
      "maxLength",
      "100"
    );
    expect(screen.getByLabelText(/Phone/)).toHaveAttribute("maxLength", "20");
    expect(screen.getByLabelText(/Email/)).toHaveAttribute("maxLength", "254");
  });

  it("enforces maxLength on optional inputs when visible", () => {
    const data: HeaderData = {
      fullName: "John",
      location: "",
      phone: "",
      email: "",
      githubUrl: "https://github.com/johndoe",
      portfolioUrl: "https://johndoe.dev",
    };

    render(
      <HeaderSection data={data} errors={{}} onChange={() => {}} />
    );

    expect(screen.getByLabelText(/GitHub URL/)).toHaveAttribute(
      "maxLength",
      "200"
    );
    expect(screen.getByLabelText(/Portfolio URL/)).toHaveAttribute(
      "maxLength",
      "200"
    );
  });

  it("displays validation errors inline", () => {
    const errors: ValidationErrors = {
      "header.fullName": "Full name is required",
      "header.email": "Email must be in the format local@domain.tld",
    };

    render(
      <HeaderSection
        data={createDefaultHeaderData()}
        errors={errors}
        onChange={() => {}}
      />
    );

    expect(screen.getByText("Full name is required")).toBeInTheDocument();
    expect(
      screen.getByText("Email must be in the format local@domain.tld")
    ).toBeInTheDocument();
  });

  it("sets aria-describedby on fields with errors", () => {
    const errors: ValidationErrors = {
      "header.fullName": "Full name is required",
    };

    render(
      <HeaderSection
        data={createDefaultHeaderData()}
        errors={errors}
        onChange={() => {}}
      />
    );

    const fullNameInput = screen.getByLabelText(/Full Name/);
    expect(fullNameInput).toHaveAttribute("aria-describedby", "fullName-error");
    expect(fullNameInput).toHaveAttribute("aria-invalid", "true");
  });

  it("does not set aria-describedby when no errors", () => {
    render(
      <HeaderSection
        data={createDefaultHeaderData()}
        errors={{}}
        onChange={() => {}}
      />
    );

    const fullNameInput = screen.getByLabelText(/Full Name/);
    expect(fullNameInput).not.toHaveAttribute("aria-describedby");
    expect(fullNameInput).not.toHaveAttribute("aria-invalid");
  });

  it("calls onChange with updated data when input changes", () => {
    const onChange = vi.fn();
    const data = createDefaultHeaderData();

    render(
      <HeaderSection data={data} errors={{}} onChange={onChange} />
    );

    const fullNameInput = screen.getByLabelText(/Full Name/);
    fireEvent.change(fullNameInput, { target: { value: "Jane Smith" } });

    expect(onChange).toHaveBeenCalledWith({
      ...data,
      fullName: "Jane Smith",
    });
  });

  it("renders current data values in inputs", () => {
    const data: HeaderData = {
      fullName: "John Doe",
      location: "San Francisco, CA",
      phone: "+1 555-0123",
      email: "john@example.com",
      githubUrl: "https://github.com/johndoe",
      portfolioUrl: "https://johndoe.dev",
    };

    render(
      <HeaderSection data={data} errors={{}} onChange={() => {}} />
    );

    expect(screen.getByLabelText(/Full Name/)).toHaveValue("John Doe");
    expect(screen.getByLabelText(/Location/)).toHaveValue("San Francisco, CA");
    expect(screen.getByLabelText(/Phone/)).toHaveValue("+1 555-0123");
    expect(screen.getByLabelText(/Email/)).toHaveValue("john@example.com");
    expect(screen.getByLabelText(/GitHub URL/)).toHaveValue(
      "https://github.com/johndoe"
    );
    expect(screen.getByLabelText(/Portfolio URL/)).toHaveValue(
      "https://johndoe.dev"
    );
  });

  it("has minimum 44px height for tap targets", () => {
    render(
      <HeaderSection
        data={createDefaultHeaderData()}
        errors={{}}
        onChange={() => {}}
      />
    );

    const fullNameInput = screen.getByLabelText(/Full Name/);
    expect(fullNameInput.className).toContain("min-h-[44px]");
  });

  it("toggle checkboxes reflect data state on load", () => {
    const data: HeaderData = {
      fullName: "John",
      location: "",
      phone: "",
      email: "",
      githubUrl: "https://github.com/johndoe",
      portfolioUrl: "",
    };

    render(
      <HeaderSection data={data} errors={{}} onChange={() => {}} />
    );

    const githubToggle = screen.getByLabelText(/I have a GitHub/) as HTMLInputElement;
    const portfolioToggle = screen.getByLabelText(/I have a Portfolio/) as HTMLInputElement;

    expect(githubToggle.checked).toBe(true);
    expect(portfolioToggle.checked).toBe(false);
  });

  describe("GitHub toggle accessibility and styling (Task 5.2)", () => {
    it("GitHub toggle checkbox has focus ring classes for visible focus indicator", () => {
      render(
        <HeaderSection
          data={createDefaultHeaderData()}
          errors={{}}
          onChange={() => {}}
        />
      );

      const githubToggle = screen.getByLabelText(/I have a GitHub/);
      expect(githubToggle.className).toContain("focus:ring-2");
      expect(githubToggle.className).toContain("focus:ring-blue-500");
      expect(githubToggle.className).toContain("focus:ring-offset-2");
    });

    it("GitHub toggle checkbox has dark mode variants", () => {
      render(
        <HeaderSection
          data={createDefaultHeaderData()}
          errors={{}}
          onChange={() => {}}
        />
      );

      const githubToggle = screen.getByLabelText(/I have a GitHub/);
      expect(githubToggle.className).toContain("dark:border-gray-600");
      expect(githubToggle.className).toContain("dark:bg-gray-800");
    });

    it("GitHub toggle is a native checkbox input wrapped in a label", () => {
      render(
        <HeaderSection
          data={createDefaultHeaderData()}
          errors={{}}
          onChange={() => {}}
        />
      );

      const githubToggle = screen.getByLabelText(/I have a GitHub/);
      expect(githubToggle.tagName).toBe("INPUT");
      expect(githubToggle).toHaveAttribute("type", "checkbox");
      // Verify it's wrapped in a label (accessible name comes from wrapping label)
      expect(githubToggle.closest("label")).not.toBeNull();
    });

    it("GitHub toggle exposes checked state when active", () => {
      const data: HeaderData = {
        fullName: "John",
        location: "",
        phone: "",
        email: "",
        githubUrl: "https://github.com/johndoe",
        portfolioUrl: "",
      };

      render(
        <HeaderSection data={data} errors={{}} onChange={() => {}} />
      );

      const githubToggle = screen.getByLabelText(/I have a GitHub/) as HTMLInputElement;
      expect(githubToggle.checked).toBe(true);
    });

    it("GitHub toggle exposes unchecked state when inactive", () => {
      render(
        <HeaderSection
          data={createDefaultHeaderData()}
          errors={{}}
          onChange={() => {}}
        />
      );

      const githubToggle = screen.getByLabelText(/I have a GitHub/) as HTMLInputElement;
      expect(githubToggle.checked).toBe(false);
    });

    it("GitHub toggle label has dark mode text variant", () => {
      render(
        <HeaderSection
          data={createDefaultHeaderData()}
          errors={{}}
          onChange={() => {}}
        />
      );

      const githubToggle = screen.getByLabelText(/I have a GitHub/);
      const label = githubToggle.closest("label");
      expect(label?.className).toContain("dark:text-gray-300");
    });
  });

  describe("Portfolio toggle accessibility and styling (Task 5.3)", () => {
    it("Portfolio toggle checkbox has focus ring classes for visible focus indicator", () => {
      render(
        <HeaderSection
          data={createDefaultHeaderData()}
          errors={{}}
          onChange={() => {}}
        />
      );

      const portfolioToggle = screen.getByLabelText(/I have a Portfolio/);
      expect(portfolioToggle.className).toContain("focus:ring-2");
      expect(portfolioToggle.className).toContain("focus:ring-blue-500");
      expect(portfolioToggle.className).toContain("focus:ring-offset-2");
    });

    it("Portfolio toggle checkbox has dark mode variants", () => {
      render(
        <HeaderSection
          data={createDefaultHeaderData()}
          errors={{}}
          onChange={() => {}}
        />
      );

      const portfolioToggle = screen.getByLabelText(/I have a Portfolio/);
      expect(portfolioToggle.className).toContain("dark:border-gray-600");
      expect(portfolioToggle.className).toContain("dark:bg-gray-800");
    });

    it("Portfolio toggle is a native checkbox input wrapped in a label", () => {
      render(
        <HeaderSection
          data={createDefaultHeaderData()}
          errors={{}}
          onChange={() => {}}
        />
      );

      const portfolioToggle = screen.getByLabelText(/I have a Portfolio/);
      expect(portfolioToggle.tagName).toBe("INPUT");
      expect(portfolioToggle).toHaveAttribute("type", "checkbox");
      // Verify it's wrapped in a label (accessible name comes from wrapping label)
      expect(portfolioToggle.closest("label")).not.toBeNull();
    });

    it("Portfolio toggle exposes checked state when active", () => {
      const data: HeaderData = {
        fullName: "",
        location: "",
        phone: "",
        email: "",
        githubUrl: "",
        portfolioUrl: "https://myportfolio.com",
      };

      render(
        <HeaderSection data={data} errors={{}} onChange={() => {}} />
      );

      const portfolioToggle = screen.getByLabelText(/I have a Portfolio/) as HTMLInputElement;
      expect(portfolioToggle.checked).toBe(true);
    });

    it("Portfolio toggle exposes unchecked state when inactive", () => {
      render(
        <HeaderSection
          data={createDefaultHeaderData()}
          errors={{}}
          onChange={() => {}}
        />
      );

      const portfolioToggle = screen.getByLabelText(/I have a Portfolio/) as HTMLInputElement;
      expect(portfolioToggle.checked).toBe(false);
    });

    it("Portfolio toggle label has dark mode text variant", () => {
      render(
        <HeaderSection
          data={createDefaultHeaderData()}
          errors={{}}
          onChange={() => {}}
        />
      );

      const portfolioToggle = screen.getByLabelText(/I have a Portfolio/);
      const label = portfolioToggle.closest("label");
      expect(label?.className).toContain("dark:text-gray-300");
    });
  });
});

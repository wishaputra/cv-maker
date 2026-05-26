import { v4 as uuidv4 } from "uuid";
import type {
  CVData,
  WorkExperience,
  Project,
  Education,
} from "@/types/cv";

export function createEmptyExperience(): WorkExperience {
  return {
    id: uuidv4(),
    company: "",
    jobTitle: "",
    startDate: "",
    endDate: "",
    location: "",
    bullets: [""],
  };
}

export function createEmptyProject(): Project {
  return {
    id: uuidv4(),
    name: "",
    technologies: "",
    bullets: [""],
  };
}

export function createEmptyEducation(): Education {
  return {
    id: uuidv4(),
    institution: "",
    degree: "",
    fieldOfStudy: "",
    graduationDate: "",
  };
}

export function createDefaultCVData(): CVData {
  return {
    header: {
      fullName: "",
      location: "",
      phone: "",
      email: "",
      githubUrl: "",
      portfolioUrl: "",
    },
    summary: "",
    skills: {
      languages: "",
      frameworksAndLibraries: "",
      mobileAndRealtime: "",
      databaseAndBackend: "",
      toolsAndWorkflow: "",
    },
    experience: [createEmptyExperience()],
    projects: [createEmptyProject()],
    education: [createEmptyEducation()],
    certifications: "",
  };
}

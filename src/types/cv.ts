export interface HeaderData {
  fullName: string;
  location: string;
  phone: string;
  email: string;
  githubUrl: string;
  portfolioUrl: string;
}

export interface SkillsData {
  languages: string;
  frameworksAndLibraries: string;
  mobileAndRealtime: string;
  databaseAndBackend: string;
  toolsAndWorkflow: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  jobTitle: string;
  startDate: string;
  endDate: string;
  location: string;
  bullets: string[];
}

export interface Project {
  id: string;
  name: string;
  technologies: string;
  bullets: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  graduationDate: string;
}

export interface CVData {
  header: HeaderData;
  summary: string;
  skills: SkillsData;
  experience: WorkExperience[];
  projects: Project[];
  education: Education[];
  certifications: string;
}

export interface ValidationErrors {
  [fieldPath: string]: string;
}

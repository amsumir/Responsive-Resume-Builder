export interface PersonalInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
}

export interface Experience {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  achievements: string; // Quill HTML
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  location: string;
  graduationDate: string;
  gpa: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface Project {
  id: string;
  name: string;
  technologies: string;
  description: string; // Quill HTML
}

export const DEFAULT_SECTION_ORDER = [
  "experience",
  "education",
  "skills",
  "certifications",
  "projects",
] as const;

export type SectionKey = (typeof DEFAULT_SECTION_ORDER)[number];

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary: string; // Quill HTML
  experience: Experience[];
  education: Education[];
  skills: string[];
  certifications: Certification[];
  projects: Project[];
  sectionOrder: SectionKey[];
}

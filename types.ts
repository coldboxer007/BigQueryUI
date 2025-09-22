export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
}

export interface WorkExperience {
  role: string;
  company: string;
  duration: string;
  responsibilities: string[];
}

export interface Education {
  degree: string;
  institution: string;
  year: string;
}

export interface CVData {
  personalInfo: PersonalInfo;
  summary: string;
  workExperience: WorkExperience[];
  education: Education[];
  skills: string[];
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  requirements: string[];
}

export interface MatchResult {
  job: Job;
  matchScore: number;
  skillsScore: number;
  experienceScore: number;
  educationScore: number;
  skillsMatch: string;
  experienceMatch: string;
  educationMatch: string;
  justification: string;
}

export interface SalaryDataPoint {
  year: string;
  salary: number;
  confidenceMin: number;
  confidenceMax: number;
}

export enum AppState {
  IDLE,
  UPLOADING,
  PARSING,
  MATCHING,
  DISPLAYING_RESULTS,
  ERROR
}
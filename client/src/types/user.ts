import type { Role } from "@/constants/roles";

export interface User {
  id: string;
  email: string;
  role: Role;
}

export interface RecruiterProfile {
  _id: string;
  userId: string;
  name: string;
  email: string;
  companyId: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ExtractedResumeData {
  skills: string[];
  projects: string[];
  yearsOfExperience: number;
  summary: string;
}

export interface CandidateProfile {
  _id: string;
  userId: string;
  name: string;
  email: string;
  resumeUrl: string | null;
  extractedResumeData: ExtractedResumeData;
  interviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminProfile {
  _id: string;
  userId: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export type Profile = CandidateProfile | RecruiterProfile | AdminProfile;

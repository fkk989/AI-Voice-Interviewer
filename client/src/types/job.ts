import type { ExperienceLevel, JobDifficulty } from "@/constants/job";

export interface Job {
  _id: string;
  title: string;
  slug: string;
  description: string;
  role: string;
  difficulty: JobDifficulty;
  experienceLevel: ExperienceLevel;
  interviewDurationMinutes?: number;
  maxQuestions?: number;
  topicsToCover?: string[];
  mustAskTopics?: string[];
  systemPrompt?: string;
  isActive: boolean;
  createdBy: { _id: string; name?: string; email?: string } | string;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobFilters {
  page?: number;
  limit?: number;
  experienceLevel?: ExperienceLevel;
  difficulty?: JobDifficulty;
  isActive?: boolean;
}

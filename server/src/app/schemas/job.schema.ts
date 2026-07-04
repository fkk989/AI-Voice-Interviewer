import { z } from "zod";
import { DIFFICULTY_LEVELS, EXPERIENCE_LEVELS } from "@shared/constants";

export const createJobSchema = z.object({
  companyId: z.string().min(1, "Company ID is required"),
  title: z.string().min(3).max(100),
  description: z.string().min(10),
  role: z.string().min(2),
  difficulty: z.enum(DIFFICULTY_LEVELS).default("medium"),
  experienceLevel: z.enum(EXPERIENCE_LEVELS),
  interviewDurationMinutes: z.number().min(5).max(120).default(45),
  maxQuestions: z.number().min(1).max(20).default(12),
  topicsToCover: z.array(z.string()).default([]),
  mustAskTopics: z.array(z.string()).default([]),
  systemPrompt: z.string().default(""),
});

export const updateJobSchema = createJobSchema.partial();

export const jobQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
  experienceLevel: z.enum(EXPERIENCE_LEVELS).optional(),
  difficulty: z.enum(DIFFICULTY_LEVELS).optional(),
  isActive: z.coerce.boolean().optional(),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
export type JobQueryInput = z.infer<typeof jobQuerySchema>;

import { DIFFICULTY_LEVELS, EXPERIENCE_LEVELS } from "@/constants/job";
import { z } from "zod";

export const jobSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  role: z.string().min(2, "Role is required"),
  companyId: z.string().min(1, "Company is required"),
  difficulty: z.enum(DIFFICULTY_LEVELS),
  experienceLevel: z.enum(EXPERIENCE_LEVELS),
  interviewDurationMinutes: z
    .union([z.number().min(5).max(120), z.nan()])
    .optional()
    .transform((v) => (typeof v === "number" && !isNaN(v) ? v : undefined)),
  maxQuestions: z
    .union([z.number().min(1).max(20), z.nan()])
    .optional()
    .transform((v) => (typeof v === "number" && !isNaN(v) ? v : undefined)),
  topicsToCover: z.string().optional(),
  mustAskTopics: z.string().optional(),
  systemPrompt: z.string().optional(),
});

export type JobInput = z.input<typeof jobSchema>;

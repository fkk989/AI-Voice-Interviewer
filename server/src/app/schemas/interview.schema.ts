import { INTERVIEW_STATUSES } from "@shared/constants";
import { z } from "zod";

export const startInterviewParamsSchema = z.object({
  jobId: z.string().min(1),
});

export const interviewParamsSchema = z.object({
  id: z.string().min(1),
});

export const interviewJobParamsSchema = z.object({
  jobId: z.string().min(1),
});

export const interviewCandidateParamsSchema = z.object({
  uid: z.string().min(1),
});

export const interviewQuerySchema = z.object({
  page:   z.coerce.number().min(1).default(1),
  limit:  z.coerce.number().min(1).max(50).default(10),
  status: z.enum(INTERVIEW_STATUSES).optional(),
});

export type InterviewQueryInput = z.infer<typeof interviewQuerySchema>;
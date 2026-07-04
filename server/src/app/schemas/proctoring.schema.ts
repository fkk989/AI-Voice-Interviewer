import { PROCTORING_TYPES } from "@shared/types/interview.types";
import { z } from "zod";

export const proctoringEventSchema = z.object({
  type: z.enum(PROCTORING_TYPES),
  timestamp: z.number(),
  count: z.number().min(1),
});

export type ProctoringEventInput = z.infer<typeof proctoringEventSchema>;

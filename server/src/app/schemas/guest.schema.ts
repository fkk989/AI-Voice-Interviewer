import { z } from "zod";

export const guestStartSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.email(),
  jobId: z.string(),
});

export const guestVerifySchema = z.object({
  token: z.string().min(1),
});

export const guestConvertSchema = z.object({
  password: z.string().min(8).max(64),
});

export type GuestStartInput = z.infer<typeof guestStartSchema>;
export type GuestConvertInput = z.infer<typeof guestConvertSchema>;

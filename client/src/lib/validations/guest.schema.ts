import { z } from "zod";

export const guestStartSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Invalid email address"),
  jobId: z.string(),
});
export type GuestStartInput = z.infer<typeof guestStartSchema>;

export const guestConvertSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
});
export type GuestConvertInput = z.infer<typeof guestConvertSchema>;

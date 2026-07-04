import { z } from "zod";

export const updateProfileSchema = z
  .object({
    name: z.string().min(2).max(50).optional(),
    company: z.string().min(2).max(100).optional(),
    resumeUrl: z.string().url("Invalid resume URL").optional(),
  })
  .refine((data) => Object.values(data).some(Boolean), {
    message: "At least one field is required",
  });

export const requestPasswordOtpSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
});

export const updatePasswordSchema = z.object({
  otp: z.string().length(6, "OTP must be 6 digits"),
  newPassword: z.string().min(8).max(64),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type RequestPasswordOtpInput = z.infer<typeof requestPasswordOtpSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;

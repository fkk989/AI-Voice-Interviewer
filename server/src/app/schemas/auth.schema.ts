import { Role } from "@shared/constants";
import { z } from "zod";

export const candidateSignupSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.email(),
  password: z.string().min(8).max(64),
});

export const companySignupSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.email(),
  password: z.string().min(8).max(64),
  company: z.string().min(2).max(100),
});

export const verifyEmailSchema = z.object({});

export const resendVerificationSchema = z.object({
  email: z.email(),
});

export const signinSchema = z.object({
  email: z.email(),
  password: z.string().min(1, "Password is required"),
});

export const acceptInviteSchema = z.object({
  token: z.string().min(1),
  name: z.string().min(2).max(50).optional(),
  password: z.string().min(8).max(64).optional(),
});

export const inviteTokenParamsSchema = z.object({
  token: z.string().min(1),
});

export const forgotPasswordRequestSchema = z.object({
  email: z.email(),
});

export const forgotPasswordSchema = z.object({
  email: z.email(),
  otp: z.string().length(6),
  newPassword: z.string().min(8).max(64),
});

export type SigninInput = z.infer<typeof signinSchema>;
export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>;
export type CandidateInput = z.infer<typeof candidateSignupSchema>;
export type CompanyInput = z.infer<typeof companySignupSchema>;
export type SignupPayload =
  | (CandidateInput & { role: Role.CANDIDATE })
  | (CompanyInput & { role: Role.COMPANY_ADMIN });
export type ForgotPasswordRequestInput = z.infer<
  typeof forgotPasswordRequestSchema
>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

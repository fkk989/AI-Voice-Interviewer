import { z } from "zod";
import { Role } from "@shared/constants";

export const userQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
  role: z.enum(Role).optional(),
});

export const companyQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
  isActive: z.coerce.boolean().optional(),
});

export const adminParamsSchema = z.object({
  id: z.string().min(1),
});

export type UserQueryInput = z.infer<typeof userQuerySchema>;
export type CompanyQueryInput = z.infer<typeof companyQuerySchema>;

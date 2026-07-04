import type { Role } from "@/constants/roles";

export interface AdminUser {
  _id: string;
  email: string;
  role: Role;
  isVerified: boolean;
  isBanned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCompany {
  _id: string;
  name: string;
  slug: string;
  ownerId: { _id: string; email: string; role?: string };
  isActive: boolean;
  industry?: string | null;
  size?: string | null;
  website?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalUsers: number;
  totalCompanies: number;
  totalJobs: number;
  usersByRole: Record<string, number>;
}

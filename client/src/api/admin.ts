// src/api/admin.ts
import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type { AdminUser, AdminCompany, AdminStats } from "@/types/admin";
import type { Company } from "@/types/company";

export interface AdminUsersParams {
  page?: number;
  limit?: number;
  role?: string;
}

export interface AdminCompaniesParams {
  page?: number;
  limit?: number;
  isActive?: boolean;
}

export const adminApi = {
  stats: () => apiClient.get<ApiResponse<AdminStats>>("/api/admin/stats"),

  users: (params: AdminUsersParams) =>
    apiClient.get<PaginatedResponse<{ users: AdminUser[] }>>(
      "/api/admin/users",
      { params },
    ),

  userById: (id: string) =>
    apiClient.get<ApiResponse<{ user: AdminUser }>>(`/api/admin/users/${id}`),

  deleteUser: (id: string) =>
    apiClient.delete<{ success: boolean; message: string }>(
      `/api/admin/users/${id}`,
    ),

  toggleUserBan: (id: string) =>
    apiClient.patch<ApiResponse<{ user: AdminUser }>>(
      `/api/admin/users/${id}/ban`,
    ),

  companies: (params: AdminCompaniesParams) =>
    apiClient.get<PaginatedResponse<{ companies: AdminCompany[] }>>(
      "/api/admin/companies",
      { params },
    ),

  companyById: (id: string) =>
    apiClient.get<ApiResponse<{ company: AdminCompany; jobCount: number }>>(
      `/api/admin/companies/${id}`,
    ),

  toggleCompanyBan: (id: string) =>
    apiClient.patch<ApiResponse<{ company: Company }>>(
      `/api/admin/companies/${id}/ban`,
    ),
};

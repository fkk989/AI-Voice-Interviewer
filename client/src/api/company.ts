import { apiClient } from './client'
import type { ApiResponse, PaginatedResponse } from '@/types/api'
import type { Company, CompanyStats } from '@/types/company'
import type { CompanyInput, InviteRecruiterInput } from '@/lib/validations/company.schema'
import type { RecruiterProfile } from '@/types/user'
import type { InterviewSession } from '@/types/interview'


export const companyApi = {
  list: () =>
    apiClient.get<ApiResponse<{ companies: Company[] }>>('/api/company'),

  get: (id: string) =>
    apiClient.get<ApiResponse<{ company: Company }>>(`/api/company/${id}`),

  create: (data: CompanyInput) =>
    apiClient.post<ApiResponse<{ company: Company }>>('/api/company', data),

  update: (id: string, data: Partial<CompanyInput>) =>
    apiClient.patch<ApiResponse<{ company: Company }>>(`/api/company/${id}`, data),

  invite: (id: string, data: InviteRecruiterInput) =>
    apiClient.post<{ success: boolean; message: string }>(
      `/api/company/${id}/invite`,
      data,
    ),

  recruiters: (id: string, params?: { page?: number; limit?: number }) =>
    apiClient.get<PaginatedResponse<{ recruiters: RecruiterProfile[] }>>(
      `/api/company/${id}/recruiters`,
      { params },
    ),

  removeRecruiter: (id: string, rid: string) =>
    apiClient.delete<{ success: boolean }>(`/api/company/${id}/recruiters/${rid}`),

  candidates: (id: string, params?: { page?: number; limit?: number; status?: string }) =>
    apiClient.get<PaginatedResponse<{ sessions: InterviewSession[] }>>(
      `/api/company/${id}/candidates`,
      { params },
    ),

  stats: (id: string) =>
    apiClient.get<ApiResponse<CompanyStats>>(`/api/company/${id}/stats`),
}
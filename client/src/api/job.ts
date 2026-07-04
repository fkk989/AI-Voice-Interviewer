import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse } from "@/types/api";
import type { Job, JobFilters } from "@/types/job";
import type { JobInput } from "@/lib/validations/job.schema";

export const jobApi = {
  list: (params: JobFilters) =>
    apiClient.get<PaginatedResponse<{ jobs: Job[] }>>("/api/job", { params }),

  get: (id: string) =>
    apiClient.get<ApiResponse<{ job: Job }>>(`/api/job/${id}`),

  create: (data: JobInput) =>
    apiClient.post<ApiResponse<{ job: Job }>>("/api/job", {
      ...data,
      topicsToCover: data.topicsToCover
        ? data.topicsToCover
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
      mustAskTopics: data.mustAskTopics
        ? data.mustAskTopics
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
    }),

  update: (id: string, data: Partial<JobInput>) =>
    apiClient.patch<ApiResponse<{ job: Job }>>(`/api/job/${id}`, {
      ...data,
      topicsToCover: data.topicsToCover
        ? data.topicsToCover
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
      mustAskTopics: data.mustAskTopics
        ? data.mustAskTopics
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
    }),

  toggleActive: (id: string) =>
    apiClient.patch<ApiResponse<{ job: Job }>>(`/api/job/${id}/toggle-active`),

  delete: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/api/job/${id}`),
};

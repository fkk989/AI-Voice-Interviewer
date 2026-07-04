import { apiClient } from "./client";
import type { ApiResponse } from "@/types/api";
import type { ProctoringViolation } from "@/types/proctoring";

export const proctoringApi = {
  recordEvent: (sessionId: string, violation: ProctoringViolation) =>
    apiClient.post<ApiResponse<{ event: ProctoringViolation }>>(
      `/api/proctoring/${sessionId}/event`,
      {
        type: violation.type,
        timestamp: violation.timestamp,
        count: violation.count,
      },
    ),

  getSessionEvents: (sessionId: string) =>
    apiClient.get(`/api/proctoring/${sessionId}/events`),
};

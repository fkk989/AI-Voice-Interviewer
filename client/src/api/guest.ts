import { apiClient } from "./client";
import type { ApiResponse } from "@/types/api";
import type { GuestAuthResponse } from "@/types/auth";
import type { GuestResults } from "@/types/guest";
import type {
  GuestStartInput,
  GuestConvertInput,
} from "@/lib/validations/guest.schema";

export const guestApi = {
  start: (data: GuestStartInput) =>
    apiClient.post<{ success: boolean; message: string }>(
      "/api/guest/start",
      data,
    ),

  verify: (token: string) =>
    apiClient.get<GuestAuthResponse>(`/api/guest/verify/${token}`),

  results: (token: string) =>
    apiClient.get<ApiResponse<GuestResults>>(`/api/guest/results/${token}`),

  convert: (data: GuestConvertInput) =>
    apiClient.post<{ success: boolean; message: string }>(
      "/api/guest/convert",
      data,
    ),
};

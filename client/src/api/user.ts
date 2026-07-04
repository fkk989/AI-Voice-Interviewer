import { apiClient } from "./client";
import type { ApiResponse } from "@/types/api";
import type { Profile } from "@/types/user";
import type {
  RequestOtpInput,
  ChangePasswordInput,
  UpdateProfileInput,
} from "@/lib/validations/user.schema";

export const userApi = {
  getProfile: () =>
    apiClient.get<ApiResponse<{ profile: Profile }>>("/api/user/profile"),

  updateProfile: (data: UpdateProfileInput) =>
    apiClient.patch<ApiResponse<{ profile: Profile }>>(
      "/api/user/profile",
      data,
    ),

  requestOtp: (data: RequestOtpInput) =>
    apiClient.post<{ success: boolean; message: string }>(
      "/api/user/password/request-otp",
      data,
    ),

  changePassword: (data: Pick<ChangePasswordInput, "otp" | "newPassword">) =>
    apiClient.patch<{ success: boolean; message: string }>(
      "/api/user/reset-password",
      data,
    ),
};

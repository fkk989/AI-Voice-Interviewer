import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { userApi } from "@/api/user";
import { getErrorMessage } from "@/lib/error";
import type {
  ChangePasswordInput,
  RequestOtpInput,
  UpdateProfileInput,
} from "@/lib/validations/user.schema";

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: () => userApi.getProfile(),
    select: (res) => res.data.data.profile,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateProfileInput) => userApi.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile updated");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useRequestOtp() {
  return useMutation({
    mutationFn: (data: RequestOtpInput) => userApi.requestOtp(data),
    onSuccess: () => toast.success("OTP sent to your email"),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: Pick<ChangePasswordInput, "otp" | "newPassword">) =>
      userApi.changePassword(data),
    onSuccess: () => toast.success("Password changed successfully"),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

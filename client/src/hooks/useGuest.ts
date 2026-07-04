import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { guestApi } from "@/api/guest";
import { ROUTES } from "@/constants/routes";
import { getErrorMessage } from "@/lib/error";
import { useAuthStore } from "@/stores/auth.store";
import type {
  GuestConvertInput,
  GuestStartInput,
} from "@/lib/validations/guest.schema";

export function useGuestStart() {
  return useMutation({
    mutationFn: (data: GuestStartInput) => guestApi.start(data),
    onSuccess: () => toast.success("Check your email for a verification link"),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useGuestVerify(token: string) {
  return useQuery({
    queryKey: ["guest-verify", token],
    queryFn: () => guestApi.verify(token),
    select: (res) => res.data.data,
    enabled: !!token,
    retry: false,
  });
}

export function useGuestResults(token: string) {
  return useQuery({
    queryKey: ["guest-results", token],
    queryFn: () => guestApi.results(token),
    select: (res) => res.data.data,
    enabled: !!token,
  });
}

export function useGuestConvert() {
  const navigate = useNavigate();
  const clearAuth = useAuthStore((s) => s.clearAuth);

  return useMutation({
    mutationFn: (data: GuestConvertInput) => guestApi.convert(data),
    onSuccess: () => {
      toast.success("Account created! Please sign in.");
      clearAuth();
      navigate(ROUTES.LOGIN);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

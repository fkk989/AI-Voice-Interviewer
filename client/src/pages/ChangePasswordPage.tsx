import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import { useChangePassword, useRequestOtp } from "@/hooks/useUser";
import {
  changePasswordSchema,
  requestOtpSchema,
  type ChangePasswordInput,
  type RequestOtpInput,
} from "@/lib/validations/user.schema";

export function ChangePasswordPage() {
  const [otpSent, setOtpSent] = useState(false);
  const requestOtp = useRequestOtp();
  const changePassword = useChangePassword();

  const otpForm = useForm<RequestOtpInput>({
    resolver: zodResolver(requestOtpSchema),
  });
  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onRequestOtp = async (data: RequestOtpInput) => {
    await requestOtp.mutateAsync(data);
    setOtpSent(true);
  };

  const onChangePassword = async (data: ChangePasswordInput) => {
    await changePassword.mutateAsync({
      otp: data.otp,
      newPassword: data.newPassword,
    });
    setOtpSent(false);
    passwordForm.reset();
    otpForm.reset();
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Change password</h1>
        <p className="mt-1 text-sm text-white/50">
          {otpSent
            ? "Enter the OTP sent to your email and your new password"
            : "Verify your current password to receive an OTP"}
        </p>
      </div>

      {!otpSent ? (
        <form
          onSubmit={otpForm.handleSubmit(onRequestOtp)}
          className="space-y-4"
        >
          <FormField
            label="Current password"
            name="currentPassword"
            type="password"
            register={otpForm.register}
            error={otpForm.formState.errors.currentPassword}
          />
          <Button type="submit" disabled={requestOtp.isPending}>
            {requestOtp.isPending ? "Sending..." : "Send OTP"}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={passwordForm.handleSubmit(onChangePassword)}
          className="space-y-4"
        >
          <FormField
            label="OTP"
            name="otp"
            register={passwordForm.register}
            error={passwordForm.formState.errors.otp}
            placeholder="6-digit code"
            maxLength={6}
          />
          <FormField
            label="New password"
            name="newPassword"
            type="password"
            register={passwordForm.register}
            error={passwordForm.formState.errors.newPassword}
          />
          <FormField
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            register={passwordForm.register}
            error={passwordForm.formState.errors.confirmPassword}
          />
          <div className="flex gap-3">
            <Button type="submit" disabled={changePassword.isPending}>
              {changePassword.isPending ? "Changing..." : "Change password"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOtpSent(false)}
            >
              Back
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

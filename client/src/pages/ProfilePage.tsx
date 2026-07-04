import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/auth/FormField";
import { PageLoader } from "@/components/layout/PageLoader";
import { ProfileField } from "@/components/profile/ProfileField";
import { ResumeSection } from "@/components/profile/ResumeSection";
import { Button } from "@/components/ui/button";
import { ROLES, type Role } from "@/constants/roles";
import { useProfile, useUpdateProfile } from "@/hooks/useUser";
import {
  updateProfileSchema,
  type UpdateProfileInput,
} from "@/lib/validations/user.schema";
import { useAuthStore } from "@/stores/auth.store";
import type { CandidateProfile } from "@/types/user";

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const role = user?.role as Role | undefined;

  const { data: profile, isPending } = useProfile();
  const updateProfile = useUpdateProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
  });

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name,
        resumeUrl:
          role === ROLES.CANDIDATE
            ? ((profile as CandidateProfile).resumeUrl ?? "")
            : undefined,
      });
    }
  }, [profile, role, reset]);

  if (isPending) return <PageLoader />;
  if (!profile)
    return <p className="text-sm text-red-400">Failed to load profile.</p>;

  const onSubmit = (data: UpdateProfileInput) => updateProfile.mutate(data);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Profile</h1>
        <p className="mt-1 text-sm text-white/50">
          Manage your account information
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <ProfileField label="Email" value={profile.email} />
        <ProfileField label="Role" value={role.split("_").join(" ") ?? "—"} />
        {role === ROLES.CANDIDATE && (
          <ProfileField
            label="Interviews completed"
            value={(profile as CandidateProfile).interviewCount}
          />
        )}
      </div>

      {role === ROLES.CANDIDATE && (
        <ResumeSection profile={profile as CandidateProfile} />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          label="Full name"
          name="name"
          register={register}
          error={errors.name}
        />

        {role === ROLES.CANDIDATE && (
          <FormField
            label="Resume URL"
            name="resumeUrl"
            register={register}
            error={errors.resumeUrl}
            placeholder="https://example.com/resume.pdf"
          />
        )}

        <Button type="submit" disabled={updateProfile.isPending}>
          {updateProfile.isPending ? "Saving..." : "Save changes"}
        </Button>
      </form>
    </div>
  );
}

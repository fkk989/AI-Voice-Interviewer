import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { FormField } from "@/components/auth/FormField";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/Lable";
import { DIFFICULTY_LEVELS, EXPERIENCE_LEVELS } from "@/constants/job";
import { ROUTES } from "@/constants/routes";
import { useMyCompanies } from "@/hooks/useCompany";
import { useCreateJob, useUpdateJob } from "@/hooks/useJobs";
import { jobSchema, type JobInput } from "@/lib/validations/job.schema";
import type { Job } from "@/types/job";
import { AppSelect } from "../common/AppSelect";

interface JobFormProps {
  job?: Job;
}

export function JobForm({ job }: JobFormProps) {
  const navigate = useNavigate();
  const isEdit = !!job;
  const { data: companies = [], isPending: companiesLoading } =
    useMyCompanies();
  const createJob = useCreateJob();
  const updateJob = useUpdateJob(job?._id ?? "");

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
    watch,
  } = useForm<JobInput>({
    resolver: zodResolver(jobSchema),
  });

  // auto-select if only one company
  useEffect(() => {
    if (isEdit && job) {
      reset({
        ...job,
        topicsToCover: job.topicsToCover?.join(", "),
        mustAskTopics: job.mustAskTopics?.join(", "),
      });
    } else if (!isEdit && companies.length === 1) {
      setValue("companyId", companies[0]._id);
    }
  }, [isEdit, job, companies, reset, setValue]);

  const onSubmit: SubmitHandler<JobInput> = async (data: JobInput) => {
    if (isEdit) {
      await updateJob.mutateAsync(data);
      navigate(ROUTES.JOB.replace(":id", job._id));
    } else {
      const res = await createJob.mutateAsync(data);
      navigate(ROUTES.JOB.replace(":id", res.data.data.job._id));
    }
  };

  const isPending = createJob.isPending || updateJob.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <FormField
        label="Job title"
        name="title"
        register={register}
        error={errors.title}
        placeholder="e.g. Senior React Developer"
      />
      <FormField
        label="Role"
        name="role"
        register={register}
        error={errors.role}
        placeholder="e.g. Frontend Engineer"
      />

      {/* Company select */}
      <div className="space-y-1.5">
        <Label htmlFor="companyId">Company</Label>

        <AppSelect
          defaultValue={isEdit ? job.companyId : ""}
          id="companyId"
          {...register("companyId")}
          placeholder="Select a company"
        >
          {companies.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </AppSelect>

        {errors.companyId && (
          <p className="text-xs text-red-400">{errors.companyId.message}</p>
        )}
      </div>

      {/* Difficulty + Experience */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="difficulty">Difficulty</Label>
          <AppSelect
            id="difficulty"
            {...register("difficulty")}
            placeholder="Select difficulty"
          >
            {DIFFICULTY_LEVELS.map((difficulty) => (
              <option key={difficulty} value={difficulty}>
                {difficulty[0].toUpperCase() + difficulty.slice(1)}
              </option>
            ))}
          </AppSelect>
          {errors.difficulty && (
            <p className="text-xs text-red-400">{errors.difficulty.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="experienceLevel">Experience level</Label>
          <AppSelect
            id="experienceLevel"
            {...register("experienceLevel")}
            placeholder="Select level"
          >
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level[0].toUpperCase() + level.slice(1)}
              </option>
            ))}
          </AppSelect>
          {errors.experienceLevel && (
            <p className="text-xs text-red-400">
              {errors.experienceLevel.message}
            </p>
          )}
        </div>
      </div>

      {/* Duration + Max questions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Duration (minutes)"
          name="interviewDurationMinutes"
          type="number"
          register={register}
          registerOptions={{
            setValueAs: (value) => (value === "" ? undefined : Number(value)),
          }}
          error={errors.interviewDurationMinutes}
          placeholder="e.g. 30"
        />
        <FormField
          label="Max questions"
          name="maxQuestions"
          type="number"
          register={register}
          registerOptions={{
            setValueAs: (value) => (value === "" ? undefined : Number(value)),
          }}
          error={errors.maxQuestions}
          placeholder="e.g. 10"
        />
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          {...register("description")}
          rows={4}
          placeholder="Describe the role and what the interview covers..."
          className="flex w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        />
        {errors.description && (
          <p className="text-xs text-red-400">{errors.description.message}</p>
        )}
      </div>

      {/* Topics */}
      <FormField
        label="Topics to cover (comma separated)"
        name="topicsToCover"
        register={register}
        error={errors.topicsToCover}
        placeholder="e.g. React, TypeScript, System Design"
      />
      <FormField
        label="Must-ask topics (comma separated)"
        name="mustAskTopics"
        register={register}
        error={errors.mustAskTopics}
        placeholder="e.g. React hooks, REST APIs"
      />

      {/* System prompt */}
      <div className="space-y-1.5">
        <Label htmlFor="systemPrompt">
          System prompt{" "}
          <span className="text-white/40">(optional, advanced)</span>
        </Label>
        <textarea
          id="systemPrompt"
          {...register("systemPrompt")}
          rows={3}
          placeholder="Custom AI interviewer instructions..."
          className="flex w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isPending}>
          {isPending
            ? isEdit
              ? "Saving..."
              : "Creating..."
            : isEdit
              ? "Save changes"
              : "Submit"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate(-1)}
          disabled={isPending}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

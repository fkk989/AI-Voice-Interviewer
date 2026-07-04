import { PageLoader } from "@/components/layout/PageLoader";
import { JobForm } from "@/components/jobs/JobForm";
import { useJob } from "@/hooks/useJobs";
import { useParams } from "react-router-dom";

export function JobFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const { data: job, isPending } = useJob(id ?? "");

  if (isEdit && isPending) return <PageLoader />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">
          {isEdit ? "Edit job" : "Post job"}
        </h1>
        <p className="mt-1 text-sm text-white/50">
          {isEdit ? "Update job details" : "Post a new interview role"}
        </p>
      </div>
      <JobForm job={isEdit ? job : undefined} />
    </div>
  );
}

import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

import { JobsManageTable } from "@/components/jobs/JobsManageTable";
import { PageLoader } from "@/components/layout/PageLoader";
import { Button } from "@/components/ui/button";
import { can } from "@/constants/permissions";
import type { Role } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";
import { useDeleteJob, useJobsList, useToggleJobActive } from "@/hooks/useJobs";
import { useAuthStore } from "@/stores/auth.store";
import type { Job } from "@/types/job";
import { AppPagination } from "@/components/common/AppPagination";

export function JobsManagePage() {
  const navigate = useNavigate();

  const user = useAuthStore((s) => s.user);
  const role = user?.role as Role | undefined;

  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
  });

  const { data, isPending, isError } = useJobsList(filters);

  const toggleActive = useToggleJobActive();
  const deleteJob = useDeleteJob();

  const canEdit = !!role && can(role, "job", "update");
  const canDelete = !!role && can(role, "job", "delete");

  const handleDelete = async (job: Job) => {
    if (!confirm(`Delete "${job.title}"? This cannot be undone.`)) {
      return;
    }

    await deleteJob.mutateAsync(job._id);
  };

  if (isPending) {
    return <PageLoader />;
  }

  if (isError || !data) {
    return <p className="text-sm text-red-400">Failed to load jobs.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold">Manage Jobs</h1>
          <p className="text-white/50">{data.pagination.total} total jobs</p>
        </div>

        {canEdit && (
          <Button onClick={() => navigate(ROUTES.JOB_CREATE)}>
            <Plus className="mr-2 h-4 w-4" />
            Create job
          </Button>
        )}
      </div>

      {data.jobs.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/3 py-16 text-center">
          <p className="text-sm text-white/50">No jobs found.</p>

          {canEdit && (
            <Button
              className="mt-4"
              variant="secondary"
              onClick={() => navigate(ROUTES.JOB_CREATE)}
            >
              Create your first job
            </Button>
          )}
        </div>
      ) : (
        <>
          <JobsManageTable
            jobs={data.jobs}
            canEdit={canEdit}
            canDelete={canDelete}
            isToggling={toggleActive.isPending}
            isDeleting={deleteJob.isPending}
            onView={(job) => navigate(ROUTES.JOB.replace(":id", job._id))}
            onEdit={(job) => navigate(ROUTES.JOB_EDIT.replace(":id", job._id))}
            onToggle={(job) => toggleActive.mutate(job._id)}
            onDelete={handleDelete}
          />

          <AppPagination
            page={data.pagination.page}
            totalPages={data.pagination.totalPages}
            onPageChange={(page) =>
              setFilters((prev) => ({
                ...prev,
                page,
              }))
            }
          />
        </>
      )}
    </div>
  );
}

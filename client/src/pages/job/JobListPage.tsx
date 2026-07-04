import { useState } from "react";

import { JobCard } from "@/components/jobs/JobCard";
import { JobFiltersBar } from "@/components/jobs/JobFilters";
import { PageLoader } from "@/components/layout/PageLoader";
import { AppPagination } from "@/components/common/AppPagination";

import { useJobsList } from "@/hooks/useJobs";
import type { JobFilters } from "@/types/job";

export function JobsListPage() {
  const [filters, setFilters] = useState<JobFilters>({
    page: 1,
    limit: 12,
    isActive: true,
  });

  const { data, isPending, isError } = useJobsList(filters);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Jobs</h1>
        <p className="text-muted-foreground">Browse open interview roles</p>
      </div>

      <JobFiltersBar filters={filters} onChange={setFilters} />

      {isPending && <PageLoader />}

      {isError && (
        <p className="text-sm text-destructive">Failed to load jobs.</p>
      )}

      {data && data.jobs.length === 0 && (
        <p className="text-sm text-muted-foreground">No jobs found.</p>
      )}

      {data && data.jobs.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}

      {data && data.jobs.length > 0 && (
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
      )}
    </div>
  );
}

import { Briefcase, Clock, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import type { Job } from "@/types/job";

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  return (
    <Link
      to={ROUTES.JOB.replace(":id", job._id)}
      className="block rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-violet-500/40 hover:bg-white/[0.05]"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-medium text-white">{job.title}</h3>
        {!job.isActive && (
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white/50">
            Inactive
          </span>
        )}
      </div>
      <p className="mt-1 line-clamp-2 text-sm text-white/50">
        {job.description}
      </p>
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-white/40">
        <span className="flex items-center gap-1">
          <Briefcase className="h-3.5 w-3.5" /> {job.role}
        </span>
        <span className="flex items-center gap-1">
          <TrendingUp className="h-3.5 w-3.5" /> {job.experienceLevel} ·{" "}
          {job.difficulty}
        </span>
        {job.interviewDurationMinutes && (
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {job.interviewDurationMinutes} min
          </span>
        )}
      </div>
    </Link>
  );
}

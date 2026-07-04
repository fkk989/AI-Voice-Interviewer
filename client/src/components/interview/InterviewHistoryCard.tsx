import { format } from "date-fns";

import { InterviewStatusBadge } from "./InterviewStatusBadge";

import type { InterviewSession } from "@/types/interview";

interface Props {
  interview: InterviewSession;
}

export function InterviewHistoryCard({
  interview,
}: Props) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-medium text-white">
            {interview.jobId.title}
          </h3>

          <p className="mt-1 text-sm text-white/50">
            {interview.jobId.role}
          </p>

          <p className="mt-2 text-xs text-white/40">
            {format(
              new Date(interview.createdAt),
              "dd MMM yyyy",
            )}
          </p>
        </div>

        <InterviewStatusBadge
          status={interview.status}
        />
      </div>
    </div>
  );
}
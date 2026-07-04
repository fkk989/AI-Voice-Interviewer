import { Badge } from "@/components/ui/badge";

import type { InterviewStatus } from "@/types/interview";

interface Props {
  status: InterviewStatus;
}

const statusStyles: Record<InterviewStatus, string> = {
  PENDING: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
  ONGOING: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  COMPLETED: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  RESULTS_REQUESTED: "border-violet-500/20 bg-violet-500/10 text-violet-400",
  EVALUATED: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  ABANDONED: "border-red-500/20 bg-red-500/10 text-red-400",
  CANCELLED: "border-red-500/20 bg-red-500/10 text-red-400",
};

export function InterviewStatusBadge({ status }: Props) {
  return (
    <Badge variant="outline" className={statusStyles[status]}>
      {status.replaceAll("_", " ")}
    </Badge>
  );
}

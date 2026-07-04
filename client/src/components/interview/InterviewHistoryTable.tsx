import { format } from "date-fns";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { InterviewStatusBadge } from "./InterviewStatusBadge";

import type { InterviewSession } from "@/types/interview";

interface Props {
  interviews: InterviewSession[];
}

export function InterviewHistoryTable({ interviews }: Props) {
  return (
    <div className="hidden overflow-hidden rounded-xl border border-white/10 md:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Job</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Questions</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {interviews.map((interview) => (
            <TableRow key={interview._id}>
              <TableCell>{interview.jobId.title}</TableCell>

              <TableCell>
                <InterviewStatusBadge status={interview.status} />
              </TableCell>

              <TableCell>{interview.questionCount}</TableCell>

              <TableCell>
                {format(new Date(interview.createdAt), "dd MMM yyyy")}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

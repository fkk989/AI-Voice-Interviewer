import { Edit, Power, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Job } from "@/types/job";

interface JobsManageTableProps {
  jobs: Job[];
  canEdit: boolean;
  canDelete: boolean;
  isToggling: boolean;
  isDeleting: boolean;
  onView: (job: Job) => void;
  onEdit: (job: Job) => void;
  onToggle: (job: Job) => void;
  onDelete: (job: Job) => void;
}

export function JobsManageTable({
  jobs,
  canEdit,
  canDelete,
  isToggling,
  isDeleting,
  onView,
  onEdit,
  onToggle,
  onDelete,
}: JobsManageTableProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03]">
      <Table>
        <TableHeader>
          <TableRow className="border-white/10 hover:bg-transparent">
            <TableHead className="text-white/60">Title</TableHead>
            <TableHead className="text-white/60">Difficulty</TableHead>
            <TableHead className="text-white/60">Experience</TableHead>
            <TableHead className="text-white/60">Status</TableHead>
            <TableHead className="text-right text-white/60">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {jobs.map((job) => (
            <TableRow
              key={job._id}
              className="cursor-pointer border-white/10 hover:bg-white/5"
              onClick={() => onView(job)}
            >
              <TableCell>
                <div>
                  <p className="font-medium text-white">{job.title}</p>
                  <p className="text-xs text-white/40">{job.role}</p>
                </div>
              </TableCell>

              <TableCell className="capitalize text-white/60">
                {job.difficulty}
              </TableCell>

              <TableCell className="capitalize text-white/60">
                {job.experienceLevel}
              </TableCell>

              <TableCell>
                <Badge variant={job.isActive ? "default" : "outline"}>
                  {job.isActive ? "Active" : "Inactive"}
                </Badge>
              </TableCell>

              <TableCell
                className="text-right"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-end gap-2">
                  {canEdit && (
                    <>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onEdit(job)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>

                      <Button
                        size="icon"
                        variant="ghost"
                        disabled={isToggling}
                        onClick={() => onToggle(job)}
                      >
                        <Power
                          className={
                            job.isActive
                              ? "h-4 w-4 text-emerald-400"
                              : "h-4 w-4 text-white/40"
                          }
                        />
                      </Button>
                    </>
                  )}

                  {canDelete && (
                    <Button
                      size="icon"
                      variant="ghost"
                      disabled={isDeleting}
                      onClick={() => onDelete(job)}
                    >
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
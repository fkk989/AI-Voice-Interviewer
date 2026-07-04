import { FileText } from "lucide-react";
import type { CandidateProfile } from "@/types/user";

interface ResumeSectionProps {
  profile: CandidateProfile;
}

export function ResumeSection({ profile }: ResumeSectionProps) {
  const { resumeUrl, extractedResumeData } = profile;

  return (
    <div className="rounded-xl border border-white/10 bg-white/3 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-white/80">Resume</h2>
        {resumeUrl ? (
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-violet-400 hover:underline"
          >
            <FileText className="h-3.5 w-3.5" /> View resume
          </a>
        ) : (
          <span className="text-xs text-white/40">Not uploaded</span>
        )}
      </div>

      {extractedResumeData && extractedResumeData.summary && (
        <p className="mt-3 text-sm text-white/60">
          {extractedResumeData.summary}
        </p>
      )}

      {!!extractedResumeData?.skills?.length && (
        <div className="mt-3">
          <p className="mb-1.5 text-xs text-white/40">Skills</p>
          <div className="flex flex-wrap gap-2">
            {extractedResumeData.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/60"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {extractedResumeData?.yearsOfExperience > 0 && (
        <p className="mt-3 text-xs text-white/50">
          {extractedResumeData.yearsOfExperience} years of experience
        </p>
      )}

      {!resumeUrl && (
        <p className="mt-3 text-xs text-white/40">
          Resume upload coming soon — paste a link below for now.
        </p>
      )}
    </div>
  );
}

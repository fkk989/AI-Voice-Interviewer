import { Job } from "bullmq";
import { createWorker } from "@clients/queue";
import { EmailService } from "@app/services/email.service";
import { EmailJobPayload, JOB_NAMES, QUEUE_NAMES } from "@shared/queue-jobs";

const emailService = new EmailService();

export function startEmailWorker() {
  const emailWorker = createWorker<EmailJobPayload>(
    QUEUE_NAMES.email,
    async (job: Job<EmailJobPayload>) => {
      switch (job.data.jobName) {
        case JOB_NAMES.sendVerificationEmail:
          await emailService.sendVerificationEmail({
            email: job.data.email,
            token: job.data.token,
          });
          break;

        case JOB_NAMES.sendOtpEmail:
          await emailService.sendOtpEmail({
            email: job.data.email,
            otp: job.data.otp,
          });
          break;

        case JOB_NAMES.sendInviteEmail:
          await emailService.sendInviteEmail({
            email: job.data.email,
            token: job.data.token,
            companyName: job.data.companyName,
          });
          break;

        case JOB_NAMES.sendGuestMagicLinkEmail:
          await emailService.sendGuestMagicLinkEmail({
            email: job.data.email,
            name: job.data.name,
            token: job.data.token,
            jobId: job.data.jobId,
          });
          break;

        case JOB_NAMES.sendResultsEmail:
          await emailService.sendResultsEmail({
            email: job.data.email,
            name: job.data.name,
            sessionId: job.data.sessionId,
            jobTitle: job.data.jobTitle,
            isGuest: job.data.isGuest,
            resultsToken: job.data.resultsToken,
          });
          break;

        case JOB_NAMES.sendSessionAbandonedEmail:
          await emailService.sendSessionAbandonedEmail({
            email: job.data.email,
            name: job.data.name,
          });
          break;

        default:
          throw new Error(`Unknown email job: ${(job.data as any).name}`);
      }
    },
  );

  emailWorker.on("completed", (job) =>
    console.log(`✅ [email queue] ${job.data.jobName} sent jobId=${job.id}`),
  );

  emailWorker.on("failed", (job, err) =>
    console.error(
      `❌ [email queue] ${job?.data.jobName} failed jobId=${job?.id}:`,
      err,
    ),
  );

  return emailWorker;
}

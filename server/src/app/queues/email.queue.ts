import { createQueue } from "@clients/queue";
import {
  EmailJobPayload,
  JOB_NAMES,
  QUEUE_NAMES,
  SendVerificationEmailPayload,
  SendOtpEmailPayload,
  SendInviteEmailPayload,
  SendGuestMagicLinkEmailPayload,
  SendResultsEmailPayload,
  SendSessionAbandonedEmailPayload,
} from "@shared/queue-jobs";

const RETRY_OPTIONS = {
  attempts: 3,
  backoff: { type: "exponential" as const, delay: 2000 },
};

export const emailBullQueue = createQueue<EmailJobPayload>(QUEUE_NAMES.email);

export const emailQueue = {
  sendVerificationEmail: (payload: SendVerificationEmailPayload) =>
    emailBullQueue.add(
      JOB_NAMES.sendVerificationEmail,
      {
        ...payload,
        jobName: JOB_NAMES.sendVerificationEmail,
      },
      RETRY_OPTIONS,
    ),

  sendOtpEmail: (payload: SendOtpEmailPayload) =>
    emailBullQueue.add(
      JOB_NAMES.sendOtpEmail,
      {
        ...payload,
        jobName: JOB_NAMES.sendOtpEmail,
      },
      RETRY_OPTIONS,
    ),

  sendInviteEmail: (payload: SendInviteEmailPayload) =>
    emailBullQueue.add(
      JOB_NAMES.sendInviteEmail,
      {
        ...payload,
        jobName: JOB_NAMES.sendInviteEmail,
      },
      RETRY_OPTIONS,
    ),

  sendGuestMagicLinkEmail: (payload: SendGuestMagicLinkEmailPayload) =>
    emailBullQueue.add(
      JOB_NAMES.sendGuestMagicLinkEmail,
      {
        ...payload,
        jobName:JOB_NAMES.sendGuestMagicLinkEmail,
      },
      RETRY_OPTIONS,
    ),

  sendResultsEmail: (payload: SendResultsEmailPayload) =>
    emailBullQueue.add(
      JOB_NAMES.sendResultsEmail,
      {
          ...payload,
          jobName: JOB_NAMES.sendResultsEmail,
      },
      RETRY_OPTIONS,
    ),

  sendSessionAbandonedEmail: (payload: SendSessionAbandonedEmailPayload) =>
    emailBullQueue.add(
      JOB_NAMES.sendSessionAbandonedEmail,
      {
          ...payload,
          jobName: JOB_NAMES.sendSessionAbandonedEmail,
      },
      RETRY_OPTIONS,
    ),
};

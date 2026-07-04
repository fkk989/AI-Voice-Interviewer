import { createQueue } from "@clients/queue";
import {
  InterviewJobPayload,
  JOB_NAMES,
  QUEUE_NAMES,
  SaveMessagePayload,
  SaveEvaluationPayload,
  UpdateSessionPayload,
  UpdateSummaryPayload,
  FinalEvaluationPayload,
  SendResultsEmailPayload,
} from "@shared/queue-jobs";

export const interviewBullQueue = createQueue<InterviewJobPayload>(
  QUEUE_NAMES.interview,
);

export const interviewQueue = {
  saveMessage: (payload: SaveMessagePayload) =>
    interviewBullQueue.add(JOB_NAMES.saveMessage, {
      ...payload,
      jobName: JOB_NAMES.saveMessage,
    }),

  saveEvaluation: (payload: SaveEvaluationPayload) =>
    interviewBullQueue.add(JOB_NAMES.saveEvaluation, {
      ...payload,
      jobName: JOB_NAMES.saveEvaluation,
    }),

  updateSession: (payload: UpdateSessionPayload) =>
    interviewBullQueue.add(JOB_NAMES.updateSession, {
      ...payload,
      jobName: JOB_NAMES.updateSession,
    }),

  updateSummary: (payload: UpdateSummaryPayload) =>
    interviewBullQueue.add(JOB_NAMES.updateSummary, {
      ...payload,
      jobName: JOB_NAMES.updateSummary,
    }),

  finalEvaluation: (payload: FinalEvaluationPayload) =>
    interviewBullQueue.add(
      JOB_NAMES.finalEvaluation,
      {
        ...payload,
        jobName: JOB_NAMES.finalEvaluation,
      },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 2000,
        },
      },
    ),

  sendResultsEmail: (payload: SendResultsEmailPayload) =>
    interviewBullQueue.add(
      JOB_NAMES.sendResultsEmail,
      {
        ...payload,
        jobName: JOB_NAMES.sendResultsEmail,
      },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 1000,
        },
      },
    ),
};

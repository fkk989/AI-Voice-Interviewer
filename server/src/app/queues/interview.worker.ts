import { Job } from "bullmq";
import { createWorker } from "@clients/queue";
import { InterviewMessageModel } from "@models/interview-message.model";
import { InterviewSessionModel } from "@models/interview-session.model";
import { EmailService } from "@app/services/email.service";
import {
  InterviewJobPayload,
  JOB_NAMES,
  QUEUE_NAMES,
} from "@shared/queue-jobs";
import {
  generateFinalEvaluation,
  PerQuestionEvaluation,
} from "@app/services/llm/finalEvaluator";
import { EvaluationModel } from "@models/evaluation.model";
import { GuestSessionModel } from "@models/guest-session.model";
import { UserModel } from "@models/user.model";
import { CandidateProfileModel } from "@models/candidate-profile.model";
import { emailQueue } from "./email.queue";

const emailService = new EmailService();

export function startInterviewWorker() {
  const interviewWorker = createWorker<InterviewJobPayload>(
    QUEUE_NAMES.interview,
    async (job: Job<InterviewJobPayload>) => {
      switch (job.data.jobName) {
        case JOB_NAMES.saveMessage:
          await InterviewMessageModel.create({
            sessionId: job.data.sessionId,
            role: job.data.role,
            content: job.data.content,
            topic: job.data.topic,
            questionId: job.data.questionId,
            metadata: {
              interruptionDetected: job.data.interruptionDetected,
              latencyMs: job.data.latencyMs ?? null,
            },
          });
          break;

        case JOB_NAMES.saveEvaluation:
          await InterviewMessageModel.findOneAndUpdate(
            {
              sessionId: job.data.sessionId,
              questionId: job.data.questionId,
              role: "CANDIDATE",
            },
            { $set: { evaluation: job.data.evaluation } },
          );
          break;

        case JOB_NAMES.updateSession:
          await InterviewSessionModel.findByIdAndUpdate(job.data.sessionId, {
            $set: {
              topicsCovered: job.data.topicsCovered,
              remainingTopics: job.data.remainingTopics,
              questionCount: job.data.questionCount,
              ...(job.data.candidateProfile && {
                candidateProfile: job.data.candidateProfile,
              }),
            },
          });
          break;

        case JOB_NAMES.updateSummary:
          await InterviewSessionModel.findByIdAndUpdate(job.data.sessionId, {
            $set: { conversationSummary: job.data.currentSummary },
          });
          break;

        case JOB_NAMES.finalEvaluation:
          await handleFinalEvaluation({
            sessionId: job.data.sessionId,
            userId: job.data.userId,
            email: job.data.email,
            role: job.data.role,
            isGuest: job.data.isGuest,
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

        default:
          throw new Error(`Unknown job: ${(job.data as any).name}`);
      }
    },
  );
  // ── Event handlers ────────────────────────────────────────────────────────────

  interviewWorker.on("completed", (job) => {
    console.log(`✅ [queue] ${job.data.jobName} completed jobId=${job.id}`);
  });

  interviewWorker.on("failed", (job, err) => {
    console.error(
      `❌ [queue] ${job?.data.jobName} failed jobId=${job?.id}:`,
      err,
    );
  });

  return interviewWorker;
}

// ── Final evaluation handler ──────────────────────────────────────────────────

async function handleFinalEvaluation({
  sessionId,
  userId,
  email,
  role,
  isGuest,
}: {
  sessionId: string;
  userId: string;
  email: string;
  role: string;
  isGuest: boolean;
}): Promise<void> {
  const session = await InterviewSessionModel.findById(sessionId).populate(
    "jobId",
    "title role difficulty",
  );

  if (!session) throw new Error(`Session not found: ${sessionId}`);

  const job = session.jobId as any;

  // load all messages with evaluations
  const messages = await InterviewMessageModel.find({
    sessionId,
  }).sort({ createdAt: 1 });

  const aiMessages = messages.filter((m) => m.role === "AI");
  const candidateMessages = messages.filter((m) => m.role === "CANDIDATE");

  // build per question evaluations

  const perQuestionEvaluations = candidateMessages.map((candidate) => ({
    question:
      aiMessages.find((ai) => ai.questionId === candidate.questionId)
        ?.content ?? "",
    answer: candidate.content,
    evaluation: candidate.evaluation,
  })) as PerQuestionEvaluation[];

  // generate final evaluation
  const evaluation = await generateFinalEvaluation({
    role: job.role,
    difficulty: job.difficulty,
    conversationSummary: session.conversationSummary ?? "",
    perQuestionEvaluations,
    topicsCovered: session.topicsCovered,
  });

  // save to EvaluationModel
  await EvaluationModel.create({
    sessionId,
    ...(isGuest ? { guestId: userId } : { candidateId: userId }),
    ...evaluation,
  });

  // mark session evaluated
  await InterviewSessionModel.findByIdAndUpdate(sessionId, {
    status: "EVALUATED",
  });

  // get email + name for results notification
  let name: string;

  if (isGuest) {
    const guest = await GuestSessionModel.findById(userId);
    email = guest?.email ?? "";
    name = guest?.name ?? "there";
  } else {
    const user = await UserModel.findById(userId).select("email");
    const profile = await CandidateProfileModel.findOne({ userId });
    email = user?.email ?? "";
    name = profile?.name ?? "there";
  }

  // queue results email
  await emailQueue.sendResultsEmail({
    email,
    name,
    sessionId,
    jobTitle: job.title,
    isGuest,
    resultsToken: isGuest
      ? ((await GuestSessionModel.findById(userId))!.resultsToken as string)
      : undefined,
  });
}

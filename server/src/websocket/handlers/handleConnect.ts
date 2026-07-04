import { ClientContext } from "@websocket/types";
import { InterviewSessionModel } from "@models/interview-session.model";
import { valkey } from "@clients/valkey";
import { CacheKeys } from "@shared/cache-keys";
import { sendError } from "@websocket/wsServer";
import { streamQuestion } from "@websocket/utils/streamQuestion";
import { generateIntroQuestion } from "@app/services/llm/questionGenerator";
import { Role } from "@shared/constants";
import { interviewQueue } from "@app/queues/interview.queue";
import { InterviewMessageModel } from "@models/interview-message.model";
import { safeParse } from "@websocket/utils";

interface IntroQuestion {
  content: string;
  questionId: string;
  topic: string;
}

export async function handleConnect(
  context: ClientContext,
  sessionId: string,
): Promise<void> {
  const { user, socket } = context;

  // Load session
  const session =
    await InterviewSessionModel.findById(sessionId).populate("jobId");

  if (!session) {
    sendError(socket, "Session not found");
    socket.close(1008, "Session not found");
    return;
  }

  // Verify ownership
  if (!isSessionOwner(session, user!)) {
    sendError(socket, "Access denied");
    socket.close(1008, "Access denied");
    return;
  }

  const job = session.jobId as any;

  // Validate session status
  if (
    session.status !== "PENDING" &&
    session.status !== "ONGOING" &&
    session.status !== "PAUSED"
  ) {
    sendError(socket, `Session is ${session.status}`);
    socket.close(1008, `Session is ${session.status}`);
    return;
  }

  // Resume paused interview
  if (session.status === "PAUSED") {
    await InterviewSessionModel.findByIdAndUpdate(sessionId, {
      status: "ONGOING",
    });
    session.status = "ONGOING";
  }

  const cached = await getCachedIntroQuestion(sessionId);

  // -----------------------------
  // Reconnect to existing interview
  // -----------------------------
  if (session.status === "ONGOING") {
    context.session = createSessionContext(session, job, {
      questionCount: session.questionCount,
      remainingTopics: session.remainingTopics ?? [],
      topicsCovered: session.topicsCovered ?? [],
      conversationSummary: session.conversationSummary ?? "",
    });

    if (cached) {
      await streamCurrentQuestion(
        context,
        textToStream(cached.content),
        cached.questionId,
        cached.topic,
        session.questionCount,
      );
    }

    return;
  }

  // -----------------------------
  // New interview
  // -----------------------------
  context.session = createSessionContext(session, job);

  await InterviewSessionModel.findByIdAndUpdate(sessionId, {
    status: "ONGOING",
    startedAt: new Date(),
  });

  let stream: AsyncIterable<string>;
  let questionId: string;
  let topic: string;

  if (cached) {
    stream = textToStream(cached.content);
    questionId = cached.questionId;
    topic = cached.topic;
  } else {
    const generated = await generateIntroQuestion({
      title: job.title,
      role: job.role,
      difficulty: job.difficulty,
      topicsToCover: job.topicsToCover,
      systemPrompt: job.systemPrompt,
    });

    stream = generated.stream;
    questionId = generated.questionId;
    topic = generated.topic;
  }

  const fullText = await streamCurrentQuestion(
    context,
    stream,
    questionId,
    topic,
    1,
  );

  void interviewQueue.saveMessage({
    sessionId,
    role: "AI",
    content: fullText,
    topic: "introduction",
    questionId,
    isClarification: false,
    isSkipped: false,
    interruptionDetected: false,
  });

  await InterviewSessionModel.findByIdAndUpdate(sessionId, {
    questionCount: 1,
  });
}

async function* textToStream(text: string): AsyncIterable<string> {
  yield text;
}

function createSessionContext(
  session: any,
  job: any,
  overrides: Partial<ClientContext["session"]> = {},
): NonNullable<ClientContext["session"]> {
  return {
    sessionId: session._id.toString(),
    jobId: job._id.toString(),
    role: job.role,
    difficulty: job.difficulty,
    status: "ONGOING",

    questionCount: 0,
    maxQuestions: session.maxQuestions,

    currentQuestion: null,
    currentQuestionFull: null,
    currentQuestionId: null,
    currentTopic: null,

    mustAskTopics: job.mustAskTopics ?? [],
    remainingTopics: job.topicsToCover ?? [],
    topicsCovered: [],
    questionsCovered: [],
    conversationSummary: "",

    wasInterrupted: false,
    streamController: null,

    ...overrides,
  };
}

function isSessionOwner(session: any, user: any) {
  return (
    (user.role === Role.GUEST && session.guestId?.toString() === user.userId) ||
    (user.role === Role.CANDIDATE &&
      session.candidateId?.toString() === user.userId)
  );
}

async function getCachedIntroQuestion(sessionId: string) {
  const raw = await valkey.get(CacheKeys.interview.introQuestion(sessionId));

  return safeParse<{
    content: string;
    questionId: string;
    topic: string;
  }>(raw);
}

async function streamCurrentQuestion(
  context: ClientContext,
  stream: AsyncIterable<string>,
  questionId: string,
  topic: string,
  questionCount: number,
) {
  const fullText = await streamQuestion(
    context,
    stream,
    "interview.question_sentence",
    questionId,
  );

  Object.assign(context.session!, {
    currentQuestion: fullText,
    currentQuestionFull: fullText,
    currentQuestionId: questionId,
    currentTopic: topic,
    questionCount,
    questionsCovered: [fullText],
  });

  return fullText;
}

async function loadIntroQuestion(sessionId: string, job: any) {
  const cached = await getCachedIntroQuestion(sessionId);

  if (cached) {
    return {
      questionId: cached.questionId,
      topic: cached.topic,
      stream: textToStream(cached.content),
    };
  }

  return generateIntroQuestion({
    title: job.title,
    role: job.role,
    difficulty: job.difficulty,
    topicsToCover: job.topicsToCover,
    systemPrompt: job.systemPrompt,
  });
}

async function resumeInterview(
  context: ClientContext,
  session: any,
  job: any,
  cached: IntroQuestion | null,
) {
  context.session = createSessionContext(session, job, {
    questionCount: session.questionCount,
    remainingTopics: session.remainingTopics ?? [],
    topicsCovered: session.topicsCovered ?? [],
    conversationSummary: session.conversationSummary ?? "",
  });

  if (!cached) return;

  await streamCurrentQuestion(
    context,
    textToStream(cached.content),
    cached.questionId,
    cached.topic,
    session.questionCount,
  );
}

import { Types } from "mongoose";
import { JobModel } from "@models/job.model";
import { InterviewSessionModel } from "@models/interview-session.model";
import { GuestSessionModel } from "@models/guest-session.model";
import { valkey } from "@clients/valkey";
import { CacheKeys } from "@shared/cache-keys";
import { Role } from "@shared/constants";
import { INTERVIEW_COOLDOWN_DAYS } from "@shared/constants";
import { BadRequestError, NotFoundError, ForbiddenError } from "@shared/errors";
import { InterviewQueryInput } from "@app/schemas/interview.schema";
import { generateIntroQuestion } from "@app/services/llm/questionGenerator";
import { interviewQueue } from "@app/queues/interview.queue";
import { EvaluationModel } from "@models/evaluation.model";
import { GetMySessionsInput } from "@shared/types/interview.types";

export class InterviewService {
  // ── Start Interview ───────────────────────────────────────────────────────

  async startInterview(userId: string, role: Role, jobId: string) {
    // 1. load job
    const job = await JobModel.findById(jobId);
    if (!job) throw new NotFoundError("Job not found", "JOB_NOT_FOUND");

    if (!job.isActive)
      throw new BadRequestError(
        "This job is no longer accepting interviews",
        "JOB_INACTIVE",
      );

    // 2. resolve owner (candidate or guest)
    const { candidateId, guestId } = await this.resolveOwner(userId, role);

    // 3. check cooldown — block if already took this interview
    const cooldownDate = new Date();
    cooldownDate.setDate(cooldownDate.getDate() - INTERVIEW_COOLDOWN_DAYS);

    const existing = await InterviewSessionModel.findOne({
      ...(candidateId && { candidateId }),
      ...(guestId && { guestId }),
      jobId,
      createdAt: { $gte: cooldownDate },
      status: { $nin: ["ABANDONED"] }, // abandoned sessions don't count
    });

    if (existing) {
      throw new BadRequestError(
        `You have already interviewed for this job. You can reapply after ${INTERVIEW_COOLDOWN_DAYS} days.`,
        "INTERVIEW_COOLDOWN",
      );
    }

    // 4. check no ongoing interview
    const ongoing = await InterviewSessionModel.findOne({
      ...(candidateId && { candidateId }),
      ...(guestId && { guestId }),
      status: "ONGOING",
    });

    if (ongoing) {
      throw new BadRequestError(
        "You have an ongoing interview. Please complete it first.",
        "INTERVIEW_ONGOING",
      );
    }

    // 5. create session
    const session = await InterviewSessionModel.create({
      ...(candidateId && { candidateId }),
      ...(guestId && { guestId }),
      jobId,
      status: "PENDING",
      difficulty: job.difficulty,
      maxQuestions: job.maxQuestions,
      remainingTopics: job.topicsToCover,
    });

    // 6. pre-generate intro question → store in Valkey
    //    fires async — WS connect fetches it
    await this.preGenerateIntroQuestion(session._id.toString(), job);

    return {
      data: {
        sessionId: session._id,
        jobTitle: job.title,
        maxQuestions: job.maxQuestions,
        difficulty: job.difficulty,
      },
    };
  }

  // ── Get Session ───────────────────────────────────────────────────────────

  async getSession(userId: string, role: Role, sessionId: string) {
    const session = await InterviewSessionModel.findById(sessionId).populate(
      "jobId",
      "title role difficulty",
    );

    if (!session)
      throw new NotFoundError("Session not found", "SESSION_NOT_FOUND");

    await this.verifySessionAccess(userId, role, session);

    return {
      data: {
        session,
      },
    };
  }

  // ── Get My Session ───────────────────────────────────────────────────────────
  async getMySessions({
    candidateId,
    page,
    limit,
    status,
  }: GetMySessionsInput) {
    const filter: Record<string, unknown> = {
      candidateId,
    };

    if (status) {
      filter.status = status;
    }

    const total = await InterviewSessionModel.countDocuments(filter);

    const sessions = await InterviewSessionModel.find(filter)
      .populate("jobId", "title role companyId")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return {
      data: {
        sessions,
      },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  // ── request Results ───────────────────────────────────────────────────────────
  async requestResults({
    email,
    userId,
    role,
    sessionId,
  }: {
    email: string;
    userId: string;
    role: Role;
    sessionId: string;
  }) {
    const session = await InterviewSessionModel.findById(sessionId);
    if (!session)
      throw new NotFoundError("Session not found", "SESSION_NOT_FOUND");

    await this.verifySessionAccess(userId, role, session);

    if (session.status !== "COMPLETED") {
      throw new BadRequestError(
        "Interview must be completed before requesting results",
        "INTERVIEW_NOT_COMPLETED",
      );
    }

    await InterviewSessionModel.findByIdAndUpdate(sessionId, {
      status: "RESULTS_REQUESTED",
    });

    // fire final evaluation job
    await interviewQueue.finalEvaluation({
      sessionId,
      userId,
      role: role as string,
      isGuest: role === Role.GUEST,
      email: email,
    });

    return {
      message: "Results requested. You will receive an email when ready.",
    };
  }

  // ── Get Results ───────────────────────────────────────────────────────────
  async getResults(userId: string, role: Role, sessionId: string) {
    const session = await InterviewSessionModel.findById(sessionId).populate(
      "jobId",
      "title role",
    );

    if (!session)
      throw new NotFoundError("Session not found", "SESSION_NOT_FOUND");

    await this.verifySessionAccess(userId, role, session);

    if (session.status === "RESULTS_REQUESTED") {
      return {
        status: "PENDING",
        message: "Evaluation in progress, check your email.",
      };
    }

    if (session.status !== "EVALUATED") {
      throw new BadRequestError(
        "Results not available yet",
        "RESULTS_NOT_AVAILABLE",
      );
    }

    const evaluation = await EvaluationModel.findOne({ sessionId });

    return {
      data: {
        status: "READY",
        session,
        evaluation,
      },
    };
  }

  // ── Get Interviews by Job (company admin + recruiter) ─────────────────────

  async getInterviewsByJob(
    userId: string,
    role: Role,
    jobId: string,
    query: InterviewQueryInput,
  ) {
    const job = await JobModel.findById(jobId);
    if (!job) throw new NotFoundError("Job not found", "JOB_NOT_FOUND");

    await this.verifyJobAccess(userId, role, job);

    const { page, limit, status } = query;
    const filter = {
      jobId,
      ...(status && { status }),
    };

    const [interviews, total] = await Promise.all([
      InterviewSessionModel.find(filter)
        .populate("candidateId", "email")
        .populate("guestId", "name email")
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 }),
      InterviewSessionModel.countDocuments(filter),
    ]);

    return {
      data: { interviews },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ── Get Interviews by Candidate (company admin + recruiter) ───────────────

  async getInterviewsByCandidate(
    userId: string,
    role: Role,
    candidateId: string,
    query: InterviewQueryInput,
  ) {
    const { page, limit, status } = query;
    const filter = {
      candidateId,
      ...(status && { status }),
    };

    const [interviews, total] = await Promise.all([
      InterviewSessionModel.find(filter)
        .populate("jobId", "title role companyId")
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 }),
      InterviewSessionModel.countDocuments(filter),
    ]);

    return {
      data: { interviews },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ── Private Helpers ───────────────────────────────────────────────────────

  private async resolveOwner(userId: string, role: Role) {
    if (role === Role.GUEST) {
      const guest = await GuestSessionModel.findById(userId);
      if (!guest)
        throw new NotFoundError("Guest session not found", "GUEST_NOT_FOUND");
      if (!guest.isEmailVerified) {
        throw new BadRequestError(
          "Please verify your email first",
          "EMAIL_NOT_VERIFIED",
        );
      }
      return { candidateId: null, guestId: new Types.ObjectId(userId) };
    }

    return { candidateId: new Types.ObjectId(userId), guestId: null };
  }

  private async verifySessionAccess(userId: string, role: Role, session: any) {
    // company admin + recruiter can access any session
    if ([Role.COMPANY_ADMIN, Role.RECRUITER, Role.ADMIN].includes(role)) return;

    // candidate can only access their own session
    if (role === Role.CANDIDATE) {
      if (session.candidateId?.toString() !== userId) {
        throw new ForbiddenError("Access denied", "ACCESS_DENIED");
      }
      return;
    }

    // guest can only access their own session
    if (role === Role.GUEST) {
      if (session.guestId?.toString() !== userId) {
        throw new ForbiddenError("Access denied", "ACCESS_DENIED");
      }
    }
  }

  private async verifyJobAccess(userId: string, role: Role, job: any) {
    if (role === Role.ADMIN) return;

    if ([Role.COMPANY_ADMIN, Role.RECRUITER].includes(role)) {
      if (job.companyId?.toString() !== userId) {
        throw new ForbiddenError(
          "You do not have access to this job's interviews",
          "ACCESS_DENIED",
        );
      }
    }
  }

  private async preGenerateIntroQuestion(sessionId: string, job: any) {
    try {
      const generated = await generateIntroQuestion({
        title: job.title,
        role: job.role,
        difficulty: job.difficulty,
        topicsToCover: job.topicsToCover,
        systemPrompt: job.systemPrompt,
      });

      // collect stream into full text before storing
      let content = "";
      for await (const chunk of generated.stream) {
        content += chunk;
      }

      await valkey.set(
        CacheKeys.interview.introQuestion(sessionId),
        JSON.stringify({
          content,
          questionId: generated.questionId,
          topic: generated.topic,
        }),
        "EX",
        300,
      );
    } catch (err) {
      console.error("Failed to pre-generate intro question:", err);
    }
  }
}

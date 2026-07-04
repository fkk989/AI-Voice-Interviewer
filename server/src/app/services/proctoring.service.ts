import { ProctoringEventModel } from "@models/proctoring-event.model";
import { InterviewSessionModel } from "@models/interview-session.model";
import { NotFoundError, BadRequestError } from "@shared/errors";
import type { ProctoringEventInput } from "@app/schemas/proctoring.schema";

export class ProctoringService {
  async recordEvent(
    sessionId: string,
    userId: string,
    isGuest: boolean,
    input: ProctoringEventInput,
  ) {
    const session = await InterviewSessionModel.findById(sessionId);

    if (!session) {
      throw new NotFoundError("Session not found", "SESSION_NOT_FOUND");
    }

    // verify ownership
    const isOwner = isGuest
      ? session.guestId?.toString() === userId
      : session.candidateId?.toString() === userId;

    if (!isOwner) {
      throw new BadRequestError("Access denied", "ACCESS_DENIED");
    }

    // only record for active sessions
    if (!["PENDING", "ONGOING"].includes(session.status)) {
      throw new BadRequestError(
        `Cannot record proctoring event for session with status: ${session.status}`,
        "INVALID_SESSION_STATUS",
      );
    }

    const event = await ProctoringEventModel.create({
      sessionId,
      candidateId: isGuest ? null : userId,
      guestId: isGuest ? userId : null,
      type: input.type,
      count: input.count,
      timestamp: new Date(input.timestamp),
    });

    return { data: { event } };
  }

  async getSessionEvents(sessionId: string) {
    const events = await ProctoringEventModel.find({ sessionId }).sort({
      timestamp: 1,
    });

    const summary = events.reduce(
      (acc, event) => {
        acc[event.type] = (acc[event.type] ?? 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      data: {
        events,
        summary,
        totalViolations: events.length,
      },
    };
  }
}

export const proctoringService = new ProctoringService();

import { ClientContext } from "@websocket/types";
import { InterviewSessionModel } from "@models/interview-session.model";

export async function handleDisconnect(
  context: ClientContext,
  info: { code: number; reason: string },
): Promise<void> {
  // abort any active stream
  if (context.session?.streamController) {
    context.session.streamController.abort();
  }

  // only abandon if interview was ongoing
  if (context.session?.status === "ONGOING") {
    await InterviewSessionModel.findByIdAndUpdate(context.session.sessionId, {
      status: "PAUSED",
      abandonReason: "candidate_disconnect",
      endedAt: new Date(),
    });

    console.log(`[ws] ${context.session.sessionId} code=${info.code}`);
  }
}

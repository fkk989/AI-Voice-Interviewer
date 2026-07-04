import { emailQueue } from "@app/queues/email.queue";
import { CandidateProfileModel } from "@models/candidate-profile.model";
import { InterviewSessionModel } from "@models/interview-session.model";
import { JOB_NAMES } from "@shared/queue-jobs";

const STALE_THRESHOLD_HOURS = 2;

export async function recoverStaleSessions(): Promise<void> {
  const threshold = new Date(
    Date.now() - STALE_THRESHOLD_HOURS * 60 * 60 * 1000,
  );

  const staleSessions = await InterviewSessionModel.find({
    status: "ONGOING",
    updatedAt: { $lt: threshold },
  })
    .populate("candidateId", "email")
    .populate("guestId", "email name");

  if (!staleSessions.length) {
    console.log("✅ No stale sessions found");
    return;
  }

  await InterviewSessionModel.updateMany(
    { _id: { $in: staleSessions.map((s) => s._id) } },
    {
      $set: {
        status: "ABANDONED",
        abandonReason: "server_crash",
        endedAt: new Date(),
      },
    },
  );

  // notify affected candidates
  for (const session of staleSessions) {
    const email =
      (session.candidateId as any)?.email ?? (session.guestId as any)?.email;
    let name = (session.guestId as any)?.name ?? "there";

    // fetch name from CandidateProfile for registered candidates
    if (session.candidateId) {
      const profile = await CandidateProfileModel.findOne({
        userId: (session.candidateId as any)._id,
      }).select("name");

      name = profile?.name ?? "there";
    }
    if (email) {
      await emailQueue.sendSessionAbandonedEmail({
        name,
        email,
      });
    }
  }

  console.warn(`⚠️Recovered ${staleSessions.length} stale sessions`);
}

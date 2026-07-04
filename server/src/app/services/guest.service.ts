import bcrypt from "bcrypt";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import { GuestSessionModel } from "@models/guest-session.model";
import { UserModel } from "@models/user.model";
import { CandidateProfileModel } from "@models/candidate-profile.model";
import { InterviewSessionModel } from "@models/interview-session.model";
import { valkey } from "@clients/valkey";
import { Role } from "@shared/constants";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from "@shared/errors";
import { GuestStartInput, GuestConvertInput } from "@app/schemas/guest.schema";
import { CacheKeys } from "@shared/cache-keys";
import { emailQueue } from "@app/queues/email.queue";
import { EvaluationModel } from "@models/evaluation.model";

const MAGIC_LINK_TTL_SECONDS = 24 * 60 * 60; // 24 hours

export class GuestService {
  // ── Start Guest Session ───────────────────────────────────────────────────

  async startGuestSession(input: GuestStartInput) {
    const { name, email, jobId } = input;

    if (!Types.ObjectId.isValid(jobId)) {
      throw new BadRequestError("Invalid job id");
    }

    // Prevent multiple active interviews for the same email
    const existingGuest = await GuestSessionModel.findOne({ email });

    if (existingGuest) {
      const ongoingInterview = await InterviewSessionModel.exists({
        guestId: existingGuest._id,
        status: { $in: ["PENDING", "ONGOING"] },
      });

      if (ongoingInterview) {
        throw new BadRequestError(
          "You already have an ongoing interview. Please complete it first.",
          "INTERVIEW_ONGOING",
        );
      }
    }

    // Create or update guest session
    const guest = await GuestSessionModel.findOneAndUpdate(
      { email },
      {
        name,
        isEmailVerified: false,
        jobId,
      },
      {
        upsert: true,
        new: true,
      },
    );

    // Generate magic link
    const token = crypto.randomBytes(32).toString("hex");

    await valkey.set(
      CacheKeys.guest.magicLink(token),
      guest._id.toString(),
      "EX",
      MAGIC_LINK_TTL_SECONDS,
    );

    await emailQueue.sendGuestMagicLinkEmail({ email, name, token, jobId });

    return {
      message: "Magic link sent to your email",
    };
  }

  // ── Verify Magic Link ─────────────────────────────────────────────────────

  async verifyMagicLink(token: string) {
    const valkeyKey = CacheKeys.guest.magicLink(token);
    const guestId = await valkey.get(valkeyKey);

    if (!guestId) {
      throw new UnauthorizedError(
        "Invalid or expired magic link",
        "MAGIC_LINK_INVALID",
      );
    }

    // mark email as verified + generate results token
    const resultsToken = crypto.randomBytes(32).toString("hex");
    const guest = await GuestSessionModel.findByIdAndUpdate(
      guestId,
      { isEmailVerified: true, resultsToken },
      { new: true },
    );

    if (!guest)
      throw new NotFoundError("Guest session not found", "GUEST_NOT_FOUND");

    // delete magic link — one time use
    await valkey.del(valkeyKey);

    // generate guest JWT
    const accessToken = jwt.sign(
      { userId: guest._id, email: guest.email, role: Role.GUEST },
      process.env.JWT_ACCESS_SECRET!,
      { expiresIn: "24h" },
    );

    const guestResponse = {
      id: guest._id,
      name: guest.name,
      email: guest.email,
      role: Role.GUEST,
    };

    return {
      data: {
        accessToken,
        guest: guestResponse,
      },
    };
  }

  // ── Get Results ───────────────────────────────────────────────────────────

  async getGuestResults(resultsToken: string) {
    const guest = await GuestSessionModel.findOne({ resultsToken });
    if (!guest)
      throw new NotFoundError("Results not found", "RESULTS_NOT_FOUND");

    const sessions = await InterviewSessionModel.find({ guestId: guest._id })
      .populate("jobId", "title role")
      .sort({ createdAt: -1 });

    const sessionsWithEvaluation = await Promise.all(
      sessions.map(async (session) => {
        const evaluation = await EvaluationModel.findOne({
          sessionId: session._id,
        });

        return {
          ...session.toObject(), // ← converts Mongoose doc to plain object first
          evaluation: evaluation?.toObject() ?? null,
        };
      }),
    );
    const guestResponse = { name: guest.name, email: guest.email };
    return {
      data: {
        guest: guestResponse,
        sessions: sessionsWithEvaluation,
      },
    };
  }

  // ── Convert to Registered User ────────────────────────────────────────────

  async convertToUser(guestId: string, input: GuestConvertInput) {
    const guest = await GuestSessionModel.findById(guestId);
    if (!guest)
      throw new NotFoundError("Guest session not found", "GUEST_NOT_FOUND");

    if (!guest.isEmailVerified) {
      throw new BadRequestError("Email not verified", "EMAIL_NOT_VERIFIED");
    }

    if (guest.convertedToUserId) {
      throw new ConflictError(
        "Already converted to a registered user",
        "ALREADY_CONVERTED",
      );
    }

    // check email not taken since guest session was created
    const existingUser = await UserModel.findOne({ email: guest.email });
    if (existingUser) {
      throw new ConflictError("Email already in use", "EMAIL_TAKEN");
    }

    const salt = await bcrypt.genSalt(Number(process.env.SALT));
    const passwordHash = await bcrypt.hash(input.password, salt);

    // create user — already email verified via magic link
    const user = await UserModel.create({
      email: guest.email,
      passwordHash,
      role: Role.CANDIDATE,
      isVerified: true,
    });

    // create candidate profile
    await CandidateProfileModel.create({
      userId: user._id,
      name: guest.name,
      email: guest.email,
    });

    // merge all guest interviews to new user
    await InterviewSessionModel.updateMany(
      { guestId: guest._id },
      { $set: { candidateId: user._id, guestId: null } },
    );

    // mark guest session as converted
    await GuestSessionModel.findByIdAndUpdate(guest._id, {
      convertedToUserId: user._id,
    });

    const userResponse = { id: user._id, email: user.email, role: user.role };

    return {
      data: { userResponse },
    };
  }
}

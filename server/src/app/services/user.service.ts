import bcrypt from "bcrypt";
import crypto from "crypto";
import { UserModel } from "@models/user.model";
import {
  CandidateProfileModel,
  TCandidateProfile,
} from "@models/candidate-profile.model";
import {
  RecruiterProfileModel,
  TRecruiterProfileDocument,
} from "@models/recruiter-profile.model";
import { AdminProfileModel, TAdminProfile } from "@models/admin-profile.model";
import { OtpModel } from "@models/otp.model";
import { Role } from "@shared/constants";
import {
  BadRequestError,
  NotFoundError,
  UnauthorizedError,
} from "@shared/errors";
import {
  UpdateProfileInput,
  RequestPasswordOtpInput,
  UpdatePasswordInput,
} from "@app/schemas/user.schema";
import { Model } from "mongoose";
import { emailQueue } from "@app/queues/email.queue";

type ProfileModelMap = {
  [Role.CANDIDATE]: Model<TCandidateProfile>;
  [Role.RECRUITER]: Model<TRecruiterProfileDocument>;
  [Role.ADMIN]: Model<TAdminProfile>;
  [Role.COMPANY_ADMIN]: Model<TAdminProfile>;
};

const profileModels: ProfileModelMap = {
  [Role.CANDIDATE]: CandidateProfileModel,
  [Role.RECRUITER]: RecruiterProfileModel,
  [Role.ADMIN]: AdminProfileModel,
  [Role.COMPANY_ADMIN]: AdminProfileModel,
};

export class UserService {

  // ── Get Profile ───────────────────────────────────────────────────────────

  async getProfile(userId: string, role: Role) {
    const profile = await this.findProfile(userId, role);
    if (!profile)
      throw new NotFoundError("Profile not found", "PROFILE_NOT_FOUND");
    return {
      data: {
        profile,
      },
    };
  }

  // ── Update Profile ────────────────────────────────────────────────────────

  async updateProfile(userId: string, role: Role, input: UpdateProfileInput) {
    const profile = await this.findProfile(userId, role);
    if (!profile)
      throw new NotFoundError("Profile not found", "PROFILE_NOT_FOUND");

    const allowedUpdates = this.getAllowedUpdates(role, input);

    const updated = await this.getProfileModel(role).findOneAndUpdate(
      { userId },
      { $set: allowedUpdates },
      { new: true },
    );

    return {
      data: {
        profile: updated,
      },
    };
  }

  // ── Request OTP for Password Change ──────────────────────────────────────

  async requestPasswordOtp(userId: string, input: RequestPasswordOtpInput) {
    const user = await UserModel.findById(userId);
    if (!user) throw new NotFoundError("User not found", "USER_NOT_FOUND");

    const isValid = await bcrypt.compare(
      input.currentPassword,
      user.passwordHash,
    );
    if (!isValid) {
      throw new UnauthorizedError(
        "Current password is incorrect",
        "INVALID_PASSWORD",
      );
    }

    await OtpModel.deleteOne({ userId, purpose: "PASSWORD_CHANGE" });

    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await OtpModel.create({
      userId,
      otp,
      purpose: "PASSWORD_CHANGE",
      expiresAt,
    });
    await emailQueue.sendOtpEmail({ email: user.email, otp });
  }

  // ── Update Password ───────────────────────────────────────────────────────

  async updatePassword(userId: string, input: UpdatePasswordInput) {
    const record = await OtpModel.findOne({
      userId,
      purpose: "PASSWORD_CHANGE",
    });

    if (!record)
      throw new BadRequestError(
        "OTP not found, request a new one",
        "OTP_NOT_FOUND",
      );
    if (record.expiresAt < new Date())
      throw new BadRequestError("OTP has expired", "OTP_EXPIRED");
    if (record.otp !== input.otp)
      throw new BadRequestError("Invalid OTP", "OTP_INVALID");

    const salt = await bcrypt.genSalt(Number(process.env.SALT));
    const passwordHash = await bcrypt.hash(input.newPassword, salt);

    await UserModel.findByIdAndUpdate(userId, { passwordHash });

    await OtpModel.deleteOne({ _id: record._id });
  }

  // ── Private Helpers ───────────────────────────────────────────────────────

  private async findProfile(userId: string, role: Role) {
    return this.getProfileModel(role).findOne({ userId });
  }

  private getProfileModel(role: Role): Model<any> {
    const model = profileModels[role as keyof ProfileModelMap];
    if (!model) {
      throw new BadRequestError(
        `No profile model for role: ${role}`,
        "INVALID_ROLE",
      );
    }
    return model;
  }

  private getAllowedUpdates(role: Role, input: UpdateProfileInput) {
    const { name, company, resumeUrl } = input;

    switch (role) {
      case Role.CANDIDATE:
        return { name, resumeUrl };
      case Role.RECRUITER:
        return { name, company };
      case Role.ADMIN:
        return { name, company };
      default:
        return {};
    }
  }
}

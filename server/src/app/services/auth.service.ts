import bcrypt from "bcrypt";
import crypto from "crypto";
import { Types } from "mongoose";
import { UserModel } from "@models/user.model";
import { CandidateProfileModel } from "@models/candidate-profile.model";
import { RecruiterProfileModel } from "@models/recruiter-profile.model";
import { AdminProfileModel } from "@models/admin-profile.model";
import { VerificationTokenModel } from "@models/verification-token.model";
import { Role } from "@shared/constants";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@shared/errors";
import {
  AcceptInviteInput,
  ForgotPasswordInput,
  ForgotPasswordRequestInput,
  SigninInput,
  SignupPayload,
} from "@app/schemas/auth.schema";
import jwt from "jsonwebtoken";
import { InviteTokenModel } from "@models/invite-token.model";
import { emailQueue } from "@app/queues/email.queue";
import { OtpModel } from "@models/otp.model";

export class AuthService {
  // ── Signup ────────────────────────────────────────────────────────────────

  async signup(payload: SignupPayload) {
    const { name, email, password, role } = payload;

    const existing = await UserModel.findOne({ email });
    if (existing) {
      throw new ConflictError("Email already in use", "EMAIL_TAKEN");
    }

    const salt = await bcrypt.genSalt(Number(process.env.SALT));
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await UserModel.create({ email, passwordHash, role });

    await this.createProfile({
      userId: user._id,
      name,
      email,
      role,
      company:
        payload.role === Role.COMPANY_ADMIN ? payload.company : undefined,
    });

    const token = await this.createVerificationToken(user._id);
    await emailQueue.sendVerificationEmail({ email, token });

    const userResponse = {
      id: user._id,
      email: user.email,
      role: user.role,
    };

    return {
      data: {
        user: userResponse,
      },
    };
  }

  // ── Signin ────────────────────────────────────────────────────────────────

  async signin(payload: SigninInput) {
    const { email, password } = payload;

    // 1. find user
    const user = await UserModel.findOne({ email });
    if (!user) {
      throw new UnauthorizedError(
        "Invalid email or password",
        "INVALID_CREDENTIALS",
      );
    }

    // 2. check password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError(
        "Invalid email or password",
        "INVALID_CREDENTIALS",
      );
    }

    // 3. check email verified
    if (!user.isVerified) {
      throw new ForbiddenError(
        "Please verify your email before signing in",
        "EMAIL_NOT_VERIFIED",
      );
    }

    // 4. generate tokens
    const accessToken = this.generateAccessToken(
      user._id,
      user.role,
      user.email,
    );

    const refreshToken = this.generateRefreshToken(user._id);

    // 5. store refresh token on user doc
    await UserModel.findByIdAndUpdate(user._id, { refreshToken });

    return {
      refreshToken,
      data: {
        accessToken,
        user: { id: user._id, email: user.email, role: user.role },
      },
    };
  }

  // ── Email Verification ────────────────────────────────────────────────────

  async verifyEmail(token: string) {
    const record = await VerificationTokenModel.findOne({ token });

    if (!record) {
      throw new BadRequestError("Invalid verification token", "TOKEN_INVALID");
    }
    if (record.expiresAt < new Date()) {
      throw new BadRequestError(
        "Token expired, request a new one",
        "TOKEN_EXPIRED",
      );
    }

    await UserModel.findByIdAndUpdate(record.userId, { isVerified: true });
    await VerificationTokenModel.deleteOne({ _id: record._id });

    return { message: "Email verified successfully" };
  }

  async resendVerificationEmail(email: string) {
    const user = await UserModel.findOne({ email });

    if (!user) {
      throw new NotFoundError(
        "No account found with this email",
        "USER_NOT_FOUND",
      );
    }
    if (user.isVerified) {
      throw new BadRequestError(
        "Email is already verified",
        "ALREADY_VERIFIED",
      );
    }

    await VerificationTokenModel.deleteOne({ userId: user._id });

    const token = await this.createVerificationToken(user._id);
    await emailQueue.sendVerificationEmail({ email, token });
  }

  // ── Refresh Token ─────────────────────────────────────────────────────────

  async refresh(refreshToken: string | undefined) {
    if (!refreshToken) {
      throw new UnauthorizedError(
        "No refresh token provided",
        "NO_REFRESH_TOKEN",
      );
    }

    // 1. verify the token is valid and not tampered
    let payload: { userId: string };
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as {
        userId: string;
      };
    } catch {
      throw new UnauthorizedError(
        "Invalid or expired refresh token",
        "REFRESH_TOKEN_INVALID",
      );
    }

    // 2. check token matches what we stored — detects reuse after signout
    const user = await UserModel.findById(payload.userId);
    if (!user || user.refreshToken !== refreshToken) {
      // token reuse detected — wipe stored token, force full re-login
      if (user) {
        await UserModel.findByIdAndUpdate(user._id, { refreshToken: null });
      }
      throw new UnauthorizedError(
        "Refresh token reuse detected",
        "REFRESH_TOKEN_REUSED",
      );
    }

    // 3. rotate — generate both tokens fresh
    const newAccessToken = this.generateAccessToken(
      user._id,
      user.role,
      user.email,
    );
    const newRefreshToken = this.generateRefreshToken(user._id);

    // 4. store new refresh token, invalidate old one
    await UserModel.findByIdAndUpdate(user._id, {
      refreshToken: newRefreshToken,
    });

    return {
      refreshToken: newRefreshToken,
      data: {
        accessToken: newAccessToken,
        user: { id: user._id, email: user.email, role: user.role },
      },
    };
  }

  // ── Signout ───────────────────────────────────────────────────────────────

  async signout(refreshToken: string | undefined) {
    // silently succeed if no token — client is already effectively signed out
    if (!refreshToken) return;

    await UserModel.findOneAndUpdate({ refreshToken }, { refreshToken: null });
  }

  // ── Verify Invite Token ───────────────────────────────────────────────────

  async verifyInviteToken(token: string) {
    const record = await InviteTokenModel.findOne({ token }).populate(
      "companyId",
      "name",
    );

    if (!record)
      throw new BadRequestError("Invalid invite token", "INVITE_TOKEN_INVALID");
    if (record.expiresAt < new Date())
      throw new BadRequestError(
        "Invite token has expired",
        "INVITE_TOKEN_EXPIRED",
      );

    return {
      data: {
        email: record.email,
        companyName: (record.companyId as any).name,
        companyId: record.companyId,
      },
    };
  }

  // ── Accept Invite ─────────────────────────────────────────────────────────

  // auth.service.ts — acceptInvite updated
  async acceptInvite(payload: AcceptInviteInput) {
    const { token, name, password } = payload;

    const record = await InviteTokenModel.findOne({ token }).populate(
      "companyId",
      "name",
    );

    if (!record)
      throw new BadRequestError("Invalid invite token", "INVITE_TOKEN_INVALID");
    if (record.expiresAt < new Date())
      throw new BadRequestError(
        "Invite token has expired",
        "INVITE_TOKEN_EXPIRED",
      );

    const existingUser = await UserModel.findOne({ email: record.email });

    if (existingUser) {
      // existing recruiter accepting invite to a new company
      await RecruiterProfileModel.findOneAndUpdate(
        { userId: existingUser._id },
        { $addToSet: { companyId: record.companyId } },
      );

      await InviteTokenModel.deleteOne({ _id: record._id });

      const accessToken = this.generateAccessToken(
        existingUser._id,
        existingUser.role,
        existingUser.email,
      );
      const refreshToken = this.generateRefreshToken(existingUser._id);

      existingUser.refreshToken = refreshToken;
      await existingUser.save();

      return {
        data: {
          accessToken,
          refreshToken,
          user: {
            id: existingUser._id,
            email: existingUser.email,
            role: existingUser.role,
          },
        },
      };
    }

    if (!name)
      throw new ValidationError([
        { field: "name", message: "Name is required to accept invite" },
      ]);
    if (!password)
      throw new ValidationError([
        { field: "password", message: "Password is required to accept invite" },
      ]);

    //creating new user
    const salt = await bcrypt.genSalt(Number(process.env.SALT));
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await UserModel.create({
      email: record.email,
      passwordHash,
      role: Role.RECRUITER,
      isVerified: true,
    });

    const profile = await RecruiterProfileModel.create({
      userId: user._id,
      name,
      email: record.email,
      companyId: [record.companyId],
    });

    await InviteTokenModel.deleteOne({ _id: record._id });

    const accessToken = this.generateAccessToken(
      user._id,
      user.role,
      profile.email,
    );
    const refreshToken = this.generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    return {
      refreshToken,
      data: {
        accessToken,
        user: { id: user._id, email: user.email, role: user.role },
      },
    };
  }

  // ── Forgot password otp ─────────────────────────────────────────────────────────

  async requestForgotPasswordOtp(input: ForgotPasswordRequestInput) {
    const user = await CandidateProfileModel.findOne({ email: input.email });

    if (!user) throw new NotFoundError("User not found", "USER_NOT_FOUND");

    await OtpModel.deleteOne({
      userId: user.userId,
      purpose: "PASSWORD_RESET",
    });

    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    await OtpModel.create({
      userId: user.userId,
      otp,
      purpose: "PASSWORD_CHANGE",
      expiresAt,
    });

    await emailQueue.sendOtpEmail({ email: user.email, otp });
  }

  // ── Private Helpers ───────────────────────────────────────────────────────

  private async createVerificationToken(
    userId: Types.ObjectId,
  ): Promise<string> {
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await VerificationTokenModel.create({ userId, token, expiresAt });

    return token;
  }

  private async createProfile({
    userId,
    name,
    email,
    role,
    company,
  }: {
    userId: Types.ObjectId;
    name: string;
    email: string;
    role: Role;
    company?: string;
  }) {
    switch (role) {
      case Role.CANDIDATE:
        await CandidateProfileModel.create({ userId, name, email });
        break;

      case Role.RECRUITER:
        await RecruiterProfileModel.create({
          userId,
          name,
          email,
        });
        break;

      case Role.COMPANY_ADMIN:
        await AdminProfileModel.create({ userId, name, email });
        break;

      default:
        throw new BadRequestError("Invalid role provided", "INVALID_ROLE");
    }
  }

  private generateAccessToken(
    userId: Types.ObjectId,
    role: Role,
    email: string,
  ): string {
    return jwt.sign({ userId, role, email }, process.env.JWT_ACCESS_SECRET!, {
      expiresIn: "15m",
    });
  }

  private generateRefreshToken(userId: Types.ObjectId): string {
    return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: "7d",
    });
  }
}

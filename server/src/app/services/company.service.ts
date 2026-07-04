import crypto from "crypto";
import { Types } from "mongoose";
import { CompanyModel } from "@models/company.model";
import { UserModel } from "@models/user.model";
import { InviteTokenModel } from "@models/invite-token.model";
import { RecruiterProfileModel } from "@models/recruiter-profile.model";
import { JobModel } from "@models/job.model";
import { Role } from "@shared/constants";
import {
  NotFoundError,
  ForbiddenError,
  ConflictError,
} from "@shared/errors";
import { generateUniqueSlug } from "@shared/utils/generateSlug";
import {
  CreateCompanyInput,
  UpdateCompanyInput,
  CompanyQueryInput,
} from "@app/schemas/company.schema";
import { InterviewSessionModel } from "@models/interview-session.model";
import { emailQueue } from "@app/queues/email.queue";

export class CompanyService {

  // ── Verify Company Access ─────────────────────────────────────────────────

  private async verifyCompanyAccess(
    userId: string,
    role: Role,
    companyId: string,
  ) {
    if (role === Role.COMPANY_ADMIN) {
      const company = await CompanyModel.findOne({
        _id: companyId,
        ownerId: userId,
      });
      if (!company) {
        throw new ForbiddenError(
          "You do not own this company",
          "NOT_YOUR_COMPANY",
        );
      }
      return company;
    }

    if (role === Role.RECRUITER) {
      const profile = await RecruiterProfileModel.findOne({
        userId,
        companyId: { $in: [companyId] },
      });
      if (!profile) {
        throw new ForbiddenError(
          "You do not belong to this company",
          "NOT_YOUR_COMPANY",
        );
      }
      const company = await CompanyModel.findById(companyId);
      if (!company)
        throw new NotFoundError("Company not found", "COMPANY_NOT_FOUND");
      return company;
    }

    throw new ForbiddenError(
      "Insufficient permissions",
      "INSUFFICIENT_PERMISSIONS",
    );
  }

  // ── Company CRUD ──────────────────────────────────────────────────────────

  async getMyCompanies(userId: string, query: CompanyQueryInput) {
    const { page, limit } = query;

    const [companies, total] = await Promise.all([
      CompanyModel.find({ ownerId: userId })
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 }),
      CompanyModel.countDocuments({ ownerId: userId }),
    ]);

    return {
      data: { companies },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async createCompany(userId: string, input: CreateCompanyInput) {
    const slug = await generateUniqueSlug(input.name, CompanyModel);

    const company = await CompanyModel.create({
      ...input,
      slug,
      ownerId: userId,
    });

    return { data: { company } };
  }

  async getCompanyById(userId: string, role: Role, companyId: string) {
    const company = await this.verifyCompanyAccess(userId, role, companyId);
    return { data: { company } };
  }

  async updateCompany(
    userId: string,
    companyId: string,
    input: UpdateCompanyInput,
  ) {
    const company = await CompanyModel.findOne({
      _id: companyId,
      ownerId: userId,
    });
    if (!company) {
      throw new ForbiddenError(
        "You do not own this company",
        "NOT_YOUR_COMPANY",
      );
    }

    // regenerate slug if name changed
    if (input.name && input.name !== company.name) {
      (input as any).slug = await generateUniqueSlug(input.name, CompanyModel);
    }

    const updated = await CompanyModel.findByIdAndUpdate(
      companyId,
      { $set: input },
      { new: true },
    );

    return { data: { company: updated } };
  }

  // ── Team Management ───────────────────────────────────────────────────────

  async inviteRecruiter(userId: string, companyId: string, email: string) {
    const company = await CompanyModel.findOne({
      _id: companyId,
      ownerId: userId,
    });
    if (!company) {
      throw new ForbiddenError(
        "You do not own this company",
        "NOT_YOUR_COMPANY",
      );
    }

    // check if user already exists with this email
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      if (existingUser.role !== Role.RECRUITER) {
        throw new ConflictError(
          "This email belongs to a non-recruiter account",
          "INVALID_ROLE_FOR_INVITE",
        );
      }

      // check if already in this company
      const alreadyMember = await RecruiterProfileModel.findOne({
        userId: existingUser._id,
        companyId: { $in: [companyId] },
      });

      if (alreadyMember) {
        throw new ConflictError(
          "This recruiter is already a member of this company",
          "ALREADY_MEMBER",
        );
      }
    }

    // check if invite already sent
    const existingInvite = await InviteTokenModel.findOne({ email, companyId });
    if (existingInvite) {
      throw new ConflictError(
        "An invite has already been sent to this email",
        "INVITE_ALREADY_SENT",
      );
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

    await InviteTokenModel.create({
      companyId,
      invitedBy: userId,
      email,
      token,
      expiresAt,
    });

    await emailQueue.sendInviteEmail({
      email,
      token,
      companyName: company.name,
    });
  }

  async getRecruiters(
    userId: string,
    role: Role,
    companyId: string,
    query: CompanyQueryInput,
  ) {
    await this.verifyCompanyAccess(userId, role, companyId);

    const { page, limit } = query;

    const [recruiters, total] = await Promise.all([
      RecruiterProfileModel.find({ companyId: { $in: [companyId] } })
        .populate("userId", "email isBanned")
        .skip((page - 1) * limit)
        .limit(limit),
      RecruiterProfileModel.countDocuments({ companyId: { $in: [companyId] } }),
    ]);

    return {
      data: { recruiters },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async removeRecruiter(
    userId: string,
    companyId: string,
    recruiterId: string,
  ) {
    const company = await CompanyModel.findOne({
      _id: companyId,
      ownerId: userId,
    });
    if (!company) {
      throw new ForbiddenError(
        "You do not own this company",
        "NOT_YOUR_COMPANY",
      );
    }

    const profile = await RecruiterProfileModel.findOne({
      userId: recruiterId,
      companyId: { $in: [companyId] },
    });

    if (!profile) {
      throw new NotFoundError(
        "Recruiter not found in this company",
        "RECRUITER_NOT_FOUND",
      );
    }

    // remove companyId from recruiter's profile
    await RecruiterProfileModel.findByIdAndUpdate(profile._id, {
      $pull: { companyId: new Types.ObjectId(companyId) },
    });
  }

  // ── Candidates ────────────────────────────────────────────────────────────
  async getCandidates(
    userId: string,
    role: Role,
    companyId: string,
    query: CompanyQueryInput,
  ) {
    await this.verifyCompanyAccess(userId, role, companyId);

    const { page, limit } = query;

    // get all job ids for this company
    const jobIds = await JobModel.find({ companyId }).distinct("_id");

    // get unique candidates who have sessions for those jobs
    const [sessions, total] = await Promise.all([
      InterviewSessionModel.find({
        jobId: { $in: jobIds },
        status: { $nin: ["PENDING", "ABANDONED"] },
      })
        .populate("candidateId", "email role")
        .populate("guestId", "name email")
        .populate("jobId", "title role")
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 }),
      InterviewSessionModel.countDocuments({
        jobId: { $in: jobIds },
        status: { $nin: ["PENDING", "ABANDONED"] },
      }),
    ]);

    return {
      data: { sessions },
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  // ── Stats ─────────────────────────────────────────────────────────────────
  async getCompanyStats(userId: string, role: Role, companyId: string) {
    await this.verifyCompanyAccess(userId, role, companyId);

    const jobIds = await JobModel.find({ companyId }).distinct("_id");

    const [
      totalJobs,
      activeJobs,
      totalRecruiters,
      totalInterviews,
      completedInterviews,
      evaluatedInterviews,
    ] = await Promise.all([
      JobModel.countDocuments({ companyId }),
      JobModel.countDocuments({ companyId, isActive: true }),
      RecruiterProfileModel.countDocuments({ companyId: { $in: [companyId] } }),
      InterviewSessionModel.countDocuments({ jobId: { $in: jobIds } }),
      InterviewSessionModel.countDocuments({
        jobId: { $in: jobIds },
        status: "COMPLETED",
      }),
      InterviewSessionModel.countDocuments({
        jobId: { $in: jobIds },
        status: "EVALUATED",
      }),
    ]);

    return {
      data: {
        totalJobs,
        activeJobs,
        totalRecruiters,
        totalInterviews,
        completedInterviews,
        evaluatedInterviews,
      },
    };
  }
}

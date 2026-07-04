import { UserModel } from "@models/user.model";
import { CompanyModel } from "@models/company.model";
import { JobModel } from "@models/job.model";
import { Role } from "@shared/constants";
import { NotFoundError, BadRequestError } from "@shared/errors";
import { UserQueryInput, CompanyQueryInput } from "@app/schemas/admin.schema";
import mongoose from "mongoose";

export class AdminService {
  // ── User Management ───────────────────────────────────────────────────────

  async getUsers(query: UserQueryInput, userId: string) {
    const { page, limit, role } = query;

    const filter = {
      _id: { $ne: new mongoose.Types.ObjectId(userId) },
      ...(role && { role }),
    };

    const [users, total] = await Promise.all([
      UserModel.find(filter)
        .select("-passwordHash -refreshToken")
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 }),
      UserModel.countDocuments(filter),
    ]);

    return {
      data: { users },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getUserById(userId: string) {
    const user = await UserModel.findById(userId).select(
      "-passwordHash -refreshToken",
    );

    if (!user) throw new NotFoundError("User not found", "USER_NOT_FOUND");

    return { data: { user } };
  }

  async deleteUser(userId: string) {
    const user = await UserModel.findById(userId);
    if (!user) throw new NotFoundError("User not found", "USER_NOT_FOUND");

    // prevent deleting another admin
    if (user.role === Role.ADMIN) {
      throw new BadRequestError(
        "Cannot delete an admin account",
        "CANNOT_DELETE_ADMIN",
      );
    }

    await UserModel.findByIdAndDelete(userId);
  }

  async toggleUserBan(userId: string) {
    const user = await UserModel.findById(userId);
    if (!user) throw new NotFoundError("User not found", "USER_NOT_FOUND");

    if (user.role === Role.ADMIN) {
      throw new BadRequestError(
        "Cannot ban an admin account",
        "CANNOT_BAN_ADMIN",
      );
    }

    const updated = await UserModel.findByIdAndUpdate(
      userId,
      { $set: { isBanned: !user.isBanned } },
      { new: true },
    ).select("-passwordHash -refreshToken");

    return { data: { user: updated } };
  }

  // ── Company Management ────────────────────────────────────────────────────

  async getCompanies(query: CompanyQueryInput) {
    const { page, limit, isActive } = query;

    const filter = {
      ...(isActive !== undefined && { isActive }),
    };

    const [companies, total] = await Promise.all([
      CompanyModel.find(filter)
        .populate("ownerId", "email")
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 }),
      CompanyModel.countDocuments(filter),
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

  async getCompanyById(companyId: string) {
    const [company, jobCount] = await Promise.all([
      CompanyModel.findById(companyId).populate("ownerId", "email role"),
      JobModel.countDocuments({ companyId }),
    ]);

    if (!company)
      throw new NotFoundError("Company not found", "COMPANY_NOT_FOUND");

    return {
      data: {
        company,
        jobCount,
      },
    };
  }

  async toggleCompanyBan(companyId: string) {
    const company = await CompanyModel.findById(companyId);
    if (!company)
      throw new NotFoundError("Company not found", "COMPANY_NOT_FOUND");

    const updated = await CompanyModel.findByIdAndUpdate(
      companyId,
      { $set: { isActive: !company.isActive } },
      { new: true },
    );

    return { data: { company: updated } };
  }

  // ── Platform Stats ────────────────────────────────────────────────────────

  async getStats() {
    const [totalUsers, totalCompanies, totalJobs, usersByRole] =
      await Promise.all([
        UserModel.countDocuments(),
        CompanyModel.countDocuments(),
        JobModel.countDocuments(),
        UserModel.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
      ]);

    return {
      data: {
        totalUsers,
        totalCompanies,
        totalJobs,
        usersByRole: Object.fromEntries(
          usersByRole.map(({ _id, count }) => [_id, count]),
        ),
      },
    };
  }
}

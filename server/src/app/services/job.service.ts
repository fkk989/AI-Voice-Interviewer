import { JobModel } from "@models/job.model";
import { Role } from "@shared/constants";
import { NotFoundError, ForbiddenError } from "@shared/errors";
import {
  CreateJobInput,
  UpdateJobInput,
  JobQueryInput,
} from "@app/schemas/job.schema";
import { generateUniqueSlug } from "@shared/utils/generateSlug";
import { CompanyModel } from "@models/company.model";
import { RecruiterProfileModel } from "@models/recruiter-profile.model";

export class JobService {
  async createJob(userId: string, role: Role, input: CreateJobInput) {
    await this.verifyCompanyAccess(userId, role, input.companyId);

    const slug = await generateUniqueSlug(input.title, JobModel);

    const job = await JobModel.create({
      ...input,
      slug,
      createdBy: userId,
    });

    return {
      data: {
        job,
      },
    };
  }

  async getJobs(query: JobQueryInput) {
    const { page, limit, experienceLevel, difficulty, isActive } = query;

    const filter = {
      ...(experienceLevel && { experienceLevel }),
      ...(difficulty && { difficulty }),
      ...(isActive !== undefined && { isActive }),
    };

    const [jobs, total] = await Promise.all([
      JobModel.find(filter)
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 })
        .populate("createdBy", "email role"),
      JobModel.countDocuments(filter),
    ]);

    return {
      data: { jobs },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getJobById(jobId: string) {
    const job = await JobModel.findById(jobId).populate(
      "createdBy",
      "email role",
    );
    if (!job) throw new NotFoundError("Job not found", "JOB_NOT_FOUND");
    return {
      data: {
        job,
      },
    };
  }

  async updateJob(
    userId: string,
    role: Role,
    jobId: string,
    input: UpdateJobInput,
  ) {
    const job = await JobModel.findById(jobId);
    if (!job) throw new NotFoundError("Job not found", "JOB_NOT_FOUND");

    // recruiters can only update their own jobs
    if (role === Role.RECRUITER && job.createdBy.toString() !== userId) {
      throw new ForbiddenError(
        "You can only update your own jobs",
        "NOT_YOUR_JOB",
      );
    }

    // regenerate slug if title changed
    if (input.title && input.title !== job.title) {
      input = {
        ...input,
        slug: await generateUniqueSlug(input.title, JobModel),
      } as UpdateJobInput;
    }

    const updated = await JobModel.findByIdAndUpdate(
      jobId,
      { $set: input },
      { new: true },
    );

    return { data: { job: updated } };
  }

  async deleteJob(userId: string, role: Role, jobId: string) {
    const job = await JobModel.findById(jobId);
    if (!job) throw new NotFoundError("Job not found", "JOB_NOT_FOUND");

    // recruiters cannot delete — enforced at route level too via checkPermission
    // this is a second layer of defence
    if (role === Role.RECRUITER) {
      throw new ForbiddenError(
        "Recruiters cannot delete jobs",
        "INSUFFICIENT_PERMISSIONS",
      );
    }

    await JobModel.findByIdAndDelete(jobId);
  }

  async toggleJobActive(userId: string, role: Role, jobId: string) {
    const job = await JobModel.findById(jobId);
    if (!job) throw new NotFoundError("Job not found", "JOB_NOT_FOUND");

    if (role === Role.RECRUITER && job.createdBy.toString() !== userId) {
      throw new ForbiddenError(
        "You can only update your own jobs",
        "NOT_YOUR_JOB",
      );
    }

    const updated = await JobModel.findByIdAndUpdate(
      jobId,
      { $set: { isActive: !job.isActive } },
      { new: true },
    );

    return { data: { job: updated } };
  }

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
      return profile;
    }
  }
}

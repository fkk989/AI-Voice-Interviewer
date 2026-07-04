import { Request, Response } from "express";
import { JobService } from "@app/services/job.service";
import {
  CreateJobInput,
  UpdateJobInput,
  JobQueryInput,
} from "@app/schemas/job.schema";

class JobController {
  private readonly jobService = new JobService();

  async createJob(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const input = req.body as CreateJobInput;
    const result = await this.jobService.createJob(userId, role, input);
    res.status(201).json({ success: true, ...result });
  }

  async getJobs(req: Request, res: Response) {
    const query = req.query as unknown as JobQueryInput;
    const result = await this.jobService.getJobs(query);
    res.status(200).json({ success: true, ...result });
  }

  async getJobById(req: Request, res: Response) {
    const { id } = req.params;
    const result = await this.jobService.getJobById(id as string);
    res.status(200).json({ success: true, ...result });
  }

  async updateJob(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { id } = req.params;
    const input = req.body as UpdateJobInput;
    const result = await this.jobService.updateJob(
      userId,
      role,
      id as string,
      input,
    );
    res.status(200).json({ success: true, ...result });
  }

  async deleteJob(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { id } = req.params;
    await this.jobService.deleteJob(userId, role, id as string);
    res.status(200).json({ success: true, message: "Job deleted" });
  }

  async toggleJobActive(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { id } = req.params;
    const result = await this.jobService.toggleJobActive(
      userId,
      role,
      id as string,
    );
    res.status(200).json({ success: true, ...result });
  }
}

export const jobController = new JobController();

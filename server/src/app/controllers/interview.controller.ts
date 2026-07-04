import type { Request, RequestHandler, Response } from "express";
import { InterviewService } from "@app/services/interview.service";
import { InterviewQueryInput } from "@app/schemas/interview.schema";
import { getParams } from "@shared/utils/getParams";
import { InterviewSessionModel } from "@models/interview-session.model";

export class InterviewController {
  private readonly interviewService = new InterviewService();

  async startInterview(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { jobId } = getParams(req);
    const result = await this.interviewService.startInterview(
      userId,
      role,
      jobId,
    );
    res.status(201).json({ success: true, ...result });
  }

  async getSession(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { id } = getParams(req);
    const session = await this.interviewService.getSession(userId, role, id);
    res.status(200).json({ success: true, session });
  }

  async requestResults(req: Request, res: Response) {
    const { userId, role, email } = req.user!;
    const { id } = getParams(req);
    const result = await this.interviewService.requestResults({
      email,
      userId,
      role,
      sessionId: id,
    });
    res.status(200).json({ success: true, ...result });
  }

  async getResults(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { id } = getParams(req);
    const result = await this.interviewService.getResults(userId, role, id);
    res.status(200).json({ success: true, ...result });
  }

  async getInterviewsByJob(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { jobId } = getParams(req);
    const query = req.query as unknown as InterviewQueryInput;
    const result = await this.interviewService.getInterviewsByJob(
      userId,
      role,
      jobId,
      query,
    );
    res.status(200).json({ success: true, ...result });
  }

  getMySessions: RequestHandler = async (req, res) => {
    const candidateId = req.user!.userId;

    const result = await this.interviewService.getMySessions({
      candidateId,
      page: Number(req.query.page ?? 1),
      limit: Number(req.query.limit ?? 10),
      status: req.query.status as string | undefined,
    });

    res.status(200).json({
      success: true,
      ...result,
    });
  };

  async getInterviewsByCandidate(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { uid } = getParams(req);
    const query = req.query as unknown as InterviewQueryInput;
    const result = await this.interviewService.getInterviewsByCandidate(
      userId,
      role,
      uid,
      query,
    );
    res.status(200).json({ success: true, ...result });
  }
}

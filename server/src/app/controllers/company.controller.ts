import { Request, Response } from "express";
import { CompanyService } from "@app/services/company.service";
import { Role } from "@shared/constants";
import {
  CreateCompanyInput,
  UpdateCompanyInput,
  CompanyQueryInput,
} from "@app/schemas/company.schema";
import { getParams } from "@shared/utils/getParams";

export class CompanyController {
  private readonly companyService = new CompanyService();

  async getMyCompanies(req: Request, res: Response) {
    const { userId } = req.user!;
    const query = req.query as unknown as CompanyQueryInput;
    const result = await this.companyService.getMyCompanies(userId, query);
    res.status(200).json({ success: true, ...result });
  }

  async createCompany(req: Request, res: Response) {
    const { userId } = req.user!;
    const input = req.body as CreateCompanyInput;
    const result = await this.companyService.createCompany(userId, input);
    res.status(201).json({ success: true, ...result });
  }

  async getCompanyById(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { id } = getParams(req);
    const result = await this.companyService.getCompanyById(userId, role, id);
    res.status(200).json({ success: true, ...result });
  }

  async updateCompany(req: Request, res: Response) {
    const { userId } = req.user!;
    const { id } = getParams(req);
    const input = req.body as UpdateCompanyInput;
    const result = await this.companyService.updateCompany(userId, id, input);
    res.status(200).json({ success: true, ...result });
  }

  async inviteRecruiter(req: Request, res: Response) {
    const { userId } = req.user!;
    const { id } = getParams(req);
    const { email } = req.body;
    await this.companyService.inviteRecruiter(userId, id, email);
    res
      .status(200)
      .json({ success: true, message: "Invite sent successfully" });
  }

  async getRecruiters(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { id } = getParams(req);
    const query = req.query as unknown as CompanyQueryInput;
    const result = await this.companyService.getRecruiters(
      userId,
      role,
      id,
      query,
    );
    res.status(200).json({ success: true, ...result });
  }

  async removeRecruiter(req: Request, res: Response) {
    const { userId } = req.user!;
    const { id, rid } = getParams(req);
    await this.companyService.removeRecruiter(userId, id, rid);
    res
      .status(200)
      .json({ success: true, message: "Recruiter removed successfully" });
  }

  async getCandidates(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { id } = getParams(req);
    const query = req.query as unknown as CompanyQueryInput;
    const result = await this.companyService.getCandidates(
      userId,
      role,
      id,
      query,
    );
    res.status(200).json({ success: true, ...result });
  }

  async getCompanyStats(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const { id } = getParams(req);
    const stats = await this.companyService.getCompanyStats(userId, role, id);
    res.status(200).json({ success: true, ...stats });
  }
}

export const companyController = new CompanyController();

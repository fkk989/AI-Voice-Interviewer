import { Request, Response } from "express";
import { AdminService } from "@app/services/admin.service";
import { UserQueryInput, CompanyQueryInput } from "@app/schemas/admin.schema";
import { getParams } from "@shared/utils/getParams";


export class AdminController {
  // ── User Management ───────────────────────────────────────────────────────
  private readonly adminService = new AdminService();

  async getUsers(req: Request, res: Response) {
    const userId = req.user!.userId;
    const query = req.query as unknown as UserQueryInput;
    const result = await this.adminService.getUsers(query, userId);
    res.status(200).json({ success: true, ...result });
  }

  async getUserById(req: Request, res: Response) {
    const { id } = getParams(req);
    const result = await this.adminService.getUserById(id);
    res.status(200).json({ success: true, ...result });
  }

  async deleteUser(req: Request, res: Response) {
    const { id } = getParams(req);
    await this.adminService.deleteUser(id);
    res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  }

  async toggleUserBan(req: Request, res: Response) {
    const { id } = getParams(req);
    const result = await this.adminService.toggleUserBan(id);
    res.status(200).json({ success: true, ...result });
  }

  // ── Company Management ────────────────────────────────────────────────────

  async getCompanies(req: Request, res: Response) {
    const query = req.query as unknown as CompanyQueryInput;
    const result = await this.adminService.getCompanies(query);
    res.status(200).json({ success: true, ...result });
  }

  async getCompanyById(req: Request, res: Response) {
    const { id } = getParams(req);
    const result = await this.adminService.getCompanyById(id);
    res.status(200).json({ success: true, ...result });
  }

  async toggleCompanyBan(req: Request, res: Response) {
    const { id } = getParams(req);
    const result = await this.adminService.toggleCompanyBan(id);
    res.status(200).json({ success: true, ...result });
  }

  // ── Platform Stats ────────────────────────────────────────────────────────

  async getStats(req: Request, res: Response) {
    const userId = req.user!.userId;
    const result = await this.adminService.getStats();
    res.status(200).json({ success: true, ...result });
  }
}

export const adminController = new AdminController();

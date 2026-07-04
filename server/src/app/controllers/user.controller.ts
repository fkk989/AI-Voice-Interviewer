import { Request, Response } from "express";
import { UserService } from "@app/services/user.service";
import {
  UpdateProfileInput,
  RequestPasswordOtpInput,
  UpdatePasswordInput,
} from "@app/schemas/user.schema";

class UserController {
  private readonly userService = new UserService();
  async getProfile(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const result = await this.userService.getProfile(userId, role);
    res.status(200).json({ success: true, ...result });
  }

  async updateProfile(req: Request, res: Response) {
    const { userId, role } = req.user!;
    const input = req.body as UpdateProfileInput;
    const result = await this.userService.updateProfile(userId, role, input);
    res.status(200).json({ success: true, ...result });
  }

  async requestPasswordOtp(req: Request, res: Response) {
    const { userId } = req.user!;
    const input = req.body as RequestPasswordOtpInput;
    await this.userService.requestPasswordOtp(userId, input);
    res.status(200).json({ success: true, message: "OTP sent to your email" });
  }

  async updatePassword(req: Request, res: Response) {
    const { userId } = req.user!;
    const input = req.body as UpdatePasswordInput;
    await this.userService.updatePassword(userId, input);
    res
      .status(200)
      .json({ success: true, message: "Password updated successfully" });
  }
}

export const userController = new UserController();

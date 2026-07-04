import { Request, Response } from "express";
import { AuthService } from "@app/services/auth.service";
import {
  AcceptInviteInput,
  CandidateInput,
  CompanyInput,
  ForgotPasswordRequestInput,
  SigninInput,
} from "@app/schemas/auth.schema";
import { getParams } from "@shared/utils/getParams";
import { Role } from "@shared/constants";

class AuthController {
  private readonly authService = new AuthService();

  async signupCandidate(req: Request, res: Response) {
    const input = req.body as CandidateInput;
    const result = await this.authService.signup({
      ...input,
      role: Role.CANDIDATE,
    });
    res.status(201).json({ success: true, ...result });
  }

  async signupCompany(req: Request, res: Response) {
    const input = req.body as CompanyInput;

    const result = await this.authService.signup({
      ...input,
      role: Role.COMPANY_ADMIN,
    });
    res.status(201).json({ success: true, ...result });
  }

  async signin(req: Request, res: Response) {
    const input = req.body as SigninInput;
    const { refreshToken, data } = await this.authService.signin(input);

    // refresh token goes in httpOnly cookie — never exposed to JS
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    });

    res.status(200).json({ success: true, data });
  }

  async verifyEmail(req: Request, res: Response) {
    const { token } = req.query as { token: string };
    const result = await this.authService.verifyEmail(token);
    res.status(200).json({ success: true, ...result });
  }

  async resendVerification(req: Request, res: Response) {
    const { email } = req.body as { email: string };
    await this.authService.resendVerificationEmail(email);
    res.status(200).json({ success: true, message: "Verification email sent" });
  }

  async refresh(req: Request, res: Response) {
    const refreshToken = req.cookies?.refreshToken as string | undefined;
    const { refreshToken: newRefreshToken, data } =
      await this.authService.refresh(refreshToken);

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({ success: true, data });
  }

  async signout(req: Request, res: Response) {
    const refreshToken = req.cookies?.refreshToken as string | undefined;
    await this.authService.signout(refreshToken);

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(200).json({ success: true, message: "Signed out successfully" });
  }

  async verifyInviteToken(req: Request, res: Response) {
    const { token } = getParams(req);
    const result = await this.authService.verifyInviteToken(token);
    res.status(200).json({ success: true, ...result });
  }

  async acceptInvite(req: Request, res: Response) {
    const result = await this.authService.acceptInvite(req.body);
    const { refreshToken, data } = result;

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      success: true,
      data,
    });
  }

  async requestForgotPasswordOtp(req: Request, res: Response) {
    const input = req.body as ForgotPasswordRequestInput;

    const result = await this.authService.requestForgotPasswordOtp(input);
  }
}

export const authController = new AuthController();

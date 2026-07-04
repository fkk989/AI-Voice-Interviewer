import { Request, Response } from "express";
import { proctoringService } from "@app/services/proctoring.service";
import { getParams } from "@shared/utils/getParams";
import { Role } from "@shared/constants";

export class ProctoringController {
  async recordEvent(req: Request, res: Response) {
    const { id: sessionId } = getParams(req);
    const userId = req.user!.userId;
    const isGuest = req.user!.role === Role.GUEST;

    const result = await proctoringService.recordEvent(
      sessionId,
      userId,
      isGuest,
      req.body,
    );

    res.status(201).json({ success: true, ...result });
  }

  async getSessionEvents(req: Request, res: Response) {
    const { id: sessionId } = getParams(req);
    const result = await proctoringService.getSessionEvents(sessionId);
    res.status(200).json({ success: true, ...result });
  }
}

export const proctoringController = new ProctoringController();

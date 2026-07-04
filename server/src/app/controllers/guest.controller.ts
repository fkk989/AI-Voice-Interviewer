import { Request, Response } from "express";
import { GuestService } from "@app/services/guest.service";
import { GuestStartInput, GuestConvertInput } from "@app/schemas/guest.schema";
import { getParams } from "@shared/utils/getParams";

export class GuestController {
  private readonly guestService = new GuestService();

  async startGuestSession(req: Request, res: Response) {
    const input = req.body as GuestStartInput;
    const result = await this.guestService.startGuestSession(input);
    res.status(200).json({ success: true, ...result });
  }

  async verifyMagicLink(req: Request, res: Response) {
    const { token } = getParams(req);
    const result = await this.guestService.verifyMagicLink(token);
    res.status(200).json({ success: true, ...result });
  }

  async getGuestResults(req: Request, res: Response) {
    const { token } = getParams(req);
    const result = await this.guestService.getGuestResults(token);
    res.status(200).json({ success: true, ...result });
  }

  async convertToUser(req: Request, res: Response) {
    const { userId } = req.user!;
    const input = req.body as GuestConvertInput;
    const result = await this.guestService.convertToUser(userId, input);
    res.status(201).json({ success: true, ...result });
  }
}

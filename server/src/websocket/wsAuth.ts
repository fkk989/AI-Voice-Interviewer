import jwt from "jsonwebtoken";
import { UserModel } from "@models/user.model";
import { AuthPayload } from "@middleware/auth";
import { Role } from "@shared/constants";

export async function verifyWsToken(
  token: string,
): Promise<AuthPayload | null> {
  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET!,
    ) as AuthPayload;

    // guest — no DB check needed
    if (payload.role === Role.GUEST) return payload;

    // registered user — check ban status
    const user = await UserModel.findById(payload.userId).select("isBanned");
    if (!user || user.isBanned) return null;

    return payload;
  } catch {
    return null;
  }
}

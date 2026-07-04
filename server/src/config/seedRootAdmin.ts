import bcrypt        from "bcrypt";
import { UserModel } from "@models/user.model";
import { AdminProfileModel } from "@models/admin-profile.model";
import { Role }      from "@shared/constants";

export async function seedRootAdmin(): Promise<void> {
  const { ROOT_ADMIN_EMAIL, ROOT_ADMIN_PASSWORD, ROOT_ADMIN_NAME } = process.env;

  if (!ROOT_ADMIN_EMAIL || !ROOT_ADMIN_PASSWORD || !ROOT_ADMIN_NAME) {
    console.warn("⚠️  Root admin env vars not set — skipping seed");
    return;
  }

  const existing = await UserModel.findOne({ email: ROOT_ADMIN_EMAIL });
  if (existing) {
    console.log("✅ Root admin already exists — skipping seed");
    return;
  }

  const salt         = await bcrypt.genSalt(Number(process.env.SALT));
  const passwordHash = await bcrypt.hash(ROOT_ADMIN_PASSWORD, salt);

  const user = await UserModel.create({
    email:      ROOT_ADMIN_EMAIL,
    passwordHash,
    role:       Role.ADMIN,
    isVerified: true,
  });

  await AdminProfileModel.create({
    userId: user._id,
    name:   ROOT_ADMIN_NAME,
    email:  ROOT_ADMIN_EMAIL,
  });

  console.log("✅ Root admin seeded successfully");
}
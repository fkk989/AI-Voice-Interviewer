import { InferSchemaType, Schema, model } from "mongoose";
import { Role } from "@shared/constants";

const UserSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: Object.values(Role), required: true },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isBanned: {
      type: Boolean,
      default: false,
    },
    refreshToken: { type: String, default: null }, // for token rotation later
  },

  { timestamps: true },
);

export const UserModel = model("User", UserSchema);
export type TUser = InferSchemaType<typeof UserModel>;

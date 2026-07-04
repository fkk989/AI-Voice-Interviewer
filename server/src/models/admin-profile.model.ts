import { Schema, model, Types, InferSchemaType } from "mongoose";

const AdminProfileSchema = new Schema(
  {
    userId: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true },
);

export const AdminProfileModel = model("AdminProfile", AdminProfileSchema);
export type TAdminProfile = InferSchemaType<typeof AdminProfileSchema>;

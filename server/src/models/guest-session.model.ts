import { Schema, model, Types, InferSchemaType } from "mongoose";

const GuestSessionSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    resultsToken: {
      type: String,
      unique: true,
      sparse: true,
    },
    convertedToUserId: {
      type: Types.ObjectId,
      ref: "User",
      default: null,
    },
    jobId: {
      type: Types.ObjectId,
      ref: "Job",
      default: null,
    },
  },
  { timestamps: true },
);

GuestSessionSchema.index({ email: 1 });

export const GuestSessionModel = model("GuestSession", GuestSessionSchema);

export type TGuestSession = InferSchemaType<typeof GuestSessionSchema>;

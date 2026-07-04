import { Schema, model, Types } from "mongoose";

const InviteTokenSchema = new Schema(
  {
    companyId: {
      type: Types.ObjectId,
      ref: "Company",
      required: true,
    },
    invitedBy: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// auto-delete expired invite tokens
InviteTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const InviteTokenModel = model("InviteToken", InviteTokenSchema);

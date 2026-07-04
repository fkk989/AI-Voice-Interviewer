import { Schema, model, Types, InferSchemaType } from "mongoose";

const RecruiterProfileSchema = new Schema(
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
    companyId: [
      {
        type: Types.ObjectId,
        ref: "Company",
      },
    ],
    jobPostings: [
      {
        type: Types.ObjectId,
        ref: "JobPosting",
      },
    ],
  },
  { timestamps: true },
);

export const RecruiterProfileModel = model(
  "RecruiterProfile",
  RecruiterProfileSchema,
);

export type TRecruiterProfileDocument = InferSchemaType<
  typeof RecruiterProfileSchema
>;

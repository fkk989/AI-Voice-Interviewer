import { Schema, model, Types, InferSchemaType } from "mongoose";

const CandidateProfileSchema = new Schema(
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
    resumeUrl: {
      type: String,
      default: null,
    },
    extractedResumeData: {
      skills: { type: [String], default: [] },
      projects: { type: [String], default: [] },
      yearsOfExperience: { type: Number, default: 0 },
      summary: { type: String, default: "" },
    },
    interviewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

export const CandidateProfileModel = model(
  "CandidateProfile",
  CandidateProfileSchema,
);

export type TCandidateProfile = InferSchemaType<typeof CandidateProfileSchema>;

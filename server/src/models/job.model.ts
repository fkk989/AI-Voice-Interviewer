import { Schema, model, Types, InferSchemaType } from "mongoose";
import { DIFFICULTY_LEVELS, EXPERIENCE_LEVELS } from "@shared/constants";

const JobSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      required: true,
    },

    difficulty: {
      type: String,
      enum: DIFFICULTY_LEVELS,
      default: "medium",
    },

    experienceLevel: {
      type: String,
      enum: EXPERIENCE_LEVELS,
      required: true,
    },

    interviewDurationMinutes: {
      type: Number,
      default: 45,
    },

    maxQuestions: {
      type: Number,
      default: 12,
    },

    topicsToCover: {
      type: [String],
      default: [],
    },

    mustAskTopics: {
      type: [String],
      default: [],
    },

    systemPrompt: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyId: { type: Types.ObjectId, ref: "Company", required: true },
  },
  {
    timestamps: true,
  },
);

export const JobModel = model("Job", JobSchema);
export type TJob = InferSchemaType<typeof JobSchema>;

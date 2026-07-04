import { Schema, model, Types, InferSchemaType } from "mongoose";
import { INTERVIEW_STATUSES, DIFFICULTY_LEVELS } from "@shared/constants";

const InterviewSessionSchema = new Schema(
  {
    candidateId: { type: Types.ObjectId, ref: "User", index: true },
    guestId: { type: Types.ObjectId, ref: "GuestSession", index: true },
    jobId: { type: Types.ObjectId, ref: "Job", required: true, index: true },
    status: { type: String, enum: INTERVIEW_STATUSES, default: "PENDING" },
    difficulty: { type: String, enum: DIFFICULTY_LEVELS, default: "medium" },
    maxQuestions: { type: Number, default: 12 },
    questionCount: { type: Number, default: 0 },
    abandonReason: {
      type: String,
      enum: ["candidate_disconnect", "server_crash", "timeout"],
      default: null,
    },
    startedAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
    conversationSummary: { type: String, default: "" },
    topicsCovered: { type: [String], default: [] },
    remainingTopics: { type: [String], default: [] },
  },
  { timestamps: true },
);

export const InterviewSessionModel = model(
  "InterviewSession",
  InterviewSessionSchema,
);

export type TInterviewSession = InferSchemaType<typeof InterviewSessionSchema>;

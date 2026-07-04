import { Schema, model, Types, InferSchemaType } from "mongoose";
import { MESSAGE_ROLES } from "@shared/constants";

const InterviewMessageSchema = new Schema(
  {
    sessionId: {
      type: Types.ObjectId,
      ref: "InterviewSession",
      required: true,
      index: true,
    },

    role: { type: String, enum: MESSAGE_ROLES, required: true },

    topic: { type: String, default: null },

    questionId: { type: String, default: null },

    content: { type: String, required: true },

    evaluation: {
      score: { type: Number },
      depth: { type: String },
      confidence: { type: String },
      communication: { type: String },
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      decision: { type: String },
      reason: { type: String },
    },

    metadata: {
      latencyMs: { type: Number, default: null },
      interruptionDetected: { type: Boolean, default: false },
      tokensUsed: { type: Number, default: null },
    },
  },
  {
    timestamps: true,
  },
);

export const InterviewMessageModel = model(
  "InterviewMessage",
  InterviewMessageSchema,
);

export type TInterviewMessae = InferSchemaType<typeof InterviewMessageSchema>;

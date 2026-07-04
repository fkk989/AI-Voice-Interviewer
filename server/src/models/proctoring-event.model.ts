import { PROCTORING_TYPES } from "@shared/types/interview.types";
import { Schema, model, Types, InferSchemaType } from "mongoose";

const ProctoringEventSchema = new Schema(
  {
    sessionId: {
      type: Types.ObjectId,
      ref: "InterviewSession",
      required: true,
      index: true,
    },
    candidateId: {
      type: Types.ObjectId,
      ref: "User",
      default: null,
    },
    guestId: {
      type: Types.ObjectId,
      ref: "GuestSession",
      default: null,
    },
    type: {
      type: String,
      enum: PROCTORING_TYPES,
      required: true,
    },
    count: {
      type: Number,
      required: true,
      default: 1,
    },
    timestamp: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

export const ProctoringEventModel = model(
  "ProctoringEvent",
  ProctoringEventSchema,
);

export type TProctoringEvent = InferSchemaType<typeof ProctoringEventSchema>;

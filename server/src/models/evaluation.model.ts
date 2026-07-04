import { Schema, model, Types, InferSchemaType } from "mongoose";

const EvaluationSchema = new Schema(
  {
    sessionId: {
      type: Types.ObjectId,
      ref: "InterviewSession",
      required: true,
      unique: true,
      index: true,
    },
    candidateId: {
      type: Types.ObjectId,
      ref: "User",
      index: true,
    },
    guestId: {
      type: Types.ObjectId,
      ref: "GuestSession",
      index: true,
    },
    overallScore: { type: Number, default: 0 },
    communicationScore: { type: Number, default: 0 },
    technicalScore: { type: Number, default: 0 },
    problemSolvingScore: { type: Number, default: 0 },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
    hiringRecommendation: {
      type: String,
      enum: ["STRONG_NO", "NO", "MAYBE", "YES", "STRONG_YES"],
      default: "MAYBE",
    },
    summary: { type: String, default: "" },
  },
  { timestamps: true },
);

export const EvaluationModel = model("Evaluation", EvaluationSchema);
export type TEvaluation = InferSchemaType<typeof EvaluationModel>;

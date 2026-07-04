import { GoogleGenAI } from "@google/genai";

export const gemini = new GoogleGenAI({});

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL ?? "gemini-3.1-flash-lite";
}
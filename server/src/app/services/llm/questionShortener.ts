import { gemini, getGeminiModel } from "@clients/geminiClient";

// ── Prompt ────────────────────────────────────────────────────────────────────

const SHORTEN_PROMPT = `
You are a voice interviewer.
The candidate interrupted the question mid-speech.
Rephrase the question as a single concise sentence.
Rules:
- Start with "In short —"
- Maximum one sentence
- Keep the exact same meaning
- Sound natural when spoken aloud
- No markdown, no bullets, no extra text
Return only the shortened question.
`.trim();

// ── Service ───────────────────────────────────────────────────────────────────

export async function shortenQuestion(question: string): Promise<string> {
  const response = await gemini.models.generateContent({
    model: getGeminiModel(),
    config: {
      systemInstruction: SHORTEN_PROMPT,
      responseMimeType: "text/plain",
    },
    contents: question,
  });

  const shortened = response.text?.trim();

  if (!shortened) {
    // fallback — return original if LLM fails
    return question;
  }

  // ensure it starts with "In short —" even if LLM ignored the rule
  if (!shortened.startsWith("In short")) {
    return `In short — ${shortened}`;
  }

  return shortened;
}

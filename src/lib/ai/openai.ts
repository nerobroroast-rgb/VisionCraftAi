import OpenAI from "openai";

export function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return undefined;
  return new OpenAI({ apiKey, timeout: 120_000, maxRetries: 1 });
}

import { NextResponse } from "next/server";
import { getOpenAI } from "@/lib/ai/openai";
import { allowRequest, requestKey } from "@/lib/rate-limit";
import { affirmationsRequestSchema } from "@/lib/validation/schemas";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!allowRequest(requestKey(request))) {
    return NextResponse.json({ error: "A few too many requests. Please try again in a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please send a valid request." }, { status: 400 });
  }

  const parsed = affirmationsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please review the answers and try again." }, { status: 400 });
  }

  const openai = getOpenAI();
  if (!openai) {
    return NextResponse.json({ error: "AI is not configured yet. Add an OpenAI API key to enable generated affirmations." }, { status: 503 });
  }

  try {
    const context = Object.entries(parsed.data.answers)
      .filter(([, value]) => value.trim())
      .slice(0, 12)
      .map(([key, value]) => `${key}: ${value.slice(0, 220)}`)
      .join("\n");
    const response = await openai.responses.create({
      model: process.env.OPENAI_TEXT_MODEL || "gpt-6.2-sol",
      instructions: "Write exactly three short, grounded, personal affirmations based on the user's goals. Keep each encouraging and believable, use first person, avoid guarantees and clichés. Return one affirmation per line and no numbering.",
      input: `Goals and reflections:\n${context}`,
    });
    const affirmations = response.output_text
      .split(/\n+/)
      .map((line) => line.replace(/^[-*\d.)\s]+/, "").trim())
      .filter(Boolean)
      .slice(0, 3);
    if (affirmations.length !== 3) throw new Error("Unexpected affirmation response");
    return NextResponse.json({ affirmations, mode: "ai" });
  } catch {
    return NextResponse.json({ error: "We could not create affirmations right now. Please edit your own or try again." }, { status: 502 });
  }
}

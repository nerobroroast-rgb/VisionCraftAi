import { NextResponse } from "next/server";
import { toFile } from "openai";
import { getOpenAI } from "@/lib/ai/openai";
import { buildImagePrompt, buildVisualConcepts } from "@/lib/ai/prompts";
import { allowRequest, requestKey } from "@/lib/rate-limit";
import { imageRequestSchema } from "@/lib/validation/schemas";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request: Request) {
  if (!allowRequest(requestKey(request), 2)) {
    return NextResponse.json({ error: "Please wait a moment before starting another image set." }, { status: 429 });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > 4_000_000) return NextResponse.json({ error: "The reference photos are too large. Choose smaller images and try again." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Please send a valid request." }, { status: 400 });
  }

  const parsed = imageRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please review your visual preferences." }, { status: 400 });
  }

  const openai = getOpenAI();
  if (!openai) {
    return NextResponse.json({ error: "AI image generation is not configured. You can still preview the clearly marked demo board." }, { status: 503 });
  }

  const input = parsed.data;
  const concepts = buildVisualConcepts(input.answers);
  const references = await Promise.all((input.references || []).map((reference, index) => {
    const extension = reference.mimeType === "image/png" ? "png" : reference.mimeType === "image/webp" ? "webp" : "jpg";
    return toFile(Buffer.from(reference.base64, "base64"), `reference-${index + 1}.${extension}`, { type: reference.mimeType });
  }));

  try {
    const generated = await Promise.all(concepts.map(async ({ category, description }) => {
      const prompt = buildImagePrompt(input, category, description);
      const result = references?.length
        ? await openai.images.edit({ model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.6-flare", image: references, prompt, quality: "medium", size: "1024x1024" })
        : await openai.images.generate({ model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.6-flare", prompt, quality: "medium", size: "1024x1024", n: 1 });
      const b64 = result.data?.[0]?.b64_json;
      if (!b64) throw new Error("No image returned");
      return { category, label: description.slice(0, 120), base64: b64, mimeType: "image/png" };
    }));

    return NextResponse.json({ images: generated, mode: "ai" });
  } catch {
    return NextResponse.json({ error: "Image generation did not finish. Please try again, or use demo mode for a sample board." }, { status: 502 });
  }
}

import type { ImageRequest } from "@/lib/validation/schemas";
import type { Answers } from "@/types/vision";
import { compactAnswer } from "@/lib/utils";

const categoryMap = [
  ["Career", "career", "biggestDream"],
  ["Financial ease", "financial"],
  ["Dream home", "home"],
  ["Travel", "travel"],
  ["Wellbeing", "health"],
  ["Connection", "relationships"],
  ["Personal growth", "growth", "learned"],
] as const;

export function buildVisualConcepts(answers: Answers) {
  const ideas = categoryMap
    .map(([category, ...keys]) => ({
      category,
      description: keys.map((key) => answers[key]?.trim()).find(Boolean) || "",
    }))
    .filter((item) => item.description);

  return ideas.length
    ? ideas.slice(0, 7)
    : [{ category: "A life that feels like yours", description: compactAnswer(answers.biggestDream, "more time, purpose, and room to grow") }];
}

export function buildImagePrompt(input: ImageRequest, category: string, description: string) {
  const people = input.preferences.people === "none"
    ? "Do not include people."
    : input.preferences.people === "reference" && input.preferences.useReferencePhoto
      ? "Use any provided reference photo only to keep the same adult person's broad appearance in a natural, respectful lifestyle scene; do not imitate a real public figure."
      : "If people appear, show candid, diverse adults in a natural lifestyle scene.";

  return [
    `Create a premium lifestyle photograph for a personal vision board, representing ${category}.`,
    `The person's aspiration: ${description.slice(0, 500)}.`,
    `Visual direction: ${input.preferences.style}; color palette: ${input.preferences.palette}.`,
    `Composition: sophisticated editorial photography, warm natural light, tactile details, believable scene, rich but gentle tonal depth, uncluttered framing suitable for a vision board collage tile. ${people}`,
    "Use realistic photography, avoid logos, watermarks, written words, letters, signs, and typography. Do not create a collage; create one focused photograph.",
  ].join(" ");
}

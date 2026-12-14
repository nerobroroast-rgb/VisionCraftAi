import { z } from "zod";

const answerRecord = z.record(z.string().max(500), z.string().max(1200));

export const affirmationsRequestSchema = z.object({
  answers: answerRecord,
  preferred: z.array(z.string().max(180)).max(3).optional(),
}).strict();

const referenceImageSchema = z.object({
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  base64: z.string().min(1).max(1_850_000),
}).strict();

export const imageRequestSchema = z.object({
  answers: answerRecord,
  preferences: z.object({
    style: z.string().max(80),
    palette: z.string().max(80),
    format: z.enum(["a4-portrait", "a4-landscape", "mobile", "desktop", "square"]),
    people: z.enum(["lifestyle", "reference", "none"]),
    useReferencePhoto: z.boolean(),
  }).strict(),
  references: z.array(referenceImageSchema).max(2).optional(),
}).strict().superRefine((value, ctx) => {
  if (value.preferences.useReferencePhoto && !value.references?.length) {
    ctx.addIssue({ code: "custom", message: "A reference photo is required when that option is selected.", path: ["references"] });
  }
  if (!value.preferences.useReferencePhoto && value.references?.length) {
    ctx.addIssue({ code: "custom", message: "Reference photos require explicit consent.", path: ["references"] });
  }
});

export const renameBoardSchema = z.object({ name: z.string().trim().min(1).max(80) }).strict();

export type AffirmationsRequest = z.infer<typeof affirmationsRequestSchema>;
export type ImageRequest = z.infer<typeof imageRequestSchema>;

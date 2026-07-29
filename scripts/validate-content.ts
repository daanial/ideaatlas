/**
 * Validates journey JSON against the same zod rules as the Astro collection.
 * Run: npm run validate-content
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

const COLLECTIONS = [
  "history",
  "belief",
  "mind",
  "science",
  "language",
  "making",
] as const;

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

const source = z.object({
  id: z.string().regex(/^s\d+$/),
  kind: z.enum(["book", "paper", "article", "primary", "reference"]),
  author: z.string().min(2),
  title: z.string().min(4),
  year: z.number().int().min(-3000).max(2100),
  publisher: z.string().optional(),
  url: z.string().url().optional(),
  note: z.string().optional(),
});

const media = z.object({
  type: z.literal("image"),
  src: z.string().startsWith("/plates/"),
  alt: z.string().min(20),
  plate: z.boolean().default(true),
  caption: z.string().max(120).optional(),
});

const stop = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  kicker: z.string().max(24),
  title: z.string().max(60),
  body: z
    .string()
    .refine((s) => wordCount(s) >= 60, "stop body must be at least 60 words")
    .refine((s) => wordCount(s) <= 110, "stop body must be at most 110 words"),
  media,
  layout: z.enum(["fullbleed", "split", "quote", "figure"]).default("split"),
  confidence: z.enum(["established", "debated", "legend"]),
  sourceIds: z.array(z.string()).min(1),
});

const journeySchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    question: z.string().max(70).endsWith("?"),
    title: z.string().max(48),
    dek: z.string().max(160),
    collection: z.enum(COLLECTIONS),
    tags: z.array(z.string()).max(6).default([]),
    readingMinutes: z.number().int().min(3).max(8),
    status: z.enum(["draft", "published"]).default("draft"),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    hero: z.object({
      src: z.string().startsWith("/plates/"),
      alt: z.string().min(20),
      credit: z.string().optional(),
    }),
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#9C3B22"),
    stops: z.array(stop).min(6).max(12),
    sources: z.array(source).min(3),
    related: z.array(z.string()).max(3).default([]),
  })
  .superRefine((j, ctx) => {
    const known = new Set(j.sources.map((s) => s.id));
    j.stops.forEach((s, i) => {
      s.sourceIds
        .filter((id) => !known.has(id))
        .forEach((id) =>
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["stops", i, "sourceIds"],
            message: `unknown source "${id}"`,
          }),
        );
    });
    if (j.status === "published" && !j.stops.some((s) => s.confidence === "debated")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["stops"],
        message: 'no stop is marked "debated"',
      });
    }
  });

const dir = join(process.cwd(), "src/content/journeys");
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
let failed = 0;
for (const file of files) {
  const raw = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const result = journeySchema.safeParse(raw);
  if (!result.success) {
    failed++;
    console.error(`FAIL ${file}`);
    console.error(result.error.format());
  } else {
    console.log(`OK   ${file}`);
  }
}
if (failed) {
  console.error(`\n${failed} journey(s) failed validation`);
  process.exit(1);
}
console.log(`\n${files.length} journey(s) valid`);

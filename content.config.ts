import { defineCollection, z } from "astro:content";
import { file, glob } from "astro/loaders";

/**
 * The editorial standard, expressed as a schema.
 *
 * Every constraint here exists to stop a specific failure:
 *   - word counts stop stops from becoming essays
 *   - sourceIds.min(1) stops unsourced claims from shipping
 *   - confidence forces an explicit epistemic position on every claim
 *   - alt.min(20) stops placeholder alt text
 *
 * If a rule here becomes inconvenient, that is the rule working.
 * Change it in a pull request with a reason, never by disabling validation.
 */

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
  id: z.string().regex(/^s\d+$/, "source ids are s1, s2, s3..."),
  kind: z.enum(["book", "paper", "article", "primary", "reference"]),
  author: z.string().min(2),
  title: z.string().min(4),
  year: z.number().int().min(-3000).max(2100),
  publisher: z.string().optional(),
  url: z.string().url().optional(),
  /** Why this source supports the claim. For the author's own review, not shown. */
  note: z.string().optional(),
});

const media = z.object({
  type: z.literal("image"),
  src: z.string().startsWith("/plates/"),
  alt: z.string().min(20, "alt text must describe the plate, not name it"),
  /** Renders on the bone plate with the shared grain treatment. Default true. */
  plate: z.boolean().default(true),
  caption: z.string().max(120).optional(),
});

const stop = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  /** Place and/or date. Set in the mono utility face. e.g. "Yemen, c. 1450" */
  kicker: z.string().max(24),
  title: z.string().max(60),
  body: z
    .string()
    .refine((s) => wordCount(s) >= 60, "stop body must be at least 60 words")
    .refine(
      (s) => wordCount(s) <= 110,
      "stop body must be at most 110 words; if it needs more, it is two stops",
    ),
  media,
  layout: z.enum(["fullbleed", "split", "quote", "figure"]).default("split"),
  confidence: z.enum(["established", "debated", "legend"]),
  sourceIds: z.array(z.string()).min(1, "every stop needs at least one source"),
});

const journeys = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/journeys" }),
  schema: z
    .object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      question: z
        .string()
        .max(70)
        .endsWith("?", "the page title is a question and ends with a question mark"),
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
      /** Per-journey override of --thread. Keep within the palette family. */
      accent: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .default("#9C3B22"),
      stops: z.array(stop).min(6).max(12),
      sources: z.array(source).min(3),
      related: z.array(z.string()).max(3).default([]),
    })
    /** Every sourceId on every stop must resolve against the journey bibliography. */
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

      /**
       * Every published journey must complicate its own thesis at least once.
       * A chain of purely "established" links, with no acknowledged dispute,
       * is almost always a sign that the research stopped at the popular story.
       */
      if (
        j.status === "published" &&
        !j.stops.some((s) => s.confidence === "debated")
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["stops"],
          message:
            'no stop is marked "debated". Every journey must acknowledge at least one genuine scholarly disagreement before it can be published.',
        });
      }
    }),
});

export const collections = { journeys };

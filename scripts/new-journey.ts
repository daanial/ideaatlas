/**
 * Scaffolds an empty journey JSON with required fields left blank for filling.
 * Usage: npm run new-journey -- my-slug
 */
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const slug = process.argv[2];
if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error("Usage: npm run new-journey -- <kebab-case-slug>");
  process.exit(1);
}

const dir = join(process.cwd(), "src/content/journeys");
mkdirSync(dir, { recursive: true });
const path = join(dir, `${slug}.json`);
if (existsSync(path)) {
  console.error(`Already exists: ${path}`);
  process.exit(1);
}

const scaffold = {
  slug,
  question: "?",
  title: "",
  dek: "",
  collection: "history",
  tags: [],
  readingMinutes: 6,
  status: "draft",
  publishedAt: new Date().toISOString().slice(0, 10),
  accent: "#9C3B22",
  hero: {
    src: `/plates/${slug}/hero.svg`,
    alt: "TODO: write meaningful alt text of at least twenty characters",
  },
  stops: [],
  sources: [],
  related: [],
};

writeFileSync(path, JSON.stringify(scaffold, null, 2) + "\n");
console.log(`Scaffolded ${path}`);
console.log("Fill stops (6–12), sources (≥3), and set status when ready. Do not invent citations.");

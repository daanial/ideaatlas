import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { createGzip } from "node:zlib";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const BUDGET = 90 * 1024;
const dir = join(process.cwd(), "dist", "_astro");

async function gzipSize(buf) {
  const chunks = [];
  await pipeline(
    Readable.from(buf),
    createGzip(),
    async function* (source) {
      for await (const chunk of source) chunks.push(chunk);
    },
  );
  return Buffer.concat(chunks).length;
}

try {
  statSync(dir);
} catch {
  console.error("No dist/_astro — run npm run build first");
  process.exit(1);
}

const files = readdirSync(dir).filter(
  (f) => f.endsWith(".js") && /Thread|engine|ScrollTrigger|gsap/i.test(f),
);
if (!files.length) {
  // fallback: any js
  files.push(...readdirSync(dir).filter((f) => f.endsWith(".js")));
}

let total = 0;
for (const f of files) {
  const gz = await gzipSize(readFileSync(join(dir, f)));
  total += gz;
  console.log(`${(gz / 1024).toFixed(1)}KB gzip  ${f}`);
}
console.log(`\nJourney-related JS: ${(total / 1024).toFixed(1)}KB gzip (budget ${BUDGET / 1024}KB)`);
if (total > BUDGET) {
  console.error("FAIL: over budget");
  process.exit(1);
}
console.log("OK: under budget");

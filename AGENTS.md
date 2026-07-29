# AGENTS.md

Rules for any AI agent working in this repository. Read `PRODUCT.md` then `ATLAS-BUILD-SPEC.md` before your first change. Cursor reads this file automatically; it also works as `.cursor/rules/atlas.mdc`.

## What this project is

**Idea Atlas** — a Cubexic product (`atlas.cubexic.com`) — is a static site of illustrated, sourced "journeys" that each answer one question in six minutes. The content is the product. The code exists to present it and to stop bad content from shipping. Voice: friendly, curious, DK-illustrated fun-fact energy — not dry academic prose.

## Hard rules

1. **Never weaken the content schema in `content.config.ts` to make a build pass.** If content fails validation, fix the content. If a rule is genuinely wrong, change it in its own commit with a written reason.
2. **AI may author journey content** into the schema (Cursor / Grok or Claude Sonnet at authoring time). You may draft stop bodies, kickers, titles, and structure. You may **not** invent citations, URLs, quotes, dates, or unverifiable facts. Fabricated citations are the single worst failure mode. Every `sourceIds` entry must resolve to a real source. Prefer scaffolding with `scripts/new-journey.ts` when starting empty; prefer a human skim before `status: published`.
3. **No runtime AI, no runtime third-party calls.** The production site makes no network requests except to its own origin and Cloudflare Web Analytics.
4. **No new dependency without justification in the PR description.** The dependency budget is deliberately small. Prefer 30 lines of local code over a 12KB package. **gsap** (+ ScrollTrigger) is the approved journey motion library.
5. **JS on a journey page stays under 90KB gzipped.** Check before adding a client island.
6. **`prefers-reduced-motion: reduce` must fully disable every animation.** Verify it after any motion change. This is a correctness requirement, not a polish item.

## Stack

Astro 5, TypeScript strict, Tailwind 4, GSAP + ScrollTrigger in one vanilla journey island (no React required for scroll), Cloudflare Pages.

Default to `.astro` components with zero client JS. The journey scroll engine is a single vanilla GSAP module (`Thread.astro` + `engine.ts`), not a React island — kept that way to stay under the 90KB budget.

## Design constraints

Use the tokens in `src/styles/tokens.css`. Never hardcode a colour.

```
--vitrine #12100E   --plate #E4DCCB   --thread #9C3B22
--verdigris #4E7A6E --brass #C9A227   --muted #8A8377
```

Type roles are fixed: Fraunces for display, Newsreader for body, IBM Plex Mono for kickers, labels, confidence chips and source numbers. Do not introduce a fourth family.

Forbidden, because they are the current defaults of machine-generated design and this site must not look machine-generated:
- cream page backgrounds, terracotta accents, purple-to-blue gradients
- glassmorphism, neumorphism, large border radii on content surfaces
- emoji in UI chrome
- animated gradients, floating blobs, particle backgrounds
- parallax on illustration plates
- more than one accent colour visible on screen at once

Motion inventory (complete — a fifth requires removing one):
1. Thread draw / scrub tied to scroll
2. Stop text enter (~400ms fade-and-rise)
3. Media crossfade (~250ms)
4. Active stop node fill (≤200ms)

## Accessibility floor

Non-negotiable and checked in CI:
- Every image has meaningful alt text; the schema enforces a 20-character minimum, but "image of a thing" passes the schema and fails review.
- Full keyboard navigation with a visible focus ring on `--thread`.
- Contrast AA against `--vitrine` for all text.
- Semantic landmarks; each stop is a `<section>` with an accessible name.
- The journey is completely readable with JavaScript disabled. The scroll engine is an enhancement, not the delivery mechanism.

## Working style

- Small commits, one concern each.
- When the spec and a request conflict, say so before proceeding rather than silently choosing.
- Do not scaffold features from phases that have not started. Check the phase gates in the spec.
- Related journeys and collection links are product-critical (engagement KPIs), not polish.
- If asked to add search, accounts, comments, a chatbot, or a CMS, point at the non-goals section and ask for confirmation first.

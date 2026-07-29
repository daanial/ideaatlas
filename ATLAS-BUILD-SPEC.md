# Idea Atlas — Build Specification v1.1

**Product name:** Idea Atlas  
**Publisher:** Cubexic product  
**Host:** `atlas.cubexic.com`  

Product truth lives in [`PRODUCT.md`](PRODUCT.md). This document is the build and editorial contract. When they conflict, update this file in its own commit with a written reason — do not silently diverge.

**v1.1 changes (from decisions locked in PRODUCT.md):** name Idea Atlas; GSAP + ScrollTrigger with 90KB journey JS budget; AI-authored content at authoring time; engagement KPIs via related/collection linking; friendly DK-illustrated voice.

---

## 1. Product definition

**One sentence.** Idea Atlas answers one curious question at a time, as a six-minute illustrated journey through the chain of events that produced the answer.

**The unit of product is the journey, not the page.** A journey is a curated, sourced chain of 6 to 12 stops that connects a familiar thing to its unfamiliar origins.

**Who it is for.** Curious generalists, 25 to 55, who read Aeon, watch Kurzgesagt, and spend long stretches on social media. They want the shape of an idea in about six minutes — illustrated, friendly, memorable — not a dry scholarly article. They still want to know the bibliography exists.

**The single job of a journey page.** Take a reader from "huh" to "I want to tell someone this" in under six minutes without lying to them once.

**Why this exists when Wikipedia does.** Wikipedia stores facts. Idea Atlas stores *connections*, and it grades its own confidence in each one. Closest editorial feel: DK Publishing illustrated nonfiction — fun facts, pictures first, curiosity over jargon.

**Success (engagement KPIs).** Time on site; how far readers advance through a journey; whether they continue into related journeys, collections, and other subjects. Internal linking is product-critical, not polish.

---

## 2. Non-goals (enforce these in review)

- No user accounts, comments, likes, or profiles.
- No runtime AI. Nothing calls a model in production. All generation happens at authoring time.
- No infinite feed. The homepage is a curated shelf, not a scroll.
- No chatbot. Phase 3 at the earliest, and only as an explanation-reframer over fixed content.
- No third-party analytics that require a cookie banner. Cloudflare Web Analytics only.
- No CMS in v1. Content is typed files in the repo, reviewed by pull request.
- No maps, timelines or graph views in v1. Media is images and text. Add specialised media types only when a journey genuinely fails without one.

---

## 3. Editorial standard (this is the product; treat it as a spec, not a guideline)

**Voice.** Friendly, curious, inviting. Written for people who live in social feeds: scannable, illustrated, fun-fact energy (DK Publishing), not dry fully scientific prose. Curiosity over jargon. Trust still shows — sources and confidence grades ship with every stop.

Every stop must carry:

1. **A body of 60 to 110 words.** Hard cap enforced in schema. If it needs more, it is two stops.
2. **At least one source** with a real citation. No source, no publish. Fabricated citations are the single worst failure mode.
3. **A confidence grade**, one of:
   - `established` — mainstream scholarly consensus.
   - `debated` — historians actively disagree; the page must say so in the body, and the UI shows a "Historians disagree" chip.
   - `legend` — a traditional story with no reliable evidentiary basis, presented as a story.
4. **Alt text** of at least 20 characters. Enforced in schema.

Every journey must carry a `sources` array of full citations and must link to `/method`, a public page describing exactly this standard.

**Causal language rules.** Use "coincided with", "made possible", "was one of several conditions for". Reserve "caused" for cases where you can cite someone credible saying so. Every journey must contain at least one stop that complicates its own thesis. A chain with no friction in it is propaganda for a nice idea.

**The AI rule, stated operationally.** Journeys are drafted by AI at authoring time (Cursor / Grok or Claude Sonnet) into the content schema. A model may fill stop bodies, kickers, titles, and structure. It may **not** invent citations, URLs, quotes, dates, or unverifiable facts. Every `sourceIds` entry must resolve to a real source in `journey.sources`. Publish still requires schema-valid sources and confidence grades. Prefer a human skim of published journeys when possible; the exact pre-publish citation review checklist is still **open** (see PRODUCT.md). Do not skip the standard to hit a content target; the content target exists to serve the standard, not the reverse.

---

## 4. Content model

Content lives in `src/content/journeys/*.json`, validated by zod through Astro content collections at build time. Build fails on invalid content. This is deliberate: the schema is the editorial standard made mechanical.

See `content.config.ts` for the drop-in schema and `example-journey.json` for a fully worked reference journey.

Shape summary:

```
Journey
  slug            string, kebab-case
  question        string, <= 70 chars, must end in "?"   ← the title of the page
  title           string, short display title
  dek             string, <= 160 chars, one-sentence promise
  collection      enum: history | belief | mind | science | language | making
  tags            string[]
  readingMinutes  int 3..8
  status          draft | published
  publishedAt     date
  hero            { src, alt, credit? }
  accent          hex, overrides the default thread colour per journey
  stops           Stop[] (6..12)
  sources         Source[] (>= 3)
  related         slug[] (0..3)   ← first-class for engagement; prefer ≥1 once a second journey exists

Stop
  id              string
  kicker          string, <= 24 chars (place or date, e.g. "Yemen, 1450")
  title           string, <= 60 chars
  body            string, 60..110 words
  media           { type: "image", src, alt, plate?: boolean }
  layout          fullbleed | split | quote | figure
  confidence      established | debated | legend
  sourceIds       string[] (>= 1, must resolve against journey.sources)

Source
  id, kind (book|paper|article|primary), author, title, year, url?, note?
```

Six collections, not nine. Nine categories across eight launch journeys makes the site look empty. Collapse: History, Belief, Mind, Science, Language, Making.

---

## 5. Information architecture

| Route | Purpose |
| --- | --- |
| `/` | Shelf of published journeys, one featured. No hero carousel. Clear next hops into collections and journeys. |
| `/j/[slug]` | The journey. The entire product. End screen drives related journeys + collection. |
| `/c/[collection]` | Collection index — a primary path for cross-subject reading, not a secondary archive. |
| `/method` | Editorial standard, confidence grades, how illustrations are made. Linked from every journey footer. Plain, friendly language. |
| `/about` | Short. Who made it, why; Idea Atlas as a Cubexic product. |
| `/random` | Server route, 302 to a random published journey. |
| `/rss.xml`, `/sitemap.xml` | Standard. |
| `/og/[slug].png` | Generated share card per journey. Build-time, not runtime. |

Deferred to phase 2+: `/daily`, search, bookmarks.

**Internal linking requirement.** Related journeys and collection links are acceptance criteria for the shelf and end screen. A journey that ends with nowhere to go fails the engagement KPI even if the prose is good.

---

## 6. The journey page: interaction spec

This is the only screen that matters. Build it first and build it well.

**Structure.** A vertical sequence of stop sections. Desktop: two columns, media pinned sticky in the left 55%, text scrolling in the right 45%. Mobile: single column, media above text, each stop a discrete card.

**The thread.** A 2px vertical line runs the full height of the journey, fixed to the left edge on desktop and hidden on mobile. It is drawn progressively as the reader descends, using a scroll-linked path animation (GSAP ScrollTrigger). Stop markers sit on it as small nodes. The active node fills with the accent colour. Clicking a node jumps to that stop.

This is the signature element. It is the visual argument of the whole product: ideas are a continuous line, not a list of facts. Spend the animation budget here and keep everything else still.

**Motion inventory (complete — a fifth animation requires removing one):**

1. Thread draw / scrub tied to scroll.
2. Stop text enter: opacity 0 → 1 and 12px translateY, ~400ms, `cubic-bezier(.2,.6,.2,1)`. No stagger, no scale, no blur.
3. Media crossfade between stops, ~250ms. No parallax. Parallax on illustrated plates reads as cheap.
4. Active stop node fill / accent on the thread, ≤200ms.

**Scroll behaviour.**

- Each stop section is `min-height: 100svh` on desktop, auto on mobile.
- Active stop detection via GSAP ScrollTrigger and/or a single IntersectionObserver with `rootMargin: "-45% 0px -45% 0px"`. One observer for all stops, not one per stop.
- On stop change: update the thread, update `history.replaceState` to `#stop-id`, preload the next stop's image.

**Keyboard.** `↓`/`→`/`Space` next stop, `↑`/`←` previous, `Home` top, `Esc` back to shelf. Visible focus ring on the thread nodes.

**Reduced motion.** `prefers-reduced-motion: reduce` disables the thread draw, all transitions, all crossfades, and node animation. Content must be fully readable and navigable with zero animation. Test this. It is not optional and it is where most scrollytelling sites fail. The journey must also be completely readable with JavaScript disabled; the scroll engine is an enhancement.

**End screen.** One line in friendly voice (e.g. "That is the end of this thread" / invite to continue), the journey's full source list rendered as a real bibliography, a link to `/method`, up to three related journeys, and a link into the journey's collection. The sources are the closing argument for trust; related + collection are the closing argument for depth.

---

## 7. Design direction

Deliberate constraint: **the reader is in a dark gallery, and the illustrations are the lit objects.** Everything that is not an illustration is quiet. Voice is DK-friendly; chrome stays gallery-quiet — friendliness is copy and illustration energy, not cluttered cards or emoji.

### Tokens

```css
--vitrine:  #12100E;  /* page ground, warm near-black gallery wall */
--plate:    #E4DCCB;  /* bone; used ONLY inside illustration plates and cards */
--thread:   #9C3B22;  /* minium red, the rubrication pigment. Thread, active state, links. */
--verdigris:#4E7A6E;  /* the "debated" chip, secondary labels */
--brass:    #C9A227;  /* featured journey only. Appears at most once per screen. */
--muted:    #8A8377;  /* captions, kickers, metadata */
```

Do not introduce a cream page background, a terracotta accent, or a purple-to-blue gradient. Those are the current defaults of machine-generated design and will make the site look like everything else.

Forbidden: glassmorphism, neumorphism, large border radii on content surfaces, emoji in UI chrome, animated gradients, floating blobs, particle backgrounds, more than one accent colour visible on screen at once.

### Type

- **Display:** Fraunces (variable; `wonk` on, `SOFT` low, optical size tuned per size). Used for the question and stop titles only.
- **Body:** Newsreader, 19px / 1.65 desktop, 17px / 1.6 mobile. Max measure 62 characters.
- **Utility:** IBM Plex Mono, uppercase, 11px, letter-spacing 0.08em. Used for kickers, dates, confidence chips, source numbers. Catalogue-card clarity; body prose carries the friendly voice.

Self-host via Fontsource. Subset aggressively. No font should exceed 40KB.

### Illustration

**Lock the art direction before writing any page code.** One direction, documented in `/art-direction.md` in the repo, containing the exact prompt prefix, the palette, the negative prompt, and three approved reference images.

Recommended direction: **19th-century lithographic plate** with DK illustrated-nonfiction energy — pictures lead, limited palette pulled from the tokens, visible paper grain, hand-hatched shading, no photorealism, no lens effects, no text in image.

**Consistency mechanism, because generators drift.** Do not rely on the prompt alone. Every image is post-processed identically in CSS:

```css
.plate {
  background: var(--plate);
  mix-blend-mode: multiply;      /* image sits ON the bone plate */
  filter: saturate(0.75) contrast(1.05);
}
.plate::after { /* shared paper-grain texture overlay, one 40KB tileable PNG */ }
```

This single treatment makes 500 images from five different generation sessions look like one collection. It is the highest-leverage decision in the whole visual system.

**Image budget.** Hero ≤ 180KB AVIF at 1600px wide. Stop plates ≤ 120KB AVIF at 1200px. Generate at 2048px, downscale, never ship the original.

---

## 8. Technical stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Astro 5, TypeScript strict | Static content site with islands. Zero JS by default. Content collections give typed, validated content natively. |
| Styling | Tailwind 4 with the tokens above defined as CSS variables in `@theme` | Matches the existing Cubexic setup. |
| Interactivity | React islands, `client:visible` only | The journey scroll engine is the only island. Everything else is static HTML. |
| Motion | **GSAP + ScrollTrigger**, imported only inside the journey island | Premium scroll-linked thread draw, text enter, media crossfade, node fill. Register plugins once in the island. |
| Content | JSON in `src/content/journeys`, zod schema; AI-authored at authoring time | Build-time validation = editorial standard enforcement. |
| Images | `astro:assets`, AVIF + WebP, explicit width/height | Prevents layout shift, handles the responsive set. |
| OG cards | `satori` at build time | No runtime cost. |
| Hosting | Cloudflare Pages (`atlas.cubexic.com`) | Cubexic product host. |
| Analytics | Cloudflare Web Analytics | No cookie banner required. |

**JS budget on a journey page: 90KB gzipped.** Covers React island + GSAP core + ScrollTrigger with headroom. Measure in CI or a npm script. If the island exceeds 90KB, trim imports and plugin surface before adding other client JS — do not add a second motion library.

**Lighthouse targets, enforced in CI:** Performance ≥ 95, Accessibility 100, LCP < 1.8s on Moto G4 / Slow 4G.

**Accessibility floor:** WCAG AA contrast against `--vitrine`; meaningful alt text; full keyboard navigation with visible focus ring on `--thread`; semantic landmarks; each stop is a `<section>` with an accessible name; journey readable with JS disabled.

---

## 9. Repository structure

```
/
├── PRODUCT.md                 # durable product truth (Impeccable); read before design work
├── AGENTS.md                  # rules for Cursor; read this first for agent work
├── ATLAS-BUILD-SPEC.md        # this file
├── art-direction.md           # locked illustration prompt + references
├── content.config.ts          # zod schema, the editorial standard as code
├── src/
│   ├── content/journeys/*.json
│   ├── components/
│   │   ├── journey/           # Thread.tsx (GSAP), Stop.astro, StopMedia.astro, ConfidenceChip.astro, EndScreen.astro
│   │   ├── shelf/             # JourneyCard.astro, CollectionRow.astro
│   │   └── ui/                # Kicker, Prose, Plate
│   ├── layouts/
│   ├── pages/
│   └── styles/tokens.css
├── public/textures/grain.png
└── scripts/
    ├── validate-content.ts    # runs in CI, fails on any editorial violation
    └── new-journey.ts         # scaffolds a journey JSON with empty required fields
```

---

## 10. Phases and acceptance criteria

### Phase 0 — Before any page code (do not skip)

- [ ] `PRODUCT.md` present and current.
- [ ] `art-direction.md` written, three reference plates generated and approved.
- [ ] **One complete journey authored in full**, as JSON, with real sources, before the renderer exists (`example-journey.json` / coffee journey may serve). If producing one journey to this standard is not viable, stop the project here.

### Phase 1 — The vertical slice

- [ ] Schema, validation script, CI gate.
- [ ] `/j/[slug]` renders the authored journey completely: GSAP thread, stops, confidence chips, end screen with bibliography **and** related/collection CTAs.
- [ ] Reduced motion verified. Keyboard navigation verified. Journey readable with JS off. Lighthouse targets met. Journey JS ≤ 90KB gzipped.
- [ ] Share card generation working.
- [ ] `/method` and `/about` (Cubexic) published.
- **Done when:** you can send one URL to a stranger and it is unambiguously good — and the end screen offers a clear next hop.

### Phase 2 — The shelf

- [ ] 8 published journeys, at least one per collection, at least two marked `debated` somewhere; published journeys carry meaningful `related` links where peers exist.
- [ ] Homepage shelf, collection pages, `/random`, RSS, sitemap — all optimized for cross-reading.
- [ ] Deploy to `atlas.cubexic.com`.
- **Done when:** eight journeys are live and each has been read end to end by someone who is not you; readers can move between subjects without dead ends.

### Phase 3 — Distribution (start this the week Phase 1 lands, not after Phase 2)

- [ ] Each journey ships with a 6-image carousel export for social, generated from the same plates.
- [ ] Three target communities identified per journey topic before it is written.
- [ ] One journey posted per week, with the post written for the community, not cross-posted.
- **Done when:** a journey has been read by 1,000 people who did not arrive from a link you personally sent. Do not build Phase 4 until this happens.

### Phase 4 — Only after Phase 3 succeeds

Search, daily journey, bookmarks, map and timeline media types, the AI reframer, links out to other Cubexic products.

The ecosystem idea is correct in principle and dangerous in sequence. Cross-linking four unfinished projects produces four unfinished projects that now depend on each other. Idea Atlas must stand alone first.

---

## 11. What will actually kill this project

Ranked by probability, so that the counter-measure is visible:

1. **Content fatigue at journey four.** Counter: eight journeys in the MVP, not fifty. Produce three before over-building the shelf.
2. **Silent quality drift / AI filler.** The tenth journey is thinner than the first, or citations are invented. Counter: schema minimums, CI gate, absolute ban on fabricated sources, prefer human skim before `published`.
3. **No distribution.** Counter: Phase 3 starts in parallel with Phase 2, and Phase 4 is blocked on a real traffic number.
4. **Dead-end journeys.** Readers finish and leave. Counter: related + collection links as Phase 1/2 acceptance criteria.
5. **Illustration inconsistency.** Counter: the locked prompt plus the shared CSS plate treatment.
6. **A factual embarrassment.** Counter: confidence grades, mandatory real sources, and at least one self-complicating stop per journey.

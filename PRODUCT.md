# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Curious generalists (roughly 25–55) who browse Aeon/Kurzgesagt-style ideas and spend long stretches on social media. They want the shape of an idea in about six minutes — illustrated, friendly, memorable — not a dry scholarly article. They still want to trust that sources exist.

## Product Purpose

Idea Atlas answers one curious question at a time as a six-minute illustrated journey through the chain of events that produced the answer. Success is time on site, how far readers advance through a journey, and whether they continue into related journeys, collections, and other subjects via internal links.

## Positioning

Stores *connections* (curated causal chains of 6–12 stops) and grades confidence on each stop (`established` / `debated` / `legend`), with mandatory sources. Not Wikipedia, not a feed, not a chatbot. Closest editorial feel: DK Publishing illustrated nonfiction — fun facts, pictures first, curiosity over jargon — published as a Cubexic product.

## Operating Context

Static site on Cloudflare Pages at atlas.cubexic.com. Content lives as typed JSON in the repo, validated at build time. Journeys are drafted by AI (Cursor / Grok or Claude Sonnet) into the content schema; publish still requires schema-valid sources and confidence grades. Reading ritual: enter on a question → scroll the thread of stops → finish at bibliography + related journeys → hop to the next thread.

## Capabilities and Constraints

- Routes: shelf `/`, journey `/j/[slug]`, collections `/c/[collection]`, `/method`, `/about`, `/random`, RSS/sitemap, build-time OG.
- No user accounts, comments, likes, or profiles. No runtime AI. No CMS in v1. No cookie-banner analytics (Cloudflare Web Analytics only).
- Journey motion: GSAP + ScrollTrigger inside one React island; journey JS budget 90KB gzipped; reduced motion disables all animation.
- **Open:** exact human review checklist for AI-drafted citations before `status: published`.

## Brand Commitments

- Product name: **Idea Atlas** (Cubexic product; hosted at atlas.cubexic.com).
- Voice: friendly, curious, inviting — interesting to heavy social-media readers; illustrated fun-fact energy (DK Publishing), not dry fully scientific prose.
- Visual system tokens and gallery metaphor are specified in ATLAS-BUILD-SPEC / art-direction (not redefined here).

## Evidence on Hand

- ATLAS-BUILD-SPEC.md, AGENTS.md, content.config.ts, example-journey.json (coffee journey reference).
- Do not fabricate testimonials, traffic numbers, or citations.

## Product Principles

1. The journey is the product — one question, six minutes, tell-someone payoff.
2. Trust is visible: sources and confidence grades ship with the story.
3. Curiosity over jargon — illustrated, friendly, scannable.
4. Depth through connection — related journeys and collections are first-class, not footnotes.
5. Motion serves the thread; reduced-motion users get the full story without animation.

## Accessibility & Inclusion

WCAG AA contrast on `--vitrine`; meaningful alt text; full keyboard journey navigation; `prefers-reduced-motion: reduce` disables all motion; journeys readable with JavaScript disabled.

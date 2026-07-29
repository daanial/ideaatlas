# Idea Atlas

Six-minute illustrated journeys. A [Cubexic](https://cubexic.com) product — ship target `atlas.cubexic.com`.

## Docs

- `PRODUCT.md` — product truth
- `ATLAS-BUILD-SPEC.md` — build + editorial contract
- `AGENTS.md` — agent rules
- `art-direction.md` — illustration lock

## Develop

```bash
npm install
npm run dev
npm run validate-content
npm run build
```

## Deploy (Cloudflare Pages)

Build command: `npm run build`  
Output directory: `dist`  
Or: `npx wrangler pages deploy dist --project-name=idea-atlas`

## Motion

Journey scroll uses **GSAP + ScrollTrigger** (vanilla island, ~47KB gzipped). `prefers-reduced-motion: reduce` disables animation.

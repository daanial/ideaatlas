# Art direction — Idea Atlas

Locked illustration direction for all journey plates. Change only in its own commit with a written reason.

## Direction

**19th-century lithographic plate** with DK illustrated-nonfiction energy: pictures lead, fun-fact clarity, hand-made mark-making. The reader is in a dark gallery; plates are the lit objects on bone paper.

## Prompt prefix (append subject after this)

```
19th-century lithographic plate illustration, hand-hatched shading, visible paper grain,
limited earth palette of warm bone paper #E4DCCB, minium red #9C3B22, verdigris #4E7A6E,
muted brass #C9A227, warm near-black ink #12100E, museum botanical / ethnographic print,
no photorealism, no lens flare, no depth-of-field, no modern UI, single centered subject,
DK educational book plate energy, curious and inviting, fine crosshatching
```

## Negative prompt

```
photorealistic, photograph, 3d render, CGI, glossy, neon, purple gradient, cream blog
background, terracotta flat illustration, emoji, text, typography, watermark, logo,
bokeh, cinematic lighting, anime, cartoon sticker, cluttered collage, glassmorphism
```

## Palette (must match site tokens)

| Role | Hex | Use in plate |
| --- | --- | --- |
| Ink / ground | `#12100E` | Line work, deep shade |
| Bone paper | `#E4DCCB` | Plate field (also CSS `--plate`) |
| Minium | `#9C3B22` | Sparse accent marks |
| Verdigris | `#4E7A6E` | Secondary tint |
| Brass | `#C9A227` | Rare highlight only |
| Muted | `#8A8377` | Soft midtones |

## CSS consistency (required on every plate)

Every plate image sits on `--plate` with multiply blend, slight desaturation, and a shared grain overlay. Do not rely on the generator alone — see ATLAS-BUILD-SPEC §7.

## Reference plates (approve before bulk generation)

Place approved references here once generated:

1. `public/plates/_refs/ref-01-botanical.png` — botanical specimen on bone field
2. `public/plates/_refs/ref-02-gathering.png` — small group in architectural interior, hatched
3. `public/plates/_refs/ref-03-object.png` — single artefact / vessel, catalogue clarity

Until those exist, journey plates may ship as temporary SVG placeholders under `public/plates/coffee/` matching content paths.

## Image budget

- Hero ≤ 180KB AVIF @ 1600px wide
- Stop plates ≤ 120KB AVIF @ 1200px
- Generate ~2048px, downscale, never ship the original generator output

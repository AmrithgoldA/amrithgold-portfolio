# Design tokens — as they exist today

Pulled from `tailwind.config.ts`, `src/index.css`, `index.html` and every class and inline style across `src/`. This is the inventory a Figma variables/library file would be built from — and the list of collisions worth resolving while doing it.

## Brand / accent

Seven near-identical purples are in use, none of them named as a token except the first:

| Value | Where | Token? |
|---|---|---|
| `#cbaeF9` | `custom-purple-icon`, timeline dots, dot glow | yes (Tailwind) |
| `#E2CBFF` | every conic-gradient ring, rail fill, scrollbar | no — inline, 8 places |
| `#393BB2` | the other end of every conic gradient, boot glow | no — inline, 5 places |
| `#6d4fa3` | Firefox scrollbar thumb | no |
| `#4c4fd6` | scrollbar hover | no |
| `purple-300` | "My Journey" heading, tagline word | Tailwind default |
| `purple-400` | contact tagline word | Tailwind default |

`#E2CBFF → #393BB2` is effectively the brand gradient — it's the spinning button ring, the timeline rail, and the scrollbar — but it's typed out by hand everywhere rather than defined once.

**Second, unrelated accent:** the hero highlight is `red-700 → orange-600` and the project card pin rings/stem are `red-500`/`red-600`. Nothing else on the site is warm. Whether that stays is one of the bigger redesign calls — right now the page has two accent systems that never meet.

## Surfaces

The page background is `rgb(0, 3, 25)` and it is hardcoded in six places: `index.html` (twice), `index.css` (three times), and as a GSAP constant in `CarrerHistory.tsx`.

Card and panel surfaces are drawn from three different Tailwind grey families, mostly interchangeably:

- `slate-950` ×6, `slate-900` ×3, `slate-800` (+ `/50`, `/60`)
- `neutral-950`, `neutral-900`, `neutral-600` ×9 (skeletons)
- `zinc-950`, `zinc-900`
- `black`, `black/85`, `#000103`, `#0f172a`, `#1e2631`, `#262626`

These are all within a few points of each other. One surface ramp (`surface/raised/overlay/skeleton`) would replace the lot.

Borders: `slate-800` ×4, `neutral-800`, `gray-700`, `white/[0.2]`, `white/[0.5]`, `#334155`, `#475569`.

## Text

| Usage | Value | Count |
|---|---|---|
| Everything — headings, body, labels, links | `text-blue-100` (#dbeafe) | 27 |
| Buttons, tagline | `text-white` | 13 |
| Secondary / meta | `slate-300`, `slate-400` | 5 |
| Disabled | `slate-500`, `slate-200` | 4 |

There is no heading-vs-body colour distinction: both are `blue-100`. Hierarchy is carried entirely by weight and size. That's a deliberate-looking choice but worth re-deciding.

## Type

One family: **Inter** (variable, 100–900, italic axis available), loaded non-blocking from Google Fonts. `font-family: 'inter'` in `index.css` is lowercase and unquoted-ish — it resolves, but the canonical name is `Inter`.

Sizes in use: `xs` ×6, `sm` ×8, `base` ×3, `lg` ×6, `xl` ×4, `2xl` ×1, `3xl` ×7, `4xl` ×2, `6xl` ×1.

- `text-3xl` is the section-heading size (×7) — consistent, good.
- The hero jumps `3xl` → `6xl` at `md` with nothing between.
- `2xl` and `4xl` are near-unused; the scale has gaps and orphans.

Weights: `900` (hero), `bold`, `semibold`, `medium`, `normal`. Line height is overridden ad hoc (`!leading-snug`, `!leading-7`, `md:!leading-10`).

## Radii

Eight of the nine Tailwind steps appear, with no evident rule: `full` ×19, `lg` ×12, `md` ×8, `3xl` ×6, `xl` ×2, `2xl` ×2, `sm` ×2, `none` ×1. Cards use `lg`, `2xl`, `3xl` and a computed `calc(1rem * 0.96)` depending on which component built them.

## Layout

- Content width: `max-w-6xl` (72rem) with `px-4`, used by all four sections.
- Section rhythm: `py-10` on each section, `mt-10`/`mt-12` under each heading.
- Breakpoints: `sm` 640, `md` 768, `lg` 1024 — `md` switches the projects grid, `lg` the career layout and hero type.
- Grid: projects `1 → 2 (md) → 3 (lg)`, career `1 → 2 (lg)`.

## Effects

- `boxShadow.input` — the only named shadow; everything else is inline (`0_8px_16px_rgb(0_0_0/0.4)` on pin cards, the dot's double glow).
- Glow pattern: `0 0 0 4px rgba(203,174,249,0.18), 0 0 16px rgba(203,174,249,0.6)` — the lit timeline dot.
- Backdrop blur: `10px` on modal and overlay.
- `animate-shimmer` (skeletons, submit button), `animate-pulse` (tagline), `animate-spin` 2s (button rings).

## What a Figma file would need defined

1. **Colour variables** — one brand ramp, the `#E2CBFF→#393BB2` gradient as a style, one surface ramp (4 steps), one text ramp (4 steps), one border ramp (2 steps). Decide the fate of the red/orange accent.
2. **Type styles** — Inter, 6–7 named styles with the hero gap filled, line heights baked in instead of `!important` overrides.
3. **Radius + spacing scales** — cut the radii to 3–4 values; keep the `max-w-6xl` / `py-10` rhythm.
4. **Components** — button (2 variants: gradient-ring, shimmer), input, card (project pin, career, skill), modal, timeline rail, skeleton, toast.
5. **Effects** — the glow, the pin shadow, the backdrop blur, as reusable effect styles.

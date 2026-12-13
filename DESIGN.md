# THE GERSON TIMES — art direction

The site is a **risograph-printed tabloid that came alive**. A front page about a
young front-end engineer who is "Certified Jobless", printed on warm newsprint,
over-inked in two spot colors, with manga-panel energy. Funny on the surface,
very precise underneath. It must feel hand-made and *printed*, never like a template.

## Palette (CSS vars in src/styles/tokens.css)
| token | value | use |
|---|---|---|
| `--paper` | #EFE7D6 | newsprint background |
| `--paper-2` | #E4D9C2 | darker paper, cards |
| `--ink` | #141210 | text, rules, heavy fills |
| `--red` | #FF4A1C | spot color 1 (hard-hat orange-red): emphasis, stamps, CTA |
| `--blue` | #1F5BFF | spot color 2 (riso blue): links, secondary, misregistration |
| `--yellow` | #FFD23F | rare highlighter accents only |

Dark "night edition" sections invert: `--ink` background, `--paper` text.

## Type
- Display: **Bricolage Grotesque Variable** — huge, tight (`letter-spacing:-0.04em`), weight 800, width/opsz axes for drama. Headlines go BIG (clamp up to 18vw).
- Editorial serif: **Instrument Serif** (regular + italic) — decks, pull-quotes, italics for jokes.
- Mono: **JetBrains Mono Variable** — datelines, metadata, labels, uppercase + tracked (`0.08em`).

## Signature devices (reuse these, see src/styles/base.css)
- `.rule`, `.rule--double`: newspaper column rules (1px / 3px+1px ink lines).
- `.misreg`: riso misregistration, text-shadow offset in red and blue.
- `.halftone`: CSS radial-gradient dot screen overlay.
- `.stamp`: rotated rubber-stamp label with rough border.
- Paper grain: global SVG noise overlay on `body::after` (already applied).
- Hard offset shadows (`box-shadow: 6px 6px 0 var(--ink)`), never soft blurry shadows.
- Corners are square. Borders are 2px ink.

## Motion principles
- GSAP + ScrollTrigger, smooth scroll by Lenis (see src/lib/motion.ts).
- Motion feels *mechanical and printed*: things slam in, stamp down, slide like paper,
  roll like a printing press. Use `power4.out`, `expo.out`, and the custom `"stamp"` ease
  (overshoot). Avoid floaty fades as the main effect.
- Every effect must respect `prefersReducedMotion` from src/lib/motion.ts: show the final
  state instantly and skip loops.
- Only animate transform/opacity/clip-path. No layout thrash.

## Accessibility rules
- Semantic landmarks, one `<h1>` (hero), logical h2/h3.
- Contrast AA: ink on paper, paper on ink, red is only for large text or decoration on paper
  (use `--red-ink` #C42F0A for small red text on paper).
- All interactive elements are real `<a>`/`<button>`, keyboard reachable, visible
  `:focus-visible` (3px blue outline + offset, already in base.css).
- Decorative canvases/images `aria-hidden="true"`; meaningful images have alt text.
- External links: `target="_blank" rel="noopener noreferrer"`.

# Access layout map

Desktop 456:3574 · Mobile 456:3695 (harmonised frames) · See [README](README.md) for rules and tokens.

## Header (floating)

Header component. Desktop `State=Scrolled`, mobile `State=MenuClosed`.

## 1. Page title

|         | Mobile                    | Desktop                                                     |
| ------- | ------------------------- | ----------------------------------------------------------- |
| Content | h1 "Access" (Step 3)      | h1 (Step 2) on c4–6                                         |
| Spacing | Top 112 (raw), bottom 3XL | Top Header clearance, bottom 3XL; fixed height 387 in Figma |

**Collapse** into a page header, as on the FAQ.

## 2. What we already do

Desktop: one grid section, rows with gap 3XL. Mobile: one column, gap 3XL, sides S, bottom L.

| Block                    | Mobile                                                                                                               | Desktop                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Good to knows            | Column gap S: h2, then accordions with L above (= XL in practice). **Collapse** the accordion wrapper's padding      | h2 c1–3; accordions c4–12, gap Para                                     |
| What we can't do yet     | Column gap S: h2, limitations (L above and below, = XL), closing paragraph                                           | h2 c1–3, row 2; content c4–9, gap Para                                  |
| Limitations (4)          | Column gap S; each item a column gap 2XS (title + text)                                                              | Same, but each item has a fixed height (106, 106, 82, 58). Let them hug |
| Buttons                  | Column gap S, both Secondary, full width                                                                             | c4–6 and c7–9, row 3                                                    |
| Asking for an adjustment | Column gap S: h2, lead paragraph in a wrapper with L above: **collapse** into a margin (S + L = XL from the heading) | h2 c1–3, row 4; lead c4–9, followed by a 1 × 16 spacer: **collapse**    |

**Button order**: no conflict. The pink button ("More about cosmos' principles") is on top on mobile and at c4 on desktop, so it comes first in the HTML. Only the Figma layer list is reversed, which doesn't affect the build.

Limitation titles ("Deaf and hard of hearing access" and so on) are h3, Step 0, TASA Orbiter (ADR 4). Bind them in Figma.

## 3. Images

Corrected against the harmonised frames:

- Desktop: three images as the last row of What we already do: 3:4 on c1–3, 3:2 on c4–9, 3:4 on c10–12, height 528.
- Mobile: one full-bleed square (1:1) image directly after the section.

Nothing comes between them in reading order, so one position serves both: the three images are the last children of the section. On mobile the two 3:4 images are hidden (`display: none`) and the middle one breaks out to full width with a 1:1 crop through `<picture>`. Decorative and lazy, as in ADR 5.

## 4. Footer

Footer and Post-footer credits.

## Open questions

1. ~~Mobile top clearance~~: resolved, fluid header clearance (ADR 3).
2. ~~Section bottom~~: resolved, 3XL on mobile (ADR 3).
3. ~~Button order~~: resolved, no conflict.
4. ~~h1 size~~: resolved, Step 3 at both sizes (ADR 4).

# Accessibility report

Target: WCAG 2.2 AA (AGENTS.md). Ticket #23. This is a first pass, run on 1 December 2026; the open items are listed at the end.

## How it was checked

Production build (`astro build`, served by `astro preview`), in Polypane at 320, 580 and 1280 wide:

- Polypane's accessibility audit (axe 4.14, WCAG AA rules plus best practices) on all four pages.
- Polypane's report: headings, landmarks, links, forms, focus order, HTML validation, console, meta, media, web vitals.

Automated checks find only part of all issues. A manual keyboard and screen reader pass is still to do.

## Results

| Page | axe (AA) | Other checks |
| --- | --- | --- |
| Homepage | Clean (after the 3 December contrast fixes) | No console errors. Placeholder `#` links (known) |
| About | Clean (after the 3 December contrast fixes) | CLS 0.63 at 1280 (see below) |
| FAQ | Clean (after the 3 December contrast fixes) | Clean |
| Access | Clean (after the 3 December contrast fixes) | Placeholder `#` links (known) |

No failures for names, roles, landmarks, headings, form labels or focus order.

### Contrast fixes (3 December 2026)

The pairs accepted on 29 and 30 November are fixed. Every brand fill behind light text, and brand-coloured text on the canvas, now uses an AA shade with pure white text. Each AA shade is the brand colour made darker in OKLCH lightness only (same chroma and hue), just far enough for white text to reach 4.5:1. `scripts/colour-tokens.mjs` (`pnpm colours`) computes them from the hex palette and writes them, with the whole palette in OKLCH, into `tokens.css`.

| Where | Before | Now | White text |
| --- | --- | --- | --- |
| Homepage header, mobile tagline, Drop-in tier, Schedule heading row | Azure 500 `#489eff` | Azure AA `#1b77d5` | 4.52 |
| About header, buttons, lead | Apricot 500 `#fc7104` | Apricot AA `#c35600` | 4.51 |
| Access header, flamingo buttons | Flamingo 600 `#ff3b82` | Flamingo AA `#e5156d` | 4.51 |
| FAQ header, buttons; Standard tier | Lime 700 / Lime 600 | Lime AA `#358701` | 4.55 |
| About, Our roots and Go deeper | Neutral 50 and 100 text on Apricot 700 | White text, same fill | 4.65 |

Text on the brand fills changed from off-white (Neutral 50) to white (`--color-text-invert`). Re-checked in Polypane at 364, 947 and 1700 on all four pages: no axe failures, no console errors, no overflow. The Schedule heading row only renders once the Schedule view is chosen, so it wasn't audited in the browser: it uses Azure AA with white text, 4.52:1 by the generator's check.

### HTML validation notes (kept on purpose)

The validator flags explicit `role="list"` on styled lists and explicit table roles on the pricing comparison table. They look deliberate (Safari drops list semantics when `list-style` is removed, and tables can lose their roles when their `display` changes), so they stay. Confirm before launch.

## AAA criteria that look met

Not a full AAA audit. To confirm in the manual pass:

- 2.3.3 Animation from Interactions: the header and Stones animations switch instantly with `prefers-reduced-motion`.
- 2.4.10 Section Headings: every section has a heading.

## Still to do (#23)

- 2.4.11 Focus Not Obscured on the mobile bar at 364: checked by hand by Francesco on 3 December 2026, done.
- Screen reader pass: not done, see below.

## Screen reader pass (not done)

Nobody on the project has a screen reader, so this pass can't be done by us. Automated checks and the keyboard pass cover names, roles, landmarks, headings, focus order and form labels, but not how the site actually sounds. We are relying on real feedback from screen reader users after launch, and will fix what is broken as it is reported. Parts most worth their attention: the Session type panel, the Moon mail form in the Side panel, the View selector, the music player and the Mobile menu.

## Layout sweep (3 December 2026)

All four pages at 320, 360, 390, 414, 600, 768, 900, 946, 947, 1280, 1440, 1700 and 1920 (dev server, each page in an iframe of that width). The document never scrolls sideways: `scrollWidth` equals `clientWidth` in every case. Elements that extend past the viewport are all decorative and clipped by their container: the homepage promo photo and run-on quote below 947, and the footer layer images on About, FAQ and Access below 947. No text is cut off. Covers 1.4.10 Reflow at the page level.

## Performance (3 December 2026)

Production build served by `astro preview`, Lighthouse on mobile and Polypane's layout-shift observer.

- **About CLS:** 0 at 364 and 1700. The earlier 0.29 to 0.63 no longer appears (the Header work since 1 December most likely fixed it). One shift of 0.094 remains at 947 wide and 420 tall: the fixed Music player grows from its bar to its full height about 1.5 seconds after load. It is a fixed overlay, so no page content moves, and it does not show at 364 or 1700.
- **Scores (mobile, About):** performance 100, accessibility 96, best practices 100, SEO 92. The Lighthouse tool failed on the other pages, so those were checked by resource weight only.
- **Weight:** About loads 274 KB; the homepage 1.1 MB, of which 549 KB was the newsletter texture. Photos are AVIF in responsive sizes, fonts are three subsetted WOFF2 files (109 KB), one script of 2.4 KB.
- **Fixed:** newsletter texture to WebP quality 60, 549 KB down to 369 KB, no visible change.
- **Ticketed:** the homepage HTML is 613 KB raw (68 KB with Brotli, which Netlify serves) because the Comparison table inlines the same Stones and Wordmark SVGs 18 times (409 KB). Worth moving to one `<symbol>` each, but it touches the shared SVG components and needs a visual check.

## Browserslist review (3 December 2026)

Targets: `>0.3%, baseline widely available with downstream` resolves to 177 browser versions. Floors: Safari and iOS 17.5, Firefox 126, Chrome and Edge 125, except the two entries below that come from `>0.3%` alone.

Every newer feature the CSS uses (cascade layers, nesting, `subgrid`, `color-mix()`, `:has()`, `:is()`, `round()`, range media queries, `text-wrap`, `scroll-driven animation` behind `@supports`, `@starting-style`, popover) is supported at those floors, checked against caniuse-lite. Enhancements that only partly work in some targets (`text-wrap: balance` and `pretty`, scroll-driven header animation, `scrollbar-width`) degrade without breaking anything.

**Gap:** Chrome 109 (the last Chrome for Windows 7 and 8) and UC Browser 15.5 lack CSS nesting and `subgrid`; Chrome 109 also lacks `color-mix()`. We use nesting in 21 rules and `subgrid` in the Header, What's on, Comparison table, Access and homepage layouts, so on those two browsers hover and focus styles, and the grid alignment of those layouts, would be missing. The build only prefixes and minifies, so nothing is lowered for them. ADR 9 says newer CSS is an enhancement with small fallbacks, which does not hold for nesting and `subgrid` here.

Decision (Francesco, 3 December 2026): drop them. The targets now end with `not chrome < 125, not and_uc > 0`, which leaves 175 versions with floors of Chrome and Edge 125, Firefox 126, Safari and iOS 17.5. Recorded in ADR 9.

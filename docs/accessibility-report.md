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
| Homepage | Only accepted contrast pairs fail | No console errors. Placeholder `#` links (known) |
| About | Only accepted contrast pairs fail | CLS 0.63 at 1280 (see below) |
| FAQ | Only accepted contrast pairs fail | Clean |
| Access | Only accepted contrast pairs fail | Placeholder `#` links (known) |

No failures for names, roles, landmarks, headings, form labels or focus order.

### Accepted contrast pairs

Accepted by Francesco on 29 and 30 November 2026, to check with a dedicated contrast tool. Any other contrast failure is a bug.

| Where | Selector | Pair | Ratio |
| --- | --- | --- | --- |
| Header (desktop nav, mobile Menu) | `.site-header` | Off-white on Azure 500 / Apricot 500 / Lime 700 / Flamingo 600 | 2.53 / 2.57 / 4.23 / 3.11 |
| Filled buttons | `.button` | Off-white on the page's brand colour | 2.57 to 4.23 |
| About lead | `.intro__lead` | Apricot 500 on off-white | 2.57 |
| About, Our roots | `.roots` | Light text on Apricot 700 | 3.79 and 4.27 |
| Homepage mobile tagline | `.tagline` | Azure 500 on off-white | 2.53 |
| Pricing tiers | `.tier` | Off-white on Azure 500 (Drop-in) and Lime 600 (Standard) | 2.53 and 3.01 |
| Schedule heading row | `.schedule__head` | Off-white on Azure 500 | 2.53 (not in the audit: the Schedule view is closed on load) |

Because these fail, the site does not yet conform to 1.4.3 Contrast (Minimum).

### HTML validation notes (kept on purpose)

The validator flags explicit `role="list"` on styled lists and explicit table roles on the pricing comparison table. They look deliberate (Safari drops list semantics when `list-style` is removed, and tables can lose their roles when their `display` changes), so they stay. Confirm before launch.

## AAA criteria that look met

Not a full AAA audit. To confirm in the manual pass:

- 2.3.3 Animation from Interactions: the header and Stones animations switch instantly with `prefers-reduced-motion`.
- 2.4.10 Section Headings: every section has a heading.

## Still to do (#23)

- ~~Layout sweep~~ Done on 3 December 2026 (see below).
- 2.4.11 Focus Not Obscured: desktop checked on 3 December 2026 (every focusable element outside the header, focused in turn at 1700: none ends up under the header; `scroll-padding-top` is 240px). Still to do: the mobile bar at 364. The scripted check timed out in the Mobile Phone pane, so do it by hand.
- Keyboard and screen reader pass: Session type panel, Moon mail modal, View selector, music player.
- About CLS: Polypane measured a layout shift of 0.29 to 0.63 on About, in every pane, all on `body` (it moves 8px up shortly after load). Not seen on the homepage. Cause not found yet.

## Layout sweep (3 December 2026)

All four pages at 320, 360, 390, 414, 600, 768, 900, 946, 947, 1280, 1440, 1700 and 1920 (dev server, each page in an iframe of that width). The document never scrolls sideways: `scrollWidth` equals `clientWidth` in every case. Elements that extend past the viewport are all decorative and clipped by their container: the homepage promo photo and run-on quote below 947, and the footer layer images on About, FAQ and Access below 947. No text is cut off. Covers 1.4.10 Reflow at the page level.

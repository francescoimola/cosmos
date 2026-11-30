# 7. Header states and the homepage h1

Figma variant names: Expanded, Scrolled (to be renamed Compressed), MenuClosed and MenuOpen. Docs and code use the glossary names.

Status: accepted, 29 November 2026

## Context

The homepage tagline ("cosmos hosts movement and rest sessions…") is the page's h1. On desktop it sits inside the expanded header, which compresses as the page scrolls. On mobile it is the first thing on the page, below the menu bar.

## Decision

- **One h1 at every width.** On the homepage, the tagline is passed into the Header component through a slot: `<Header expanded><h1 slot="tagline">…</h1></Header>`. In the HTML it comes after the logo and nav, inside `<header>`.
- **Desktop, homepage only:** the header starts as the Expanded header with the tagline and becomes the Compressed header as the page scrolls. The header stays in the page flow and is sticky, so it reserves its own height, whatever the tagline wraps to, and nothing reflows (amended 30 November 2026, #26; before, Hero clearance reserved the room).
- **Desktop, inner pages:** always the Compressed header, sticky. No tagline slot.
- **Mobile, all pages:** only the Mobile bar is fixed. It has no scroll behaviour; it opens downward into the Mobile menu when Menu is pressed. On the homepage the h1 sits in normal flow below it, as the first content on the page.
- **The animation:** the tagline wipes away except the word "cosmos", which stays in place and then moves into its slot in the Compressed header's grid, in line with the logo and nav. Alte Haas Grotesk is needed on the homepage for this.
- **Compressing hides the tagline visually only** (opacity, clip or height). Never `display: none` or `visibility: hidden`, which would remove the page's h1 from screen readers.
- **Animation:** CSS scroll-driven animation (`animation-timeline: scroll()`) inside `@supports`. Browsers without support get a small script that switches to the Compressed header at a scroll threshold, without scrubbing. With `prefers-reduced-motion: reduce`, the switch is instant.

## Consequences

- The h1 sits inside the banner landmark, so a "skip to content" link jumps past it. Accepted.
- The Header component owns the scroll behaviour. Pages only choose `expanded` or not.

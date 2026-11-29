# Cosmos website: context

Cosmos is an online somatic movement studio run by Lauren O'Hara and Ami Robertson. The site has four pages: Homepage, About, FAQ, Access. Designed in Figma, built in Astro. Nothing is built yet.

- Figma: file COSMOS-website (key `EI7D66i82mNne5zRHSD6w0`), page V1. Canvas: node `454:5215`.
- Reference frames are the ones named "(harmonised)". IDs are in [layout/README.md](layout/README.md).
- Layout maps: [layout/](layout/). Decisions: [adr/](adr/).

## Glossary

**Harmonised frame.** The Figma copy of a page with spacing snapped to tokens. This is the source of truth; the original frames are not.

**Section.** A top-level band of a page (What's on, Pricing, Go deeper). Becomes a `<section>` with a heading.

**Block.** A group inside a section that reads as one unit (a heading and its paragraphs, a card). Mobile spacing: gap S inside a block, XL between blocks.

**Collapse.** A Figma frame that exists only to add padding or margin to its child. It is not built as an element; its spacing moves onto the child or into the parent's gap.

**Module.** One 3XL unit (120 desktop, 96 mobile). Desktop card rows are two modules plus a gutter.

**Clearance.** Space above the first content to clear the floating header. Two fluid tokens: hero clearance (homepage, 96 to 360) and header clearance (inner pages, 96 to 240). Both are 96 on mobile, where the header bar is 39px tall on every page. See ADR 3.

**Step.** A type size on the Vignelli-style scale (Step -1, 0, 1, 2, 3, 4). Step 0 is body text.

**Mobile reading order.** The order content appears in on a 364px screen. The HTML follows it on every page.

**Fill.** A section with a background colour across the full width.

**Header states.** Expanded (desktop homepage, holds the tagline h1), Scrolled (compressed; desktop homepage after scrolling, and every desktop inner page), MenuClosed (mobile bar, all pages). See ADR 7.

**Tagline.** The homepage h1, "cosmos hosts movement and rest sessions…".

# Homepage layout map

Desktop 456:2281 · Mobile 456:2543 (harmonised frames, checked 29 November 2026) · See [README](README.md) for rules and tokens.

Sections in mobile reading order. "c4–12" means grid columns 4 to 12 of 12.

## Header (floating)

- Component: Header. Desktop `State=Expanded` (logo, tagline, nav). Mobile `State=MenuClosed` (logo, "cosmos", Menu).
- Absolute, on top of the first section.
- **Tagline** ("cosmos hosts movement and rest sessions…"): inside the Header on desktop; on mobile it is the first line of What's on (Step 3). One element in the HTML. See open questions.

## 1. What's on

|         | Mobile                                                                                                                                                                                                        | Desktop                                                                  |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Layout  | Column, gap 3XL                                                                                                                                                                                               | Grid 12. Title c1–3, filters c4–12                                       |
| Padding | Top 3XL (96), sides S, bottom 3XL                                                                                                                                                                             | Top Hero clearance, sides S, bottom 3XL                                  |
| Content | Tagline (mobile only position), h2 "What's on", View selector (a styled `<select>`: Session types, the default, or Schedule, the next eight sessions; see docs/integrations/junocal.md), WhatsOnType (Mobile) | h2, then a column (gap 3XL) with View selector and WhatsOnType (Desktop) |

## 2. Your first session's on us

|         | Mobile                                                        | Desktop                               |
| ------- | ------------------------------------------------------------- | ------------------------------------- |
| Layout  | Column, gap L (Figma uses a 2-row grid; collapse to a column) | Grid 12. Title c1–3, Promo card c4–12 |
| Padding | Top 0, sides S, bottom 3XL                                    | Top S, sides S, bottom 3XL            |

**Promo card** (one-off, not a component): fixed height 256, background image absolutely positioned behind, padding 2XS, stroke. Desktop: column with `space-between` (label top, code bottom). Mobile: column, gap 2XS, centred. Code row: "FIRSTSESSION" + copy button, gap S (desktop) / 2XS (mobile).

## 3. Artwork

- Stones component. Desktop `State=Compressed`, mobile `State=Expanded`.
- **Collapse** the section wrapper: one decorative element (`aria-hidden`), with the section's padding (S top on desktop, 0 on mobile; 3XL bottom) on the element.
- Each stone is a static SVG. At both sizes they start bunched together and spread out as the section scrolls past, ending at the State=Expanded positions (Figma 126:2395 and 442:2240). CSS scroll-driven animation, a small script for browsers without support, and the finished state for reduced motion (ADR 9).

## 4. Is this you?

|         | Mobile                           | Desktop                                                           |
| ------- | -------------------------------- | ----------------------------------------------------------------- |
| Layout  | Column, gap 3XL                  | Grid 12, row gap 3XL                                              |
| Block 1 | Column gap S: h2 + five messages | Same block at c4–9, row 1                                         |
| Message | Below block 1                    | c4–8, row 2                                                       |
| Images  | None here                        | Row 3: three images in a row, gap S, equal height (3:4, 3:4, 3:2) |

## 5. Not your regular downward dog

|        | Mobile                                                                            | Desktop                                                                                                                                                                          |
| ------ | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout | Column, gap 3XL                                                                   | Column, the whole block on c4–12                                                                                                                                                 |
| Title  | h2. **Collapse** the 6-column "Title" grid wrapper                                | h2 limited to 2 of 6 sub-columns; **collapse** the wrapper and use a max-width. Section top is 0 here, not S (the Title wrapper is 120 tall, so the table sits one module below) |
| Table  | Comparison table (Mobile): each label on its own row, the two values side by side | Comparison table (Desktop): three columns                                                                                                                                        |

## 6. Images and What to expect

This section is structured differently on each size.

**Mobile** (in order): image 16:9, full bleed (no side padding) → Info card "What to expect" → image 16:9 → Info card "What you'll need" → image 16:9 → Info card "Take it from us" → the two Link cards (column, gap S). In Figma each card sits in its own one-child section (top S, bottom 3XL): **collapse** those into one section with the cards and images as direct children.

**Desktop**: one grid section, row gap S. In the harmonised frame the rows hug their content (251, 299, 250), not a fixed 256; card 1 spans both rows:

| Item                                           | Placement      |
| ---------------------------------------------- | -------------- |
| Info card "What to expect"                     | c1–6, rows 1–2 |
| Info card "What you'll need"                   | c7–12, row 1   |
| Info card "Take it from us"                    | c7–12, row 2   |
| Link card (Half, Colour) "Access needs?"       | c1–6, row 3    |
| Link card (Half, Image) "Book a class already" | c7–12, row 3   |

The three 16:9 images exist only on mobile. See open questions.

## 7. Testimonials

|         | Mobile                                   | Desktop                                |
| ------- | ---------------------------------------- | -------------------------------------- |
| Layout  | Column, gap L                            | Grid 12, row gap 3XL                   |
| Content | h2, Run-on (Mobile), Pagination (Mobile) | h2 c1–6; Run-on c1–12; Pagination c5–8 |
| Fill    | Yes                                      | Yes                                    |

Testimonials come from the CMS (quote and initial each). Each page of the Run-on is one paragraph of inline testimonials, each followed by its styled initial. A fixed number per page, set in one place. Pages sit side by side in a scroll-snap strip, so the strip takes the tallest page's height; Pagination moves between them.

## 8. Pricing, Membership, Find support

**Desktop** is three grid sections:

- **Pricing**: h2 c1–12; "Drop-in" label c1–3 (**collapse** its wrapper into an h3); Drop-in options c4–12 (column, gap S: Pricing tier Drop-in + offer note).
- **Membership** (row gap XL): "Membership" c1–3; tiers c4–12 (column, gap S: Includes list with L bottom padding, then the Reduced, Standard and Supporter tiers); notes c1–3, row 2 (column, gap S, Step -1).
- **Find support**: h2 c1–3; Link card (Wide, Image, Button) c4–12.

**Mobile** is one column (gap 3XL, fill): h2 "Pricing" → Drop-in group (top rule, S top padding, column gap S) → Membership group (top rule, S top padding; Includes with L above and below, which is XL in practice) → notes → Find support Link card (Mobile, title inside the card).

Pricing tier inner layout: desktop 9-column grid on c4–12, outer columns 100 so the price, name and button line up with page columns; mobile stacks price, name, description, button.

## 9. Newsletter banner, footer

Components only: Newsletter CTA Banner, Footer, Post-footer credits (all with Desktop / Mobile).

## Open questions

1. ~~Tagline~~: resolved. It is the h1, slotted into the Header component; compresses with the header on desktop, sits in flow below the bar on mobile (ADR 7).
2. ~~Images~~: resolved (ADR 5).
3. ~~Find support heading~~: resolved (ADR 6).
4. ~~Mobile top clearance~~: resolved, fluid hero clearance (ADR 3).

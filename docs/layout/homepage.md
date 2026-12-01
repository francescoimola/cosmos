# Homepage layout map

Desktop 456:2281 · Mobile 456:2543 (harmonised frames, re-checked 29 November 2026 after the redesign; the original frames 358:1568 / 430:1682 are no longer a source) · See [README](README.md) for rules and tokens.

Sections in reading order. "c4–12" means grid columns 4 to 12 of 12. Where desktop and mobile disagree on order, see Inconsistencies at the end.

**Theme: azure.** Header Azure 500 (#489eff), mobile tagline Azure 500, Find support #0155a2, Newsletter banner #02386e, post-footer #001c3d.

## Header (floating)

- Component: Header. Desktop `State=Expanded` (logo, tagline, nav), 284 tall. Mobile `State=MenuClosed` (logo, "cosmos", Menu).
- **Tagline** is the h1 (ADR 7): inside the Header on desktop; on mobile the first line of What's on, Alte Haas Bold Step 3, Azure 500.

## 1. Top: What's on, Your first session, Artwork, Is this you

Desktop is **one grid section** (12 columns, row gap 3XL; padding Hero clearance, S, 3XL, S). Mobile is four sections (each padding 0 S 3XL, What's on top 3XL).

| Row (desktop) | Content                                                              | Desktop                         | Mobile                               |
| ------------- | -------------------------------------------------------------------- | ------------------------------- | ------------------------------------ |
| 1             | h2 "What's on", then View selector and WhatsOnType (column, gap 3XL) | h2 c1–3, the rest c4–12         | Tagline, h2, selector, types; gap 3XL |
| 2             | h2 "Your first session's on us" + Promo card                         | h2 c1–3, card c4–12             | h2, card                             |
| 3             | Artwork (Stones)                                                     | c1–12 (Stones 1257 wide, left)  | Own section                          |
| 4             | Is this you: h2 + **six** messages (new last one: "If you're after a gym workout…"), column gap S | c4–8 | Column gap S |

**WhatsOnType image:** 2:1 at both widths (changed from 3:2 on desktop, 30 November 2026).

**Promo card** (one-off): fixed height 256, background image behind, padding 2XS, stroke. Desktop column `space-between`; mobile column gap 2XS. Code row: "FIRSTSESSION" + copy button.

## 2. Images

- **Desktop only:** a row of three images on the page grid, with the gutter (S) at the sides and between them (changed from full bleed, 1 December 2026): 3:4 (c1–3), 3:4 (c4–6), 3:2 (c7–12). The portraits set the height; the wide image fills it.
- **Mobile only:** one 16:9 image, full bleed. It and the two 16:9 images in What to expect reuse the three desktop photos, in order (1 December 2026).

## 3. Not your regular downward dog

Desktop grid, h2 c1–3, Comparison table (Desktop) c4–12; padding S S 3XL S. Mobile column gap 3XL, padding S S 3XL S. Rows: Guidance, Movement, Rest, Your body, The point. Columns: Wellness as usual, then cosmos (desktop). See Inconsistencies for mobile.

## 4. Testimonials ("We swear these aren't paid endorsements")

|         | Desktop                                                                 | Mobile                          |
| ------- | ----------------------------------------------------------------------- | ------------------------------- |
| Layout  | Grid 12, row gap 3XL, padding 3XL S 3XL S, fill Neutral 100             | Column (grid 12×3, rows gap L), padding 0 S 3XL S, fill Neutral 100 (added 1 December 2026) |
| Content | h2 c4–9; Run-on c1–12; Pagination c5–8                                  | h2, Run-on, Pagination          |

Run-on as before: from the CMS, a fixed number per page, scroll-snap strip sized by the tallest page.

## 5. Image (16:9, full bleed)

Desktop: straight after Testimonials. Mobile: straight after Comparison. With one section order (see Inconsistencies) this is one image at both sizes.

## 6. What to expect

Same content at both sizes, different presentation.

**Desktop:** one grid section, rows hug, row and column gap S, padding S S 3XL S. No Info cards:

| Item                                                     | Placement                                   |
| -------------------------------------------------------- | ------------------------------------------- |
| Title "What to expect"                                   | c1–3, row 1                                 |
| Six bulleted items (List Item: bullet + text)            | c4–6, c7–9, c10–12 × rows 1–2, read row by row |
| Title "What you'll need" + details                       | title c1–3, details c4–6, row 4             |
| Link card (Half, Image) "Book a class already"           | c7–12, row 4                                |
| Title "A fair warning" + details (new; replaces "Take it from us") | title c1–3, details c4–6, row 6   |
| Link card (Half, Colour) "Access needs? Here's how we make sessions work for you" | c7–12, row 6 |

All three titles are Step 2 SemiBold (the h2 size). Rows 3 and 5 are empty spacers in Figma; read them as extra space between groups.

**Mobile:** Info card "What to expect" (the six items) → image 16:9 → Info card "What you'll need" → image 16:9 → Info card "A fair warning" → Link card "Access needs?" → Link card "Book a class already" (gap S). Figma wraps each in its own section: **collapse** into one section. The two images are mobile only.

## 7. Pricing and Membership (fill Neutral 100)

**Desktop**, two grid sections:
- **Pricing** (padding S S 3XL S): h2 c1–6, row 1; "Drop-in" h3 c1–3 and Drop-in options c4–12 (Pricing tier Drop-in, fill Azure 500; offer note), row 2.
- **Membership** (padding S S 3XL S): "Membership" c1–3; tiers c4–12 (Includes with L below, then Reduced (no fill), Standard (#42a204), Supporter (#164200)); notes c1–3, row 2, Step -1.

**Mobile**: one section, column gap 3XL: h2 → Drop-in group (top rule, S top, gap S) → Membership group (Includes with L above and below) → notes.

Pricing tier: desktop 9-column grid on c4–12; mobile stacks price, name, description, button.

## 8. Find support (own section)

The shared Find support banner ([FAQ map, section 7](faq.md#7-find-support); `src/components/FindSupport.astro`), a **full-width section** after Pricing and before the Newsletter banner at both sizes. Its title is the only h2 at both widths. ADR 6 is superseded.

## 9. Newsletter banner, footer

Components: Newsletter CTA Banner (#02386e), Footer, Post-footer credits (#001c3d).

## Inconsistencies: decisions (30 November 2026, Francesco)

1. **Testimonials position:** the desktop order at both widths (Comparison → Testimonials → 16:9 image → What to expect → Pricing). Inside What to expect, mobile keeps its own arrangement (Info cards split by the two mobile-only images, Access card before Book a class); desktop places them with the grid.
2. **Link card order:** mobile order in the HTML (Access needs, then Book a class); on desktop each sits beside its group (Book a class beside What you'll need, Access beside A fair warning).
3. **Comparison table columns:** cosmos first.
4. **Find support copy:** the mobile copy (two paragraphs), on the homepage and the FAQ.
5. **Testimonials:** title TASA Bold at Step 3. Fill at both widths (1 December 2026); 3XL top padding on desktop only.
6. **Membership tier copy:** the mobile frame's copy (Reduced £15, Standard £29, Supporter £55, each with its own description). On mobile the price shows only in the button.
7. **Contrast** (post-launch check): Azure 500 with off-white (header, mobile tagline, Drop-in tier) and off-white on Lime 600 (Standard tier) are below AA; listed in `tests/a11y.spec.ts`. The Schedule's heading row (off-white on Azure 500, #9) is the same pair and is listed too.

Pricing and Membership were merged into one Pricing section in Figma on 30 November 2026: Pricing title, then Drop-in, then Membership, then the notes, rows 3XL apart on desktop.

Header animation (#17): on desktop the Expanded header is fixed and compresses as the page scrolls; the tagline wipes back to "cosmos", which moves into the wordmark's place. Without JavaScript it sits at the top of the page and scrolls away.

## Resolved earlier

- Tagline (ADR 7), images (ADR 5), Find support heading (since replaced by the shared banner), mobile top clearance (ADR 3).

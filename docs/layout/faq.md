# FAQ layout map

Desktop 456:3140 · Mobile 456:3360 (harmonised frames) · See [README](README.md) for rules and tokens.

## Header (floating)

Header component. Desktop `State=Scrolled`, mobile `State=MenuClosed`.

## 1. Page title

|         | Mobile                                   | Desktop                                                     |
| ------- | ---------------------------------------- | ----------------------------------------------------------- |
| Content | h1 "Frequently asked questions" (Step 3) | h1 (Step 2) on c4–8                                         |
| Spacing | Top 112 (raw), bottom 3XL                | Top Header clearance, bottom 3XL; fixed height 387 in Figma |

**Collapse** the one-child section into a page header: the h1 with top padding for the clearance and a margin of 3XL below.

## 2–5. Question groups

The four groups share one pattern: Our sessions, In a session, Is cosmos for me?, Prices and booking.

|            | Mobile                        | Desktop                            |
| ---------- | ----------------------------- | ---------------------------------- |
| Layout     | Column, gap S                 | Grid 12: title c1–3, content c4–12 |
| Padding    | Top 0, sides S, bottom 3XL    | Top S, sides S, bottom 3XL         |
| Title      | h2 (Step 1)                   | h2 (Step 1)                        |
| Accordions | Direct children of the column | Column, gap Para                   |

**Our sessions** has a lead paragraph before the accordions.

- Desktop: lead, a 1 × 16 spacer frame, then accordions (gap Para). **Collapse** the spacer into a margin below the lead.
- Mobile: the lead sits in a wrapper ("Frame 20", padding S above and below, gap 2XS). **Collapse** it into a margin of S above and below the paragraph, so heading → lead → accordions are L apart.

**Prices and booking** on desktop also holds:

- the "Do you have a question…" intro, c4–9, row 2;
- two Secondary buttons, c4–6 and c7–9, row 3 (row gap 3XL).

On mobile these move to their own section (next).

## 6. Extra info (mobile only as a separate section)

Column, gap 3XL, sides S, bottom 3XL: intro paragraph, then the two buttons in a column (gap S).

Same content as the end of Prices and booking on desktop. In the HTML it stays inside Prices and booking (mobile order is identical); only the spacing changes.

## 7. Find support

|         | Mobile                                                    | Desktop                                           |
| ------- | --------------------------------------------------------- | ------------------------------------------------- |
| Layout  | The Link card (Wide, Mobile) alone; title inside the card | Grid 12: h2 c1–3, Link card (Wide, Desktop) c4–12 |
| Padding | Sides S, bottom L                                         | Top S, sides S, bottom 3XL, fill                  |

## 8. Footer

Footer and Post-footer credits.

## Open questions

1. ~~h1 size~~: resolved, Step 3 at both sizes (ADR 4).
2. ~~Mobile top clearance~~: resolved, fluid header clearance (ADR 3).
3. ~~Find support heading~~: resolved, two h2s, one shown per size (ADR 6).
4. ~~Find support bottom~~: resolved, 3XL on mobile (ADR 3).

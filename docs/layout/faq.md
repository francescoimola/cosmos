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
- Mobile: the lead sits in a wrapper ("Frame 20", padding S above and below, gap 2XS). **Collapse** it into a margin of S below the paragraph, so lead → accordions are L apart. The heading sits S gap plus L margin above the lead, matching the section headers on Access.

**Prices and booking** on desktop also holds:

- the "Do you have a question…" intro, c4–9, row 2;
- two Secondary buttons, c4–6 and c7–9, row 3 (row gap 3XL).

On mobile these move to their own section (next).

## 6. Extra info (mobile only as a separate section)

Column, gap 3XL, sides S, bottom 3XL: intro paragraph, then the two buttons in a column (gap S).

Same content as the end of Prices and booking on desktop. In the HTML it stays inside Prices and booking (mobile order is identical); only the spacing changes.

## 7. Find support

The Find support banner (Figma 463:7853 desktop, 456:2611 mobile), changed 29 November 2026: a full-width Azure 800 section that is one link, with its title as the only h2 at both widths (so ADR 6's two headings no longer apply).

|         | Mobile                                                       | Desktop                                                      |
| ------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| Layout  | Column, gap L: title with a small arrow beside it, then body | Grid 8: title c1–2, body c3–6, large arrow at c8             |
| Padding | Top S, sides S, bottom 3XL                                   | Top S, sides S, bottom 3XL                                   |

## Alignment (desktop, FAQ and Access)

- Section content ends on column 9 (c4–9), so the accordion toggles line up with the third nav column.
- Each h2 shares its baseline with the first line beside it (lead text or first question).

## 8. Footer

Footer and Post-footer credits.

## Open questions

1. ~~h1 size~~: resolved, Step 3 at both sizes (ADR 4).
2. ~~Mobile top clearance~~: resolved, fluid header clearance (ADR 3).
3. ~~Find support heading~~: resolved, one h2 inside the banner at both sizes (the banner replaced the ADR 6 layout).
4. ~~Find support bottom~~: resolved, 3XL on mobile (ADR 3).

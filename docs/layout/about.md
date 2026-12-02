# About layout map

Desktop 456:2846 · Mobile 456:2996 (harmonised frames) · See [README](README.md) for rules and tokens.

Sections in mobile reading order.

## Header (floating)

Header component. Desktop `State=Scrolled`, mobile `State=MenuClosed`.

## 1. Introduction and the two of us

|                      | Mobile ("About Hero")                                                                        | Desktop ("About Introduction")                                                                                                                            |
| -------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout               | Column (Figma: 12-col grid, 4 rows, row gap S; every item spans 12, so collapse to a column) | Grid 12, row gap S                                                                                                                                        |
| Padding              | Top 3XL (96), sides S, bottom L                                                              | Top Header clearance, sides S, bottom 3XL                                                                                                                 |
| Lead statement       | h1 (Step 3). Wrapper "Overview" adds 96 below: **collapse** into a margin of 3XL on the h1   | h1 (Step 4), row 1. Same wrapper with 3XL below: **collapse**, margin 3XL. Figma places it on c1 with span 1 but the text runs full width: treat as c1–12 |
| Who's behind Cosmos  | h2 + intro, column gap S, L below (= XL in practice)                                         | c1–6, row 2. Column gap S. Fixed height 120 in Figma: let it hug                                                                                          |
| Person (Ami, Lauren) | Name → portrait (3:2) → bio paragraphs. Column gap S; L below Ami                            | c1–6 and c7–12, row 3. Portrait (3:2) → name → bio. Column gap S                                                                                          |

**Order differs inside the person card**: mobile puts the name above the portrait, desktop puts the portrait first. HTML is name (h3), portrait, bio; desktop moves the portrait up with `order` (ADR 1).

## 2. Image (mobile only, 1:1)

The three mobile-only images (this one and sections 4 and 6) reuse the three desktop photos from Our work (1 December 2026): the figure, then the sea, then the lights. All three are 1:1 below 59.1875em (changed the same day from 2:3, 9:16 and 16:9).

A full-width image between sections. See open questions.

## 3. Our work isn't perfect

|         | Mobile                                                                                                                                 | Desktop                                              |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Layout  | Column, gap S, fill                                                                                                                    | Grid 12, row gap 3XL, fill                           |
| Padding | Top S, sides S, bottom L                                                                                                               | Top S, sides S, bottom 3XL                           |
| Title   | h2                                                                                                                                     | h2 c1–2                                              |
| Body    | Paragraphs in a wrapper with L above and below: **collapse**. Gap S between paragraphs, XL around the group. "Last updated" is Step -1 | Paragraphs c4–9, gap Para. "Last updated" is Step 0  |
| Images  | None                                                                                                                                   | Row 2: image 3:2 c1–6, portraits 3:4 c7–9 and c10–12 |
| Buttons | Two Secondary buttons stacked                                                                                                          | c4–6 and c7–9, row 3                                 |

## 4. Image (mobile only, 1:1)

## 5. Our roots

|               | Mobile                                                                                   | Desktop                                                                       |
| ------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Layout        | Column, gap S, fill                                                                      | Grid 12, row gap XL, fill                                                     |
| Padding       | Top S, sides S, bottom L                                                                 | Top S, sides S, bottom 3XL                                                    |
| Title         | h2                                                                                       | h2 c1–3                                                                       |
| Intro         | Paragraphs with L above and below (= XL in practice): **collapse**                       | c4–9, gap Para                                                                |
| "Our lineage" | Label                                                                                    | Label c1–3, row 2                                                             |
| Teachers      | Grid 2 × 3, gaps S, L below. Card: column gap 3XS, padding 2XS (L at the bottom), stroke | Grid 3 × 2 on c4–11, gaps S. Card: fixed height 120 (one module), padding 2XS |
| Inspirations  | Label, then text                                                                         | Label c1–2, text c4–9, row 3                                                  |

## 6. Image (mobile only, 1:1)

## 7. Go deeper

|         | Mobile                                                     | Desktop                                        |
| ------- | ---------------------------------------------------------- | ---------------------------------------------- |
| Layout  | Column, gap 0, fill                                        | Grid 12, fill                                  |
| Padding | Top S, sides S, bottom L                                   | Top S, sides S, bottom 3XL                     |
| Content | h2, then a column (gap S, L above): body + five Accordions | h2 c1–2; body + five Accordions c4–9, gap Para |

## 8. Footer

Footer and Post-footer credits.

## Open questions

1. ~~Images~~: resolved, both sets in the HTML, decorative, lazy, one set of photos (ADR 5).
2. ~~Section bottoms on mobile~~: resolved, 3XL (ADR 3). The L values in the tables above are superseded.
3. ~~Mobile top clearance~~: resolved (ADR 3).
4. ~~h1 size~~: lead statement is Step 4 at both sizes (ADR 4).

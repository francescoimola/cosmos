# Layout maps

Source: Figma file COSMOS-website (key EI7D66i82mNne5zRHSD6w0), page V1. The reference frames are the "(harmonised)" copies. About, FAQ and Access were mapped from them; the homepage map was drawn from the original frame and re-checked against the harmonised one on 29 November 2026.

| Page     | Desktop frame (1700, mode Max) | Mobile frame (364, mode Min) | Map                        |
| -------- | ------------------------------ | ---------------------------- | -------------------------- |
| Homepage | 456:2281 (sections 5–9: 358:1568) | 456:2543 (sections 5–9: 430:1682) | [homepage.md](homepage.md) |
| About    | 456:2846                       | 456:2996                     | [about.md](about.md)       |
| FAQ      | 456:3140                       | 456:3360                     | [faq.md](faq.md)           |
| Access   | 456:3574                       | 456:3695                     | [access.md](access.md)     |

These maps describe structure and spacing only. They are not code yet.

## Build rules

1. **HTML follows the mobile reading order.** Screen readers and keyboards follow source order, so it should match what people read on a phone. Desktop rearranges with grid placement.
2. **Flexbox by default, grid only for side by side.** A vertical stack is a flex column with `gap`. A 12-column grid is used only where items sit next to each other and need to line up with the page columns. Buttons with an arrow are a flex row with `justify-content: space-between`.
3. **Figma-only wrappers don't become elements.** Where a Figma frame exists only to give its single child padding or a margin, the spacing goes on the element itself (margin on a paragraph, padding on a heading) or into the parent's `gap`. These are marked **collapse** in the maps.
4. **Every spacing value is a token.** No raw numbers in CSS.
5. **Images that change place between mobile and desktop get a decision each.** Listed under "Open questions" in each map.

## Spacing tokens (Utopia, fluid)

| Token | 1700px | 364px | Use                                             |
| ----- | ------ | ----- | ----------------------------------------------- |
| 3XS   | 5      | 4     | Tight pairs (label and note in a small card)    |
| 2XS   | 10     | 8     | Card insets, small gaps                         |
| S     | 20     | 16    | Column gutter, side margins, gap inside a block |
| L     | 40     | 32    | Larger inset, gaps between groups on desktop    |
| XL    | 60     | 48    | Formula, not a token: L + S. Gap between blocks on mobile |
| 2XL   | 80     | 64    | Formula, not a token: L × 2. Compressed header bottom padding only |
| 3XL   | 120    | 96    | One module. Section bottom padding, big gaps    |
| Para  | 24     | 19.2  | Gap between paragraphs (one line of body text)  |

Clearance below the floating header (page structure, not spacing):

| Token            | 1700px | 364px     | Notes                                                                                                      |
| ---------------- | ------ | --------- | ---------------------------------------------------------------------------------------------------------- |
| Hero clearance   | 360    | 288       | 3 × 3XL. Homepage, desktop only in practice                                                                |
| Header clearance | 240    | 192       | 2 × 3XL. Inner pages, desktop                                                                              |
| Both clearances  |        | 96 at 364 | Fluid over the full range: hero 96 to 360, header 96 to 240. No separate mobile value; 112 dropped (ADR 3) |

Still in the original frames, but folded into S in the harmonised copies: **Row gutter** (16 / 12.8) on desktop About, FAQ and Access.

## Patterns that repeat

**Desktop section.** 12-column grid, column gap S. Padding: top S (Row gutter on inner pages), sides S, bottom 3XL. Section title on columns 1–3, content on columns 4–12 (or 4–9 for running text).

**Mobile section.** A flex column with side padding S and bottom padding 3XL on every page (ADR 3; the L in the About and Access frames is changed). No grid unless items sit side by side.

**The mobile S + L rhythm.** On mobile, many blocks sit in a wrapper frame with an extra L of padding above or below, inside a column whose gap is S. The result is always S + L, which is exactly **XL** (48 on mobile). In CSS this needs no wrapper: use `gap: S` inside a block and `gap: XL` between blocks (or a margin of XL on the block).

**Paragraph stacks.** Desktop running text uses a gap of Para between paragraphs. Mobile uses S.

## Components

Each component has a Desktop and Mobile variant (Viewport property) unless noted. In Astro these become components with the variant handled in CSS, not separate markup, wherever the content is the same.

Header (Expanded, Scrolled, MenuClosed) · WhatsOnType · View selector · Stones · Image aspect ratio · Info card · Link card · Comparison table · Run-on · Pagination · Pricing tier · List · Accordion · Button (Secondary) · Newsletter CTA Banner · Footer · Post-footer credits.

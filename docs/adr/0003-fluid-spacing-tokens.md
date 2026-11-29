# 3. Spacing uses Utopia fluid tokens only

Status: accepted, 29 November 2026

## Context

The design is drawn at 364px and 1700px. Spacing should scale between them without breakpoint-by-breakpoint values.

## Decision

Every spacing value in CSS is a token. No raw numbers.

| Token | 1700px | 364px |
| ----- | ------ | ----- |
| 3XS   | 5      | 4     |
| 2XS   | 10     | 8     |
| S     | 20     | 16    |
| L     | 40     | 32    |
| XL    | 60     | 48    |
| 2XL   | 80     | 64    |
| 3XL   | 120    | 96    |
| Para  | 24     | 19.2  |

- Clearances are fluid custom pairs over the full range, with no media query:
  - Header clearance (inner pages): 3XL at 364 to 2 × 3XL at 1700 (96 to 240).
  - Hero clearance (homepage): 3XL at 364 to 3 × 3XL at 1700 (96 to 360).
  - The raw 112 on mobile FAQ and Access is dropped. The mobile header is 39px tall, so 96 clears it.
  - Values between 364 and 1700 are interpolated and haven't been designed. That is accepted.
- XL is a standard Utopia step and equals L + S, which is why the mobile S + L rhythm lands on it.
- 2XL is used for the Compressed header's bottom padding (a raw 80 in Figma).
- Para is allowed only between paragraphs.
- Mobile rhythm: gap S inside a block, XL between blocks, 3XL at the bottom of every section (including before full-bleed images and before the footer). Sections are separated by more space than blocks are.

## Consequences

- Any value in Figma that isn't one of these (for example a raw 112) is either changed to a token or recorded as a new token in an ADR.

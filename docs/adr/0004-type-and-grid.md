# 4. Type follows the Vignelli Canon; 12-column grid

Status: accepted, 29 November 2026

## Decision

- Few type sizes (Steps), flush left, no centred running text.
- TASA Orbiter for headings, Lora for body.
- Alte Haas Grotesk for display: the homepage tagline (h1) and the About lead statement (h1). Loaded only on those two pages.
- The "cosmos" wordmark in the header is part of the logo SVG on About, FAQ and Access. On the homepage it is live text from the tagline, because the tagline animates into it (ADR 7).
- Source files are in `/fonts` (TTF: TASA Orbiter variable, Lora variable and italic, Alte Haas Grotesk Regular and Bold). They are self-hosted, converted to subset WOFF2 for the site. Lora and TASA Orbiter are OFL; Francesco holds the Alte Haas Grotesk licence.
- Light mode only for this phase. The Figma Dark mode variables are not built.
- Page grid: 12 columns, gutter S, side margins S.

## Consequences

- Every text style maps to a Step. Text without a Step token in Figma is bound to one before build.
- One Step per role at every size. Steps are fluid, so the size changes already. A role never switches Step at a breakpoint.
  - Page title (FAQ, Access h1): Step 3. Figma has Step 2 on desktop; change it.
  - About lead statement (h1): Step 4. Figma has Step 3 on mobile; change it.
  - Access limitation titles: h3, Step 0, TASA Orbiter.

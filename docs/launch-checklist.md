# Before launch

Things that are deliberately unfinished so the design can be tested now. Ticket #23 (Pre-launch checks) covers them.

## Run the check

```
pnpm check:launch
```

It builds the site and lists every placeholder left, then fails until there are none:

- **Images** (`data-todo="image"`): grey boxes at the right ratio, standing in for photos. Supply the photo to the `ImageSlot` in that position.
- **Links** (`data-todo="link"`): links pointing at `#` until their address is known. Set them in `src/data/site.json` (Instagram, Terms of Business and Privacy notice, the designer credit) or in the page's YAML in `src/content/pages/`.
- **Copy notes**: any `[bracketed note]` left in `src/content/`, for copy still to come from the client.

## Also check by hand

- Links: open every link in a private window, including the support resources document. `pnpm check:launch` only finds missing addresses, not broken ones.
- Code formatting: `npx biome check src` reports format errors. Before launch, either set Biome's formatter to match the existing style and format once in its own commit, or turn the formatter off where it disagrees. See section A of `docs/reports/biome-2026-12-01.md`.
- Access: the second button's label reads "How work is imperfect, here's how". Confirm the wording.
- About footer: the Figma footer photo has an apricot tint on About. Supply a baked version if wanted.
- Colour contrast: no automated test guards it. Run Polypane's accessibility audit (WCAG AA) on all four pages, in all panes. Any contrast failure is a bug: since 3 December 2026 there are no accepted pairs (see `docs/accessibility-report.md`). Open the Schedule view on the homepage too, as its heading row is hidden on load.
- Screen reader: we can't test with one. After launch, ask for feedback from screen reader users and fix what is reported. See `docs/accessibility-report.md`.

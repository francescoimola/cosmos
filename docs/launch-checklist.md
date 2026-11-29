# Before launch

Things that are deliberately unfinished so the design can be tested now. Ticket #23 (Pre-launch checks) covers them.

## Run the check

```
pnpm check:launch
```

It builds the site and lists every placeholder left, then fails until there are none:

- **Images** (`data-todo="image"`): grey boxes at the right ratio, standing in for photos. Supply the photo to the `ImageSlot` in that position.
- **Links** (`data-todo="link"`): links pointing at `#` until their address is known. Set them in `src/data/site.json` (Instagram, Terms of Business and Privacy notice, the designer credit, the support resources page) or in the page's YAML in `src/content/pages/` (About's Our principles button).
- **Copy notes**: any `[bracketed note]` left in `src/content/`, for copy still to come from the client.

## Also check by hand

- About: an anchor for "What we're still working on", which the Access page's second button links to (`/about/#what-were-still-working-on`).
- Access: the second button's label reads "How work is imperfect, here's how". Confirm the wording.
- About footer: the Figma footer photo has an apricot tint on About. Supply a baked version if wanted.
- Colour contrast: run a dedicated contrast check. The automated test skips only the pairs accepted for now (listed in `tests/a11y.spec.ts`).
- The production domain in `astro.config.mjs` as `site` (see `docs/guides/cloudflare-pages-and-domain.md`).

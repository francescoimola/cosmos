# 5. Images that appear at one size only

Status: accepted, 29 November 2026

## Context

Some images exist at one size only, in a different section from their counterparts at the other size. Homepage: three images in Is this you (desktop, 3:4, 3:4, 3:2) and three 16:9 full-bleed images between the What to expect cards (mobile). About: three images inside Our work (desktop) and three standalone images between sections (mobile, 2:3, 9:16, 16:9). Grid placement can't move content between sections, so ADR 1 alone doesn't cover them.

## Decision

- Both sets are in the HTML, each shown at one size only.
- All of them are decorative: `alt=""`.
- All use `loading="lazy"`, so the set that is hidden with `display: none` is never fetched. (See the amendment below for `priority`, which never applies to these.)
- Lauren and Ami supply one set of photos. Each position gets its own crop (Astro image pipeline).

## Consequences

- No screen reader duplication, because decorative images are not announced.
- If an image ever needs real alt text, it can't use this pattern. It needs one position that works at both sizes.

## Amendment, 30 November 2026: formats and priority

- Processed photos (image slots and the footer art) are served in a `<picture>` element: AVIF first, WebP as the fallback, at the same widths. AVIF is usually 20 to 30% smaller for photos and is Baseline widely available, and a browser without it falls back to WebP with no script, so it fits the browserslist.
- An image slot in the first screen at both sizes can take `priority`, which loads it eagerly with a high fetch priority. Today that is the first session type image on the homepage.
- `priority` can't be combined with `only`. An eager image is fetched even while `display: none`, so the hidden copy would load. The component's types and a build error both refuse it.
- The footer art is one image per layer (sky, rocks), the same file at both sizes, never cropped. The two PNGs are exported from Figma with the layer effects (the sky's soft-light, the rocks' overlay and mask) already applied, and they are lossless, so Astro's AVIF and WebP encoding is the only lossy step. On desktop each image covers the scene, with `object-position` as the focus point. On mobile each is drawn larger than the scene and offset, as Figma's own fill does, to match the Mobile frame. The cost: a phone downloads the full-width image to show part of it (about 270 KB sky and 210 KB rocks in AVIF at 3×). `scripts/footer-images.mjs`, which built a cropped pair per size from Figma's raw assets, is removed.

## Amendment, 7 December 2026: photos get alt text

This reopens "All of them are decorative", at Francesco's request, as part of handing content to Lauren and Ami in GitCMS (ADR 10). Every photo now has a description (alt text), edited beside the photo in GitCMS. Artwork (stones, textures, footer art, logo) stays decorative.

- Where the same photo fills a mobile position and a desktop position, both use one description.
- The duplication worry above doesn't hold: the hidden set is `display: none`, which removes it from the accessibility tree, so a screen reader meets only one copy at any width. The pattern stays.
- How descriptions are written ("a person", no names, no gender) is in `CONTENT.md`, GitCMS's editorial rules.

# 5. Images that appear at one size only

Status: accepted, 29 November 2026

## Context

Some images exist at one size only, in a different section from their counterparts at the other size. Homepage: three images in Is this you (desktop, 3:4, 3:4, 3:2) and three 16:9 full-bleed images between the What to expect cards (mobile). About: three images inside Our work (desktop) and three standalone images between sections (mobile, 2:3, 9:16, 16:9). Grid placement can't move content between sections, so ADR 1 alone doesn't cover them.

## Decision

- Both sets are in the HTML, each shown at one size only.
- All of them are decorative: `alt=""`.
- All use `loading="lazy"`, so the set that is hidden with `display: none` is never fetched.
- Lauren and Ami supply one set of photos. Each position gets its own crop (Astro image pipeline).

## Consequences

- No screen reader duplication, because decorative images are not announced.
- If an image ever needs real alt text, it can't use this pattern. It needs one position that works at both sizes.

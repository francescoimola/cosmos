# 6. Find support: two headings, one shown per size

Status: accepted, 29 November 2026

## Context

On the FAQ, the Find support h2 sits beside the Link card on desktop (c1–3 and c4–12) and inside the card on mobile.

Amended 29 November 2026: the homepage no longer uses this pattern. There, Find support moved inside What to expect, full width on desktop, with the card's own title as the h2 at both sizes.

## Decision

- Two h2s with the same text in the HTML: one before the card (desktop), and the Link card's own title (mobile).
- Each is hidden at the other size with `display: none`, which also removes it from the accessibility tree. Screen readers and the heading outline get exactly one h2 at any width.
- Never hide either with `visibility`, `opacity`, a "visually hidden" class or `aria-hidden` alone. Each of those either leaves a duplicate for screen readers or leaves a ghost in the layout.
- If the section is labelled with `aria-labelledby`, point it at one of the two ids. A label taken from a hidden element still works.

## Consequences

- Valid HTML: duplicate heading text is allowed, as long as ids stay unique.
- An exception to ADR 1 ("content is not duplicated"), like ADR 5. It stays limited to the FAQ's Find support section.
- The Link card keeps its title at both sizes in the component; the page hides it on desktop. No "no title" variant is needed.
- Without CSS, both headings show. That's acceptable.

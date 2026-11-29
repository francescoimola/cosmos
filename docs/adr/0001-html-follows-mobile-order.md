# 1. HTML follows the mobile reading order

Status: accepted, 29 November 2026

## Context

Several sections rearrange between mobile (364) and desktop (1700). Screen readers and keyboard focus follow source order, not visual order.

## Decision

The HTML follows the order content appears in on mobile. Desktop rearranges it with grid placement. Content is not duplicated to get a different desktop order.

## Consequences

- Desktop layouts must be reachable through grid placement from the mobile order. Where they can't be, the case gets its own decision (see the open questions in each layout map).
- Visual and source order can differ on desktop. Keep differences to non-interactive content where possible.
- Example: About person cards are name (h3), portrait, bio in the HTML. On desktop, `order` moves the portrait above the name. Nothing in the card is focusable.

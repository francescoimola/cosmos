# 2. Flexbox by default, grid for columns, no spacer wrappers

Status: accepted, 29 November 2026

## Context

The Figma frames nest many auto-layout wrappers, some only to add padding. Copying them would produce deep, brittle markup.

## Decision

- A vertical stack is a flex column with `gap`.
- A 12-column grid (gutter S) is used only where items sit side by side and must line up with the page columns.
- Arrow buttons are a flex row with `justify-content: space-between`.
- Figma frames that exist only for padding or margin are not built. Their spacing goes on the element or into the parent's `gap`. The layout maps mark these "collapse".

## Consequences

- Fewer elements than layers in Figma. The layout maps are the guide to what gets built, not the Figma layer tree.

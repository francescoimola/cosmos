# 9. CSS foundation: CUBE CSS, normalize.css and our own base, extended with Graffiti

Status: accepted, 29 November 2026; amended 29 November 2026 (cu.css replaced), 2 December 2026 (layers for all our styles) and 3 December 2026 (browser targets), see below

The CSS starts from cu.css (https://cu.harrycresswell.com/), a CUBE CSS foundation, and borrows components from Graffiti (https://github.com/stolinski/graffiti) wherever Graffiti already solves an element well (dialogs, selects, accordions and so on). We don't hand-roll what either already does well.

## Consequences

- The build details in other ADRs (a `<dialog>` here, a `<select>` there) describe the behaviour we want, not a required implementation. Where Graffiti does it well, use theirs.
- Graffiti's spacing, type and colour values are mapped onto our tokens (ADR 3, ADR 4), so the no-raw-numbers rule still holds.
- CSS first. Where CSS can't do something in every browser (scroll-driven animation, for example), a small script fills the gap for browsers without support. Reduced motion always gets the finished state, with no animation.

## How it's set up (amended 29 November 2026)

- normalize.css (npm package) is the first layer: it evens out browser defaults, so everything above it starts from the same place.
- `src/styles/base.css` is our own reset and element defaults (body type, headings, links, focus ring, selection, skip link), written straight to the design. It reads only our tokens.
- Our design values live in `src/styles/tokens.css` (and `tokens-fluid.css` for the Utopia type steps and space, ADR 3).
- Graffiti (`@drop-in/graffiti`) is installed. Only its accordion (`details`), dialog, dropdown menu and tooltip (added in #52) sections are used, copied unedited into `src/styles/vendor/graffiti/` without Graffiti's settings block (its own colours, spacing and dark mode). Every variable they read is set from our tokens in `src/styles/graffiti-map.css`, so Graffiti never brings its own values. Its core, themes, utilities and other components are never imported. When a ticket needs another Graffiti section (forms for the Moon mail form, for example), copy that section the same way and map its variables first.
- Cascade layers keep the order explicit: `normalize`, then `base`, then `graffiti`; our own unlayered styles (compositions in `global.css`, blocks in components) sit above all three. (Replaced by the 2 December 2026 amendment below: all our styles go in layers.)
- CUBE CSS stays the method: compositions in `global.css` (`.page-grid`, `.section`, `.flow`), blocks in components, utilities only where needed.
- Desktop layout starts at 59.1875em (947px; it was 64em, 1024px, until 2 December 2026): below that, the mobile layout applies.

## Amendment: cu.css replaced (29 November 2026)

This reopens the accepted decision, at Francesco's request. cu.css was removed and replaced by normalize.css plus our own `base.css`.

- We used about a fifth of cu.css (the reset, body and heading type, focus ring, skip link, `.flow` and the button base). Its layouts, blocks, utilities, tables, code and nav styles were unused.
- Much of what we used fought the design and had to be undone: brand-coloured links that filled on hover, boxed and padded `details`, and a button hover that brightened and lost its fill. The overrides caused two bugs (dark text on filled buttons, filled buttons losing their fill on hover).
- It read spacing variables we don't define (`--space-xs`, `--space-s-m`, `--space-l-xl` and others), which sat outside the six spacing tokens (ADR 3).
- Graffiti's core was considered as the base instead and not chosen: it brings its own colour system, type scale, automatic dark mode and newer-browser requirements, all of which we'd have to undo, as with cu.css.
- The swap was checked with full-page screenshots of every page at 364 and 1700, accordions closed and open: no visible change. The Button component now owns its colours and states, and the token aliases only cu.css read (`--font-size-*`, `--color-text-subtle` and others) were removed.

## Amendment: layers for all our styles (2 December 2026)

This amends the layer setup above, as settled in [Which CSS conventions do we adopt?](https://github.com/francescoimola/cosmos/issues/30).

- The layer order becomes `normalize, base, graffiti, compositions, blocks, utilities`. Our own styles move out of the unlayered space into the last three layers: compositions and utilities in `global.css`, blocks in each component's `<style>`. Only tokens stay unlayered.
- Base stays below Graffiti, so our element defaults never override Graffiti's components.
- With the order explicit, a utility always beats a block and a block always beats base, whatever the selector. Nothing needs `!important` or a heavier selector to win.
- The conventions that go with this (tokens only, hex colours in `tokens.css` only, logical properties, the breakpoint written `@media (width >= 59.1875em)`) are written for day-to-day use in `docs/guides/css.md`.

## Amendment: browser targets (3 December 2026)

Found in the pre-launch review (#23). `>0.3%` alone pulls in Chrome 109 (the last Chrome for Windows 7 and 8) and UC Browser 15.5. Neither supports CSS nesting or `subgrid`, and Chrome 109 lacks `color-mix()`. We use nesting in 21 rules and `subgrid` in five layouts, and the build doesn't lower them, so those browsers would lose hover and focus styles and the grid alignment.

- The targets become `>0.3%, baseline widely available with downstream, not chrome < 125, not and_uc > 0`. Francesco chose to drop the two browsers rather than lower nesting and write non-subgrid layouts.
- Nesting and `subgrid` count as widely available for our targets and need no fallback. Newer features still need `@supports` or a fallback.
- The floors are now Chrome and Edge 125, Firefox 126, Safari and iOS 17.5.

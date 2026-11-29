# 9. CSS foundation: cu.css, extended with Graffiti

Status: accepted, 29 November 2026

The CSS starts from cu.css (https://cu.harrycresswell.com/), a CUBE CSS foundation, and borrows components from Graffiti (https://github.com/stolinski/graffiti) wherever Graffiti already solves an element well (dialogs, selects, accordions and so on). We don't hand-roll what either already does well.

## Consequences

- The build details in other ADRs (a `<dialog>` here, a `<select>` there) describe the behaviour we want, not a required implementation. Where cu.css or Graffiti does it well, use theirs.
- Graffiti's spacing, type and colour values are mapped onto our tokens (ADR 3, ADR 4), so the no-raw-numbers rule still holds.
- CSS first. Where CSS can't do something in every browser (scroll-driven animation, for example), a small script fills the gap for browsers without support. Reduced motion always gets the finished state, with no animation.

## How it's set up (29 November 2026)

- cu.css is vendored at `src/styles/vendor/cu.css`, copied from its `public/css/main.css` without its token blocks, Inter fonts and dark-mode rules. It isn't edited: overrides go in `src/styles/global.css`.
- Our design values are set on cu.css's own variable names in `src/styles/tokens.css` (and `tokens-fluid.css` for the Utopia steps and space). cu.css then styles everything from them.
- Graffiti (`@drop-in/graffiti`) is installed. Only its accordion (`details`), dialog and dropdown menu sections are used, copied unedited into `src/styles/vendor/graffiti/` without Graffiti's settings block (its own colours, spacing and dark mode). Every variable they read is set from our tokens in `src/styles/graffiti-map.css`, so Graffiti never brings its own values. Its core, themes, utilities and other components are never imported.
- Cascade layers keep the order explicit: `cu` first, `graffiti` above it, and our own unlayered styles above both.
- Desktop layout starts at 64em: below that, the mobile layout applies.

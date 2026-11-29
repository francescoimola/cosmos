# 9. CSS foundation: cu.css, extended with Graffiti

Status: accepted, 29 November 2026

The CSS starts from cu.css (https://cu.harrycresswell.com/), a CUBE CSS foundation, and borrows components from Graffiti (https://github.com/stolinski/graffiti) wherever Graffiti already solves an element well (dialogs, selects, accordions and so on). We don't hand-roll what either already does well.

## Consequences

- The build details in other ADRs (a `<dialog>` here, a `<select>` there) describe the behaviour we want, not a required implementation. Where cu.css or Graffiti does it well, use theirs.
- Graffiti's spacing, type and colour values are mapped onto our tokens (ADR 3, ADR 4), so the no-raw-numbers rule still holds.
- CSS first. Where CSS can't do something in every browser (scroll-driven animation, for example), a small script fills the gap for browsers without support. Reduced motion always gets the finished state, with no animation.

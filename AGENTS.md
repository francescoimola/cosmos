# Cosmos website

Francesco is a freelance web designer building the website for Cosmos, an online somatic movement studio run by Lauren O'Hara and Ami Robertson. Four pages (Homepage, About, FAQ, Access), designed in Figma, built in Astro.

## Writing

- British English. Plain and direct. No em dashes.
- Keep replies short. Ask questions in one batch per round, not one at a time.

## Effort and token use

- Read only the files you need. Start with `docs/layout/README.md`, then the map for the page in question. Don't re-read files already read in the session.
- Figma: prefer `get_metadata` on specific node IDs over `get_design_context` or full screenshots. Screenshot only when layout can't be checked from metadata.
- Don't spawn subagents unless a task is clearly independent and large.
- After starting background agents, end the turn. Act only on their hand-back messages.
- Checks: there is no automated browser test suite. Check work in Polypane, all panes, with its overflow, console and accessibility tools, plus `pnpm check` (types, CSS lint, GitCMS config, build). It is also Netlify's build command, so a failing check fails the deploy. CSS lint is Stylelint with stylelint-config-modern; Biome stays the formatter. Don't add a browser test suite or drive a browser outside Polypane.
- If a decision needs deeper reasoning (a trade-off that affects the architecture), say so and suggest a stronger model or higher effort before going further.

## Where things are

- `GLOSSARY.md`: project terms. Use them in issues, docs and code names.
- `docs/layout/`: layout maps per page, at mobile (364) and desktop (1700), from the "(harmonised)" Figma frames. The README there has the Figma file key (`EI7D66i82mNne5zRHSD6w0`, page V1) and the frame IDs.
- `docs/adr/`: decisions. Don't reopen an accepted ADR without saying so.
- `docs/guides/gitcms.md`: what GitCMS can and can't do. Read it before changing `.gitcms/` or the content schema.
- `CODING_STANDARDS.md`: the rules code review holds changes to.
- `docs/guides/css.md`: CSS conventions (layers, tokens, logical properties, the breakpoint). Read it before writing any CSS.
- `archive/`: earlier prototypes. Not part of the site build, except where an ADR points at one as reference.

## Constraints

- Accessibility: WCAG 2.2 AA, checked before launch. Note any AAA criteria the site already meets, but don't chase AAA.
- Browser support (browserslist): `>0.3%, baseline widely available with downstream, not chrome < 125, not and_uc > 0` (Chrome 109 and UC Browser are dropped, ADR 9). Newer CSS is an enhancement, with small script fallbacks (ADR 9).
- No analytics and no cookies for now.
- Light mode only.
- Hosting: Netlify, deploying from `main`. DNS stays at Squarespace. See `docs/guides/netlify-and-domain.md`.

## Agent skills

### Issue tracker

Issues live in GitHub Issues on `francescoimola/cosmos`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the root and ADRs in `docs/adr/`. See `docs/agents/domain.md`.

## Astro: Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Astro: Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

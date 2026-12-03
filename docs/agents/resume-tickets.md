# Resume prompt: remaining tickets after the bug-fix pass

Paste everything below the line into a new Claude Code session in `cosmos_repo`.

---

Continue the Cosmos site build (repo cosmos_repo, branch development; don't push; don't run the GitCMS installer).

Read AGENTS.md, docs/layout/README.md and the layout map for any page you touch. Before each ticket, read it and its comments on GitHub (francescoimola/cosmos, via `gh issue view <n> --json title,body,comments`). The comments hold my decisions.

## Where things stand

Built and committed on development, in this order:
- #2, #4–#8, #10 promo card, #12 Stones, #11 Testimonials Run-on, #9 Schedule from Junocal, #13 Moon mail form
- Interactions: #18 view selector and Session type panel, #19 FAQ links and promo copy button, #20 Testimonials pagination, #17 Header animation (190fe89), #21 Stones scroll animation (9fa1778), #22 Moon mail fetch submission (3fa7fdc)

After 3fa7fdc I did a separate bug-fix pass in another session. **Start by catching up on it:**
1. Run `git log --oneline 3fa7fdc..HEAD` and `git diff --stat 3fa7fdc..HEAD`, and read any uncommitted changes (`git status`, `git diff`).
2. Note anything that changes what the remaining tickets assume: components, tokens, the accepted-contrast list below, docs/layout maps, ADRs, `package.json` and `astro.config.mjs`.
3. Run `pnpm typecheck` and check the pages in Polypane (all panes: overflow, console, accessibility) to get a baseline. If anything fails, tell me before changing it. It may be mid-change from the bug-fix pass.
4. Tell me in a few lines what the bug-fix pass changed that matters for the tickets below, and ask any open questions in one batch.

## Remaining tickets

Use the /implement skill. Batch any open design questions for a ticket before building it. Commit each ticket to development when it checks out in Polypane and `pnpm typecheck` passes (check its exit code, not only its summary line).

1. **#23 Pre-launch checks** (last ticket). Nothing written yet. Notes from before the break, to re-check against the bug-fix changes:
   - Accessibility report (new doc, e.g. `docs/accessibility-report.md`): WCAG 2.2 AA conformance across the four pages at both widths, plus the AAA criteria already met. Run Polypane's accessibility audit (axe, WCAG 2.2 AA) on all four pages in all panes. Contrast failures Francesco accepted on 29 and 30 November 2026, to check with dedicated tools after launch (any other low-contrast text fails): off-white on the brand colours in the header and on buttons (Lime 700, Apricot 500, Flamingo 600); the Apricot 500 lead statement on About; light text on Apricot 700 in Our roots on About; the Azure 500 tagline on the mobile homepage header; light text on the Drop-in (Azure 500) and Standard (Lime 600) pricing tiers; off-white on Azure 500 in the Schedule's heading row. Selectors: `.site-header`, `.button`, `.intro__lead`, `.roots`, `.tier`, `.schedule__head`. (All fixed on 3 December 2026 with the AA shades; there are no accepted pairs now.)
   - 2.4.11 Focus Not Obscured: the header is now fixed on the desktop homepage (#17) and the mobile bar is fixed. `src/styles/base.css` sets `scroll-padding-top: var(--clearance-header)`. Check that it clears the Compressed header on the desktop homepage and the mobile bar, and test that a focused element isn't hidden under the header.
   - Layout sweep: a test with no horizontal overflow and no text past the viewport edge on all four pages at widths from 320 to 1920 (for example 320, 360, 390, 414, 600, 768, 900, 946, 947, 1280, 1440, 1700, 1920). 320 also covers 1.4.10 Reflow.
   - Browserslist (`>0.3%, baseline widely available with downstream, not chrome < 125, not and_uc > 0`, in package.json; `autoprefixer` is a devDependency): list the newer CSS in use and confirm each sits behind `@supports` or has a fallback (ADR 9). Known cases: `animation-timeline` (header and Stones, script fallbacks), `appearance: base-select` (`@supports`), `@starting-style` (Session type panel; not yet widely available, so the entry animation is an enhancement only), subgrid, `1lh`, `text-wrap: pretty`, `scrollbar-width`, `overflow: clip`. When grepping in zsh, quote globs (`--include='*.astro'`).
   - Performance: build, then check `dist/` for JS and CSS sizes, fonts (woff2, preload, font-display), images (formats, sizes, lazy loading) and the inline Stones SVGs' weight in the homepage HTML. Fix what's cheap; open GitHub issues for the rest.
   - `pnpm check:launch` will still fail on the known placeholders (the promo image `data-todo="image"`, photos, `#` links, bracketed copy). Report them; don't fake them.
2. **#16 Mobile menu:** skip until I send the mobile menu reference.

## When the tickets are done

- Run the code-review skill on everything since 35435d0 (per the implement skill) and fix what it finds.
- Make sure no `scripts/.*.tmp.mjs` helpers are left, and stop any preview server you started (`pkill -f "preview --port 4323"`).
- Don't push.

## Open items for me (Francesco)

- The flattened promo card image is still to come. The card is plain Azure 800 marked `data-todo="image"` until then.
- Moon mail: Kit's preflight allows any origin, POST and the Accept header, so fetch works without a redirect. No real subscription has been sent. Run one real test with your own address after deploying.

## Rules

- Figma: only the remote MCP server (`mcp__plugin_figma_figma__*`), file `EI7D66i82mNne5zRHSD6w0`, page V1, components in the "Components" section. Prefer `get_metadata` on specific nodes.
- Spacing: only the six tokens (3XS, 2XS, S, L, 3XL, Para) or XL = L + S, 2XL = L × 2.
- Leave files you didn't change alone, including anything uncommitted from the bug-fix pass unless it's part of the ticket.
- British English, plain, no em dashes, short replies.

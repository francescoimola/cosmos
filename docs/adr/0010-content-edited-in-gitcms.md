# 10. Content is edited in GitCMS

Status: accepted, 29 November 2026

Lauren and Ami edit the site's content themselves, through GitCMS, which commits to this repo. Content lives in the repo as Astro content collections (JSON and Markdown), so the site needs no database or hosted CMS. In the CMS: session types (also used by the Session type panel and the schedule join, ADR 8), testimonials, pricing tiers and their booking links, the promo card (text, code and an on/off switch), page copy, and each page's title, description and share image (with site-wide defaults when a field is empty).

## Consequences

- Content collections are modelled with editors in mind: clear field names, no fields that only make sense to a developer.
- Setup is one command (`npx create-gitcms@latest --yes`); the platform's agent prompt is in `archive/git-cms-agent-promt.md`. **Don't run it** until the content collections exist and Francesco says so.

## Amendment, 7 December 2026: set up, with a wider scope

- GitCMS setup has been run, so the "Don't run it" line above no longer applies. Change `.gitcms/` by hand or in the GitCMS app.
- What Lauren and Ami can edit, and what is locked, is now listed in issue #45. It goes further than the list above (photos with alt text, social links, the music player, booking links).
- Limits on how much they can add are in ADR 12.

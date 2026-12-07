# 8. The schedule loads live from Junocal's feed

Status: accepted, 29 November 2026

The What's on schedule is fetched in the browser from Junocal's official JSON feed (`https://junocal.com/api/feeds/cosmos/schedule`, CORS open), not at build time, so it is always current and the site never needs a scheduled rebuild. Junocal owns when (session names, dates, times, booking links); the CMS owns what (one entry per session type, joined to the feed by exact name, `®` included). The section ships with a plain link to `https://junocal.com/cosmos`, which the script replaces only once it has rendered, so it still works without JavaScript or when the feed fails.

Full plan, feed shape and open questions for Junocal: [docs/integrations/junocal.md](../integrations/junocal.md). Working demo: `archive/junocal/prototype/junocal-demo.html`.

## Amendment, 7 December 2026: the full schedule address is a setting

The full schedule address (`https://junocal.com/cosmos` above) is now a site setting that Lauren and Ami can edit (#45, #50). The feed address stays in code. Nothing else changes.

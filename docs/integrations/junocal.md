# Junocal schedule integration

How What's on shows the Cosmos schedule from Junocal in the site's own design, with each session linking to its Junocal booking page. Decision: [ADR 8](../adr/0008-schedule-from-junocal-feed.md).

**Status: ready to build.** Junocal gave us an official JSON feed on 25 November 2026. The browser reads it directly: no scraping, no build-time fetch, no scheduled rebuild. A working demo is in `archive/junocal/prototype/junocal-demo.html`.

Feed verified 25 November 2026. Re-check its shape (see Reference) before building on it.

## Who owns what

- **Junocal owns when:** session names, dates, times and booking links. Fetched live from `https://junocal.com/api/feeds/cosmos/schedule`.
- **The CMS owns what:** one entry per session type (description, images, price copy), edited in GitCMS ([ADR 10](../adr/0010-content-edited-in-gitcms.md)). The same entry fills the What's on row and the Session type panel. Joined to the feed by name, which must match exactly, `®` included.
- **Booking always happens on Junocal.** The site links to each session's `bookingUrl`, in a new tab.
- **Times show in the feed's `timezone`** (`Europe/London`).

## Parts

1. **Fallback markup.** The What's on container ships with a plain link to the full schedule (the "Full schedule link" site setting, `https://junocal.com/cosmos`). Visitors see it before the script runs, without JavaScript, and when the feed fails.
2. **Session type data in the page.** At build time, the CMS session types are written into the page as JSON, keyed by name.
3. **Schedule script.** In the browser: fetch the feed (following `next` if it's ever set), `normalize()` each item, drop sessions that have already started, join each to its session type by name, and render. The fallback is replaced only after rendering succeeds.
4. **Feed check** (optional, low priority). A daily GitHub Actions job that fetches the feed, runs the same `normalize()` and alerts on failure.

## Build steps

1. **Start from the demo.** `archive/junocal/prototype/junocal-demo.html` already does parts 1 and 3: `normalize()`, a fetch that follows `next`, hiding past sessions, timezone formatting and the fallback. Move that logic into one plain-JS module with no framework imports.
2. **Model the session type in the CMS.** Fields: `name` (must match the feed's `name` exactly, `®` included) and `description`. Optional: images and price copy. Today's names: `Shake the Dust®`, `Community Circle`, `Rest Session`.
3. **Add the join.** A feed name with no CMS entry is a **One-off session**. It still renders, with the feed's name, time and Book link. Its Type column shows the "One-off" label, and its name opens a tooltip instead of a Session type panel. Both texts are in the Homepage content (#52).
4. **Lay it out** as the WhatsOnType component in the layout maps. The View selector switches between two views:
   - **Session types** (the default): the three session types, built from the CMS at build time. Needs no feed and no JavaScript.
   - **Schedule**: the upcoming sessions from the feed, in date order, at most eight. Below them, a small left-aligned "Full schedule" text link to the same address. Nothing fancy.
     Check both at 320px wide.
5. **Test the fallback.** Block `junocal.com` in devtools. The fallback link should stay, and nothing else on the page should break.

## Open questions for Junocal

- **Traffic.** Our permission email described a few requests a month. Fetching live means one request per visitor who views the schedule. The feed's `Access-Control-Allow-Origin: *` suggests browser use is intended, but confirm it and ask about rate limits. It sends `Cache-Control: no-store`.
- **Stability.** Is the feed's shape versioned, or will they warn us before it changes?
- **Cancellations.** Do cancelled sessions disappear from the feed, or stay with a status field?
- **Instructor per session (wanted).** The feed has no instructor field (checked 25 November 2026; `?include`, `?fields`, `?expand` and `?detail` are ignored). Shake the Dust® alternates between Lauren O'Hara and Ami Robertson, so the CMS can't supply it per session type. Until Junocal add it, leave the instructor off the schedule.
- **More fields** (only if wanted): price, online or in person, spaces left.

## Reference

### The feed

```
GET https://junocal.com/api/feeds/cosmos/schedule
```

```json
{
	"timezone": "Europe/London",
	"classes": [
		{
			"name": "Shake the Dust®",
			"startsAt": "2027-01-05T19:00:00.000Z",
			"endsAt": "2027-01-05T20:15:00.000Z",
			"bookingUrl": "https://junocal.com/cosmos/classes/shake-the-dust-2027-01-05-19-00"
		}
	],
	"next": null
}
```

The feed's own field names (`classes`, `/classes/` in URLs) are Junocal's and stay as they are. In our code and copy, each item is a **session**.

- **Official**, provided by Junocal for Cosmos. No auth.
- **CORS:** `Access-Control-Allow-Origin: *`, and preflight `OPTIONS` returns 204. `fetch()` works from any site.
- **Range:** every upcoming session in one response. On 25 November 2026 that was 52 sessions, 5 January to 28 December 2027. `next` was `null`, and `?limit`, `?from` and `?days` were ignored.
- **Times** are UTC ISO strings. Format them in `timezone`. The clocks change in late March and late October, so the UTC hour shifts (19:00Z to 18:00Z) while the local time stays 19:00.
- **`bookingUrl`** uses a readable slug and resolves with HTTP 200. The slug sometimes includes a variant (`shake-the-dust-with-lauren-…`, `monthly-rest-session-…`), so use it as is and never parse it. In particular, **don't read the instructor from the slug**: `shake-the-dust-with-lauren-2027-01-19-19-00` was taught by Ami Robertson. The slug reflects Junocal's template name, not who's teaching.
- **Unknown studio** returns HTTP 404.

### The official embed (not used)

Junocal also offers an iframe widget (`https://junocal.com/widget.js`, configured with `data-junocal-*` attributes). We don't use it, because it can't match the design. It stays an emergency fallback if the feed is ever withdrawn:

```html
<div data-junocal-studio="cosmos" data-junocal-view="booking" data-junocal-header="hide" data-junocal-radius="square" data-junocal-background="transparent" data-junocal-navigation="new-tab" data-junocal-sections="schedule,pricing" data-junocal-start="schedule" data-junocal-catalog="unified">
  <a data-junocal-fallback href="https://junocal.com/cosmos" target="_blank" rel="noopener">Book Cosmos online</a>
</div>
<script src="https://junocal.com/widget.js" async></script>
```

## History

- **23 November 2026:** no official feed was known, so we reverse-engineered `junocal.com/cosmos` (server-rendered, no CORS), which would have meant a build-time fetch and a weekly rebuild. The prototype is in `archive/junocal/archive/scraper-prototype/` for reference only. **Don't use it.**
- **24 November 2026:** Junocal's terms (§18, 15 October 2026) forbid scraping without express permission; §12 says the studio owns its schedule data. We emailed Junocal, with Cosmos copied in, asking for a feed or permission.
- **25 November 2026:** Junocal provided the feed. The scraper and the weekly rebuild were dropped.

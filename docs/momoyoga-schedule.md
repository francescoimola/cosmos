# Momoyoga schedule integration

How the website shows the studio's class calendar: live booked counts and booking links from Momoyoga, class content from the site's CMS, rendered as native HTML in the site's own design. This guide is framework-agnostic. Map each **part** below onto whatever stack the site ends up using.

Research done 2026-11-16 against live studio data. Re-verify the **feed** (see Reference) before building on it.

## Decisions already made

These are settled with the client's developer. Build within them.

- **Momoyoga owns _when_:** dates, times, cancellations, booked counts and booking links.
- **The CMS owns _what_:** one entry per class type (e.g. "Ashtanga Led Class") holding the description, images and any extra copy. Never one entry per date.
- **The class title joins them.** Each Momoyoga class finds its CMS entry by title.
- **Native HTML.** The schedule renders in the site's own markup. Momoyoga's widget is not used, and Momoyoga's iframe isn't supported anyway.
- **The browser fetches the feed directly.** No serverless function or proxy.
- **No scheduled rebuilds to refresh the schedule.** Live data arrives in the browser, and the site rebuilds only when CMS content changes.
- **Booking always happens on Momoyoga.** The site links out to it.
- **Times default to the studio's timezone,** and visitors can switch to their own with a control on the schedule (see Timezone switching).

## Parts

The integration has four parts. Each runs on any stack.

1. **Class-type data in the page.** At build or render time, the CMS class types are written into the page as JSON, keyed by title.
2. **Fallback markup.** The schedule container ships with a plain link to the studio's Momoyoga page. It's what visitors see before the script runs, without JavaScript, or when the feed fails.
3. **Schedule script.** It runs in the browser: it fetches the feed, normalizes it, joins it to the class-type data, renders, and replaces the fallback only after it succeeds.
4. **Daily feed check.** A scheduled job that fetches the feed, runs it through the same `normalize()`, and alerts the developer when it fails.

### Mapping parts onto a stack

| Part | Static HTML | Static-site generator (Astro, Eleventy, Hugo…) | Component framework (Next, Nuxt, SvelteKit…) | CMS-rendered (WordPress, Craft…) |
|---|---|---|---|---|
| 1. Class-type data | Hand-written `<script type="application/json">` | Build template serializes the CMS collection | Server component or loader serializes it | Theme template serializes the posts/entries |
| 2. Fallback | Static `<a>` in the container | Same, in the template | Server-rendered child of the island | Same, in the template |
| 3. Script | Inline `<script type="module">` | Client script or island | Client component (`'use client'`, `client:load`, etc.) | Enqueued script |
| 4. Daily check | GitHub Actions cron job running a Node script | Same | Same | Same, or a WP cron task |

Keep the script's logic (fetch → normalize → join → render) in one plain-JS module with no framework imports, so it ports between stacks unchanged. Only the mounting code is framework-specific.

## Build steps

1. **Confirm the studio's profile name.** It's the slug in the studio's Momoyoga URL (`momoyoga.com/<profile>`). Done when `https://www.momoyoga.com/api/schedule?profile_name=<profile>` returns a JSON array that contains the studio's real classes. An unknown name returns HTTP 404 with the JSON string `"Couldn't find the studio"`, so the script treats any response that isn't an array as a failure.
2. **Model the CMS class type.** Required fields: `title` (must match the Momoyoga class title) and `description`. Optional: `image`, `momoyogaTitle` (overrides `title` for matching when the display name differs), plus any extra copy. Done when every class title currently in the feed has a CMS entry, or a deliberate decision to rely on the defaults.
3. **Write `normalize()`.** One function maps a raw feed item to the site's own shape (see Reference). Every other piece of code reads only the normalized shape. Done when it returns a valid object or `null` for each item in a real feed response, including events.
4. **Write the join and render.** Done when every normalized class renders with time, title, CMS-or-default content, a booked count (or no count), and a Book link. Unmatched titles fall back to the feed description and a default image.
5. **Wire the fallback.** Done when blocking `momoyoga.com` in devtools leaves a working "See the schedule and book" link and no console errors that break the rest of the page.
6. **Choose the layout.** A list grouped by day, or a week view (seven CSS-grid columns that collapse to day tabs or a stacked list on mobile, with previous/next week controls). Done when it works at 320px wide.
7. **Add the daily check.** Done when a deliberately broken URL triggers the alert.

## Reference

### The feed

```
GET https://www.momoyoga.com/api/schedule?profile_name=<profile>
```

- **Undocumented.** It's the endpoint Momoyoga's own widget reads (`https://www.momoyoga.com/schedule-plugin/v2/js/schedule.js`). It has no API key, no auth and no published contract, and it can change without notice. That's why `normalize()`, the fallback and the daily check exist.
- **CORS:** the server sends back the request's `Origin` as `Access-Control-Allow-Origin`, `null` included, so `fetch()` works from any site and from a file opened on disk.
- **Range:** about 8 weeks of upcoming items, sorted by start time. A busy studio returned around 140 items. A calendar can't navigate past the last item.
- **Images:** regular classes carry no image in the feed. That's one reason images live in the CMS.

### Feed item shapes

Two item types use different key casing. Read both, the way Momoyoga's widget does.

| Meaning | `type: "lesson"` | `type: "event"` (workshops) |
|---|---|---|
| ID | `id` (number, unique per occurrence) | `id` (UUID) |
| Start / end | `from_time` / `to_time` | `fromTime` / `toTime` |
| Booked count | `visits` | `visits` may be absent |
| Capacity | `max_members` (`0` = no cap shown) | `max_members` may be absent |
| Bookable | `is_bookable` | `isBookable` |
| Teacher | `teacher` (string) | `host.firstName` + `host.lastName` |
| Image | none | `image` (URL) |
| Also | `title`, `description`, `slug`, `status`, `room`, `location`, `is_online` | `title`, `description`, `isSoldOut`, `ticket` |

Times are ISO 8601 strings with an offset, e.g. `2026-11-17T09:15:00+00:00`. `status` is `"cancelled"` for cancelled classes and `""` otherwise.

### Booking links

```
lesson: https://www.momoyoga.com/<profile>/lesson/<id>/<slug>/book/login?_context=integration
event:  https://www.momoyoga.com/<profile>/event/<id>/tickets?_context=integration
fallback: https://www.momoyoga.com/<profile>
```

### Normalized shape

```js
// Returns the site's own class object, or null for an item to skip.
function normalize(raw, profile) {
  const start = raw.from_time ?? raw.fromTime;
  if (!raw.title || !start) return null;
  const isEvent = raw.type === 'event';
  return {
    id: String(raw.id),
    type: isEvent ? 'event' : 'lesson',
    title: raw.title,
    start: new Date(start),
    end: new Date(raw.to_time ?? raw.toTime ?? start),
    description: raw.description ?? '',
    booked: Number.isFinite(raw.visits) ? raw.visits : null,
    capacity: raw.max_members > 0 ? raw.max_members : null,
    cancelled: raw.status === 'cancelled',
    bookable: (raw.is_bookable ?? raw.isBookable) !== false,
    bookingUrl: isEvent
      ? `https://www.momoyoga.com/${profile}/event/${raw.id}/tickets?_context=integration`
      : raw.slug
        ? `https://www.momoyoga.com/${profile}/lesson/${raw.id}/${raw.slug}/book/login?_context=integration`
        : `https://www.momoyoga.com/${profile}`,
  };
}
```

### Joining to the CMS

Match on a forgiving key so small differences in case or spacing still connect:

```js
const key = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
// CMS side: key(entry.momoyogaTitle ?? entry.title) → entry
// Feed side: key(cls.title)
```

## Rendering rules

- **Text:** insert feed text with `textContent` or the framework's default escaping. Momoyoga's own widget injects `description` as raw HTML; the site renders it as text. Descriptions contain `\n`, so use `white-space: pre-line`.
- **Timezone:** format every time and date with `Intl.DateTimeFormat` and an explicit `timeZone`, the one currently selected (see Timezone switching). Store the studio's timezone (e.g. `'Europe/London'`) in one config value next to the profile name.
- **Booked count:** show it only when `booked` and `capacity` are both numbers. "3 spots left" (`capacity - booked`) and "Full" (`booked >= capacity`) are both valid presentations.
- **Booking state:** show the Book link only when `bookable` is true, the class isn't `cancelled`, and it hasn't started yet. Mark cancelled classes visibly or omit them; the client decides which.
- **Unmatched classes:** use the feed's `description` and a site-wide default image, so new classes appear before their CMS entry exists.
- **Loading:** the fallback stays in place until rendering succeeds. Swap it out in one step (`replaceChildren`) so there's never a half-rendered state.

## Timezone switching

Visitors choose which timezone the schedule shows. The default is studio time, because most classes are in person and a visitor planning a trip needs the time on the studio clock.

- **Control:** a two-option toggle, "Studio time (London)" and "Your time (New York)", using the visitor's zone from `Intl.DateTimeFormat().resolvedOptions().timeZone`. Hide the toggle when the two zones match. Build it as a native `<select>` or a button group with `aria-pressed`. A full list of zones (`Intl.supportedValuesOf('timeZone')`) only if the client asks for it.
- **Label:** always show which zone is active next to the schedule ("Times shown in London time"), so a switched view is never mistaken for studio time.
- **Re-render:** keep the normalized classes in memory, and on switch re-render from them with the new zone. The feed is fetched once per page load.
- **Day grouping:** compute each class's day in the *selected* zone, e.g. `new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(start)` gives `YYYY-MM-DD`. A 23:30 London class lands on the next day in Tokyo, so day columns, day headings and week navigation all use the selected zone.
- **Absolute checks:** "has it started" and sorting compare `Date` values and are unaffected by the selected zone.
- **Remember the choice:** store it in `localStorage`, wrapped in `try/catch`, and fall back to studio time when storage is unavailable.
- **Server rendering:** the server can't know the visitor's zone, so the control and any zone-dependent output render in the browser. That fits the schedule script, which already runs there.

## Open questions for the client

- **Profile name and timezone** of the studio's Momoyoga account.
- **Spots setting:** Momoyoga has a setting to hide available spots from the public. It's unverified whether hiding them also removes `visits` from the feed, so test with the client's account before designing around the count.
- **Cancelled classes:** show them struck through, or hide them?
- **Workshops:** should events appear in the same calendar as regular classes?

## Client responsibilities

- **Edit the schedule in Momoyoga only.** Times, cancellations and holidays all go there.
- **Keep names in sync.** When a class is renamed in Momoyoga, rename its CMS entry, or set its `momoyogaTitle` field.
- **Know the risk.** The feed is unofficial and may occasionally need a fix after Momoyoga changes it. The daily check exists to catch that early.

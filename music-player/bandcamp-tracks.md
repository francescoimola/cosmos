# Bandcamp track-data helper (local only)

`bandcamp-tracks.mjs`, next to this file, fills in the track fields the music player needs (see `docs/bandcamp-player.md` → Track data) from Bandcamp track page URLs. Use it instead of copying each track's ID, title, artist and duration by hand.

**This guide and the script are not in git.** Both are listed in `.git/info/exclude`, so they exist only on the developer's machine. Don't commit them, don't reference them from tracked files, and don't add them to `.gitignore`, which is itself tracked.

## Rules

Bandcamp's [Acceptable Use policy](https://get.bandcamp.help/en/articles/15263124-bandcamp-s-acceptable-use-and-moderation-policy) prohibits scraping "through the use of scripts, robots, bots… or other automated means". The client has accepted that risk for this narrow use, a few public facts per track a few times a year, under these rules:

- **Run it by hand, once, when a new playlist is prepared.** Save the output into the CMS or a data file. That's the only time it runs.
- **Never wire it into the build, the server or the browser,** and never schedule it. The site reads saved data and makes no requests to Bandcamp beyond the embedded player.
- **Saved data can be edited by hand** afterwards, and the site never depends on the script working.

## Usage

```
node docs/reference/bandcamp-tracks.mjs <track-url> [<track-url> …]          # JSON
node docs/reference/bandcamp-tracks.mjs --html <track-url> [<track-url> …]   # <li> rows for the prototype markup
```

The URLs must be **track** pages (`https://<artist>.bandcamp.com/track/<slug>`). Album URLs are rejected. JSON output:

```json
[
  { "id": "930485037", "title": "Burst", "artist": "Kiasmos", "duration": "4:31",
    "url": "https://kiasmos.bandcamp.com/track/burst" }
]
```

`id` is the `bandcampTrackId` field. Map the rest onto the CMS track model.

## How it works and when it breaks

- **Requirements:** Node 18+ and `curl`.
- **It shells out to `curl`.** Bandcamp answers Node's own `fetch` with a bot-check page, even with browser-like headers, but serves the real page to `curl`.
- **It reads an undocumented `data-tralbum` attribute** on the track page (HTML-escaped JSON with `id`, `artist`, `current.title` and `trackinfo[0].duration`). If Bandcamp changes its pages, the script prints an error for that URL instead of producing wrong data.
- **When it fails,** enter the fields by hand. The track ID is the `track=` number in the code from the track page's **Share / Embed** dialog.

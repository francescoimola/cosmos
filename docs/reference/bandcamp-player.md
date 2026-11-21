# Bandcamp music player

How the website plays its seasonal playlist: a small floating widget that lists tracks and plays them through Bandcamp's official embedded player. The site never hosts or streams audio itself. This guide is framework-agnostic. Map each **part** below onto whatever stack the site ends up using.

Styling is covered separately in [bandcamp-player-styling.md](bandcamp-player-styling.md). This file covers behaviour and structure. Where the two seem to conflict, behaviour here wins and the look comes from the styling guide.

A working prototype lives at [reference/bandcamp-player-prototype.html](reference/bandcamp-player-prototype.html). Open it in a browser to see every behaviour described here. Its **behaviour** is the reference. Its **look** (Helvetica, vermilion, warm paper, the lorem-ipsum page) is a placeholder and must not be carried into the site. The "Demo controls" strip on that page is a testing aid and is not part of the widget.

Built and tested 2026-11-17/18 in a prototype. Re-verify the **embed** facts (see Reference) before building on them.

## Decisions already made

These were settled through several rounds of prototyping with the client. Build within them, and don't re-propose the rejected approaches listed at the end of this section.

- **Bandcamp's official embed plays the music.** One single-track embed (`track=<id>`), loaded into one `<iframe>`. No custom audio player, and no use of Bandcamp's raw stream URLs.
- **The visitor presses play twice: once on a track, once in the embed.** Bandcamp's embed can't be started from the page (see Reference: autoplay). The design accepts this and makes it clear rather than hiding it.
- **The embed loads only when a track is picked.** Nothing from Bandcamp loads on page load.
- **Track data lives in the site's content, not fetched live.** Bandcamp blocks cross-site reads from the browser. Each track needs its Bandcamp track ID, title, artist and duration, entered in the CMS (see Track data).
- **One playlist at a time, changed every season.** The footer says so, and points visitors to the studio's Spotify profile, where each season's playlist also lives.
- **A floating widget, fixed bottom-right, closed by default.** It remembers each visitor's open/closed choice.
- **Three parts stacked as one unit:** the player, the playlist, then the bar. They touch, and the parts share their dividing lines instead of floating as separate cards.
- **Long playlists scroll inside the widget**, so the widget never grows taller than the screen.
- **On desktop, the playlist dims slightly at rest.** That's only after a track is loaded and the pointer has left the widget. It dims, it doesn't fold away.

**Rejected after testing. Don't reintroduce these:**

- **Folding the track list away automatically**, whether after a pick, after play, or on hover-out. It duplicated what the bar already does, and folding right after a pick made visitors think the track should already be playing.
- **Strong dimming (around 40%).** It made the widget look disabled. Keep at-rest dimming subtle (about 70%).
- **A "Show all tracks" toggle inside the playlist.** It doubled the bar's job.
- **A one-row carousel with ‹ › buttons** instead of a list.
- **A dialog or second accordion for the footer text.** Short visible text works better.
- **A playlist title or season line above the tracks.** It was removed for compactness.
- **Repeating the track name and artist outside the embed.** The embed already shows them.
- **A ▶ symbol on the selected row or in placeholders.** It competes with the embed's real play button. The selected row uses ♪.

## Anatomy

```
Open, track loaded                          Closed (default)

  Press ▶ in the player to start   ← hint, first visit only
┌──────────────────────────────────────┐
│ [art] ▶  Caparica by Populous     bc │ ← 1. player slot (the Bandcamp iframe)
├──────────────────────────────────────┤
│ ♪  Caparica — Populous          3:37 │ ← 2. playlist: track rows (scrolls when long)
│ 02 Ash/Black Veil — Apparat     5:44 │
│ 03 Burst — Kiasmos              4:31 │
├──────────────────────────────────────┤
│ Website playlists rotate seasonally… │ ←    playlist footer (sources + Spotify)
├──────────────────────────────────────┤  ┌──────────────────────────────────────┐
│ − MUSIC PLAYER      4 TRACKS │ ⏻ OFF │  │ + MUSIC PLAYER      4 TRACKS │ ⏻ OFF │ ← 3. bar
└──────────────────────────────────────┘  └──────────────────────────────────────┘
```

- **Hint:** a small, dimmed line floating just above the player, on a patch of the page background so it stays readable over page text. Shown only until the visitor's first click into the embed.
- **Player slot:** a fixed-height box holding the iframe. Before a track is picked, it shows a quiet "Nothing playing" placeholder at the same height, so nothing jumps when the embed appears.
- **Playlist:** a numbered list of track buttons (`01`, `02`… from a CSS counter), each showing title — artist and duration. The selected row shows ♪ in place of its number and is visibly distinct. Below the rows sits a footer of one to three short lines.
- **Bar:** always visible. A full-width toggle (`+`/`−`, "Music player", track count) opens and closes the panel above it. An **Off** button with a power icon appears only while a track is loaded.

The panel (hint, player and playlist) unfolds **upward** from the bar. The bar never moves, so the toggle stays under the pointer.

## States and behaviour

| Event | What happens |
|---|---|
| Page load | Closed, unless the visitor left it open last time (`localStorage['player-open']`). No iframe `src`. Track count shown in the bar. |
| Toggle bar | Panel opens or closes with one slide. When closed, the panel is `inert` and `visibility: hidden`. A loaded embed keeps playing while closed. |
| Pick a track | Set the iframe `src` to that track's embed URL, mark the row `aria-pressed="true"` (others `false`), show the Off button, and show the hint if not yet learned. The list stays open. |
| Pick another track | Same as above. The previous track stops because the iframe reloads. |
| Off | Remove the iframe `src` (stops audio), clear the selection, hide the Off button and hint, show the placeholder. |
| First click into the embed | Hide the hint and set `localStorage['player-learned'] = '1'` so it never returns (see Detecting the first play). |
| Pointer leaves the widget (desktop, track loaded) | After an 800ms pause, the playlist's contents fade to about 72% opacity. The box stays solid. Pointer or keyboard focus returning restores full opacity at once. |
| Playlist longer than the screen allows | Track rows scroll inside the playlist. The footer stays visible below them. |

### Detecting the first play

The page can't see clicks inside the cross-origin iframe, so it infers them. Any one of these signals counts. Ignore all of them for 1.5s after a track loads, because the embed taking focus while it loads is not a click.

1. The window fires `blur` and, on the next tick, `document.activeElement` is the iframe (Chrome, Firefox).
2. The window fires `blur` while the pointer is over the iframe, tracked with `mouseenter`/`mouseleave` on the `<iframe>` element (covers Safari, which may not move `activeElement`).
3. A 500ms interval checks `document.activeElement === iframe` while the hint is visible (browsers that move focus without firing `blur`).

If no signal fires, the hint simply stays, which is harmless. Never make anything important depend on this detection.

### Storage

Both keys are per-visitor conveniences. Wrap every read and write in `try/catch`, and default to closed and hint-not-learned when storage is unavailable.

| Key | Values | Meaning |
|---|---|---|
| `player-open` | `'1'` / `'0'` | Panel was left open |
| `player-learned` | `'1'` | Visitor has clicked into the embed at least once |

Prefix the keys if the site has a storage naming convention.

## Parts

1. **Track data in the page.** At build or render time, the current playlist's tracks are rendered as the button list, each with `data-track="<bandcampTrackId>"`. The footer copy and Spotify URL come from site settings.
2. **Widget markup.** Server-rendered HTML for the hint, slot (empty `<iframe>` plus placeholder), playlist and bar. It's fully readable without JavaScript, though tracks can't play without it.
3. **Widget script.** It runs in the browser and handles open/close, picking, Off, the hint, and building the embed URL. It's plain JS with no framework imports.
4. **Widget styles.** See the styling guide.

### Mapping parts onto a stack

| Part | Static HTML | Static-site generator (Astro, Eleventy, Hugo…) | Component framework (Next, Nuxt, SvelteKit…) | CMS-rendered (WordPress, Craft, Instatic…) |
|---|---|---|---|---|
| 1. Track data | Hand-written `<li><button data-track>` rows | Template loops over the playlist collection | Server component maps the playlist | Theme template loops over entries |
| 2. Markup | Static HTML | Layout partial, included site-wide | Layout-level component, mounted once | Global footer/layout template |
| 3. Script | Inline `<script type="module">` | Client script or island (`client:load`) | Client component, mounted in the root layout | Enqueued script |
| 4. Styles | `<style>` block | Component-scoped or global CSS | CSS module or global CSS | Theme stylesheet |

**Mount the widget once at the layout level, outside page content.** If the site uses client-side navigation (SPA routing, view transitions, Turbo), the widget must survive page changes. Otherwise the iframe reloads and the music stops on every navigation. Use a persistent layout slot (e.g. Astro `transition:persist`, a root layout in Next or SvelteKit). On a classic multi-page site, the music stops when the visitor navigates, so mention this to the client.

## Build steps

1. **Model the content.** A **Track** has `bandcampTrackId` (string of digits), `title`, `artist` and `duration` (`m:ss`), plus optional `bandcampUrl`. A **Playlist** is an ordered list of tracks plus an optional `season` label for editors. One playlist is marked current. **Site settings** hold the Spotify profile URL and the footer copy. Done when an editor can build next season's playlist without touching code.
2. **Fill in the first playlist.** Enter the fields in the CMS (see Track data). Done when every track's ID, title, artist and duration match its Bandcamp page.
3. **Render the markup.** Follow the Anatomy above and the markup contract below. Done when the widget renders closed in the corner of every page with JavaScript off, and the bar is readable.
4. **Write the script.** Port the logic from the prototype's `<script>`, leaving out everything under `// Demo controls`. Done when every row of the States and behaviour table works.
5. **Persist across navigation** (if the stack has client-side routing). Done when a track keeps playing while moving between three pages.
6. **Style it** per the styling guide. Done when the styling guide's checklist passes.
7. **Test the edges:**
   - 320px-wide screen
   - 16+ tracks
   - keyboard-only use
   - screen reader announces selection and open/closed state
   - Bandcamp blocked in devtools: the widget still opens and nothing on the page breaks
   - dark backgrounds, if the site has them

   Done when all pass.

### Markup contract

The class names are free, but the structure and attributes aren't:

```html
<aside class="music" aria-label="Music player">
  <div class="panel" id="music-panel" inert>              <!-- inert + hidden while closed -->
    <div class="panel-inner">
      <p class="hint" aria-live="polite" hidden>Press ▶ in the player to start</p>
      <div class="slot">
        <iframe title="Bandcamp player"></iframe>           <!-- no src until a track is picked -->
        <div class="empty">Nothing playing</div>
      </div>
      <div class="playlist">
        <ol class="tracks">
          <li><button data-track="2627376718">
            <span class="n"></span>                          <!-- number via CSS counter, ♪ when selected -->
            <span>Caparica <span class="a">Populous</span></span>
            <span class="t">3:37</span>
          </button></li>
          <!-- … -->
        </ol>
        <footer class="note">…</footer>
      </div>
    </div>
  </div>
  <div class="bar">
    <button class="toggle" aria-expanded="false" aria-controls="music-panel">
      <span class="chev" aria-hidden="true"></span>        <!-- + / − -->
      <span class="title"><strong>Music player</strong></span>
      <span class="count">4 tracks</span>
    </button>
    <button class="off" aria-label="Turn player off"><svg aria-hidden="true">…</svg>Off</button>
  </div>
</aside>
```

- Track rows are `<button>`s with `aria-pressed`, inside an `<ol>`.
- The toggle carries `aria-expanded` and `aria-controls`.
- The panel is `inert` while closed.
- The hint is an `aria-live="polite"` region.
- Off is hidden until a track is loaded.

## Reference

### Embed URL

```
https://bandcamp.com/EmbeddedPlayer/track=<id>/size=small/bgcol=<hex>/linkcol=<hex>/transparent=true/
```

| Param | Values | Notes |
|---|---|---|
| `track` | Bandcamp track ID | Single-track embed. No album ID needed. |
| `size` | `small` (bar, 42px tall) / `large` | Use `small`. `large` with `tracklist=false/artwork=small` is 120px tall. |
| `bgcol`, `linkcol` | 6-digit hex, no `#` | The only colours Bandcamp lets you set. |
| `artwork` | omit / `small` / `none` | The small bar shows cover art by default. Keep it. |
| `transparent` | `true` | Lets the slot's background show. |

The iframe needs `border: 0`, `width: 100%`, and the slot's height (42px for `small`).

### Embed constraints (verified in Bandcamp's own CSS and JS)

- **Width:** below **370px**, the small player with artwork hides the Bandcamp logo. Make the player area at least 370px wide on desktop. On phones narrower than that the logo disappears, which is Bandcamp's own behaviour and acceptable.
- **Autoplay:** there's no autoplay parameter, and the embed accepts no `postMessage` commands. Its only message is an outgoing `"playerinited"`. The page can't start, pause or read playback.
- **Styling:** the embed's font, layout and icons can't be changed from the site. Don't apply CSS `filter` (grayscale and so on) to the iframe, because it alters Bandcamp's branding.
- **Play limits:** visitors who haven't bought a track may get Bandcamp's purchase prompt after several full plays. That's expected behaviour.
- **Availability:** an artist can disable embedding. Check every track plays when a new playlist goes live.

### Track data

Each track needs `bandcampTrackId`, `title`, `artist` and `duration`, stored in the CMS. The track ID is the `track=` number in the code from the Bandcamp track page's **Share / Embed** dialog. Title, artist and duration are on the same page. The site never fetches these from Bandcamp itself.

### Scroll limit for long playlists

```css
.tracks {
  --row: 2.15rem;                      /* one row's height in the prototype; recompute for the site's type */
  max-height: clamp(calc(3.5 * var(--row)), calc(100dvh - 20rem), calc(8.5 * var(--row)));
  overflow-y: auto;
  overscroll-behavior: contain;
}
```

- **The half row is deliberate:** a cut-off row signals there's more to scroll.
- **The `20rem` is approximate:** it's the rest of the widget plus margins, so re-measure once the site's styling is in.
- **Measured in the prototype at 375×553 (an iPhone SE in Safari):** the non-track parts took about 225px and each row 34px. That's about 6 comfortable rows, 8 at most.

## Rendering rules

- **Text:** render track and footer text with the framework's default escaping, never as raw HTML.
- **No layout jump:** the slot keeps its height whether empty or loaded.
- **Selected track:** distinguish it with more than colour alone. The ♪ replacing the number covers this.
- **Footer copy is informative, not a request.** Approved wording, from the client's last edit (fix the typo "trackslists"):
  > Website playlists rotate seasonally. Playing from Bandcamp, where all proceeds benefit artists directly. Prefer streaming? Check out the playlists on our Spotify ↗ (tracklists may vary).

  Link "Bandcamp" and "our Spotify ↗". Spotify links to the studio's **profile**, not a single playlist. Keep links from breaking mid-phrase (`white-space: nowrap` on the `<a>`).
- **Count:** the bar shows the number of tracks ("4 tracks").

## Open questions for the client

- **Spotify profile URL.**
- **Does the music need to keep playing across page navigation?** That decides whether the site needs client-side routing with a persistent widget.
- **On phones,** should the widget start as just the bar (the current default), and is covering page content acceptable while it's open?

## Client responsibilities

- **Each season, build the new playlist** in the CMS and check every track plays.
- **Keep the Spotify playlists in step** with the website ones as closely as availability allows.
- **Know the dependency:** the player depends on Bandcamp's embed. If an artist disables embedding or Bandcamp changes the embed, a track may stop working.

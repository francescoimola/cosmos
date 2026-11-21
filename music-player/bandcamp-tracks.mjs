// Turn Bandcamp track URLs into the data the widget needs.
//
//   node bandcamp-tracks.mjs https://kiasmos.bandcamp.com/track/burst ...
//   node bandcamp-tracks.mjs --html https://...   (prints <li> rows to paste)
//
// Run it when you add songs (or at build time). It can't run in the visitor's
// browser: Bandcamp pages don't allow cross-site fetches (CORS).

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);

const args = process.argv.slice(2);
const asHtml = args.includes('--html');
const urls = args.filter(a => a.startsWith('http'));

if (!urls.length) {
  console.error('Usage: node bandcamp-tracks.mjs [--html] <track-url> [...]');
  process.exit(1);
}

const decodeHtml = s => s
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const escapeHtml = s => s
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mmss = sec => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;

// Uses curl rather than Node's fetch: Bandcamp answers Node's fetch with a
// bot-check page, but serves the real page to curl.
async function getTrack(url) {
  const { stdout: page } = await run('curl', ['-sfL', '-A', 'Mozilla/5.0', url],
    { maxBuffer: 10 * 1024 * 1024 });
  const raw = page.match(/data-tralbum="([^"]*)"/)?.[1];
  if (!raw) throw new Error(`No track data found on ${url}`);
  const data = JSON.parse(decodeHtml(raw));
  if (data.item_type !== 'track') throw new Error(`${url} is an album, not a track`);
  return {
    id: String(data.id),
    title: data.current.title,
    artist: data.artist,
    duration: mmss(data.trackinfo[0].duration),
    url,
  };
}

const tracks = [];
for (const url of urls) {
  try { tracks.push(await getTrack(url)); }
  catch (e) { console.error('!', e.message); }
}

if (asHtml) {
  for (const t of tracks) {
    console.log(`<li><button data-track="${t.id}"><span class="n"></span><span>${escapeHtml(t.title)} <span class="a">${escapeHtml(t.artist)}</span></span><span class="t">${t.duration}</span></button></li>`);
  }
} else {
  console.log(JSON.stringify(tracks, null, 2));
}

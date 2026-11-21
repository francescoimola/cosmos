// Serve echorus-contents.html and keep its presets as files in the project.
//
//   node docs/reference/echorus-server.mjs
//   then open http://localhost:5180/echorus-contents.html
//
// Each preset is one JSON file in echorus-presets/ ({ name, settings }). Saving,
// overwriting and deleting a preset in the page writes or removes its file here.
// A page opened straight from disk (file://) can't write files, so without this
// server the page keeps presets in the browser only.

import http from 'node:http';
import { readFile, writeFile, readdir, unlink, mkdir, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PRESET_DIR = path.join(ROOT, 'echorus-presets');
const PORT = Number(process.env.PORT) || 5180;
const MAX_BODY = 1024 * 1024;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

// "Breathe (better)" -> "breathe-better"
function slug(name) {
  return name.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'preset';
}

async function readPresets() {
  await mkdir(PRESET_DIR, { recursive: true });
  const files = (await readdir(PRESET_DIR)).filter(f => f.endsWith('.json'));
  const entries = [];
  for (const file of files) {
    try {
      const { name, settings } = JSON.parse(await readFile(path.join(PRESET_DIR, file), 'utf8'));
      if (typeof name === 'string' && settings && typeof settings === 'object') entries.push({ file, name, settings });
    } catch (e) {
      console.warn('Skipping unreadable preset file', file, e.message);
    }
  }
  return entries.sort((a, b) => a.name.localeCompare(b.name));
}

// A preset keeps its file when overwritten; a new name gets a free slug.
function fileFor(name, entries) {
  const existing = entries.find(e => e.name === name);
  if (existing) return existing.file;
  const base = slug(name);
  let file = base + '.json';
  for (let i = 2; entries.some(e => e.file === file); i++) file = `${base}-${i}.json`;
  return file;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY) { reject(new Error('Body too large')); req.destroy(); }
      else chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

async function handlePresets(req, res, rawName) {
  const entries = await readPresets();

  if (!rawName) {
    if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
    return send(res, 200, Object.fromEntries(entries.map(e => [e.name, e.settings])));
  }

  const name = decodeURIComponent(rawName).trim();
  if (!name || name.length > 200) return send(res, 400, { error: 'Invalid preset name' });

  if (req.method === 'PUT') {
    const settings = JSON.parse(await readBody(req));
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
      return send(res, 400, { error: 'Settings must be an object' });
    }
    const file = path.join(PRESET_DIR, fileFor(name, entries));
    const tmp = file + '.tmp';
    await writeFile(tmp, JSON.stringify({ name, settings }, null, 2) + '\n');
    await rename(tmp, file);
    console.log('Saved preset', JSON.stringify(name), '->', path.relative(ROOT, file));
    return send(res, 200, { ok: true });
  }

  if (req.method === 'DELETE') {
    const existing = entries.find(e => e.name === name);
    if (!existing) return send(res, 404, { error: 'No such preset' });
    await unlink(path.join(PRESET_DIR, existing.file));
    console.log('Deleted preset', JSON.stringify(name), '->', existing.file);
    return send(res, 200, { ok: true });
  }

  return send(res, 405, { error: 'Method not allowed' });
}

async function handleStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed' });
  if (pathname === '/') {
    res.writeHead(302, { Location: '/echorus-contents.html' });
    return res.end();
  }
  const file = path.normalize(path.join(ROOT, decodeURIComponent(pathname)));
  if (!file.startsWith(ROOT + path.sep)) return send(res, 403, 'Forbidden', 'text/plain');
  try {
    const body = await readFile(file);
    send(res, 200, req.method === 'HEAD' ? '' : body, TYPES[path.extname(file)] || 'application/octet-stream');
  } catch {
    send(res, 404, 'Not found', 'text/plain');
  }
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  try {
    const match = pathname.match(/^\/api\/presets(?:\/(.+))?$/);
    if (match) await handlePresets(req, res, match[1]);
    else await handleStatic(req, res, pathname);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, e instanceof SyntaxError ? 400 : 500, { error: e.message });
  }
});

// Bound to this machine only: the API writes files.
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Echorus contents: http://localhost:${PORT}/echorus-contents.html`);
  console.log(`Presets folder: ${path.relative(process.cwd(), PRESET_DIR) || PRESET_DIR}`);
});

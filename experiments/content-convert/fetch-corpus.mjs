#!/usr/bin/env node
// Fetch a corpus of adobe.com authored pages (<page>.plain.html) and the fragments they link.
// Plain fetch, Node's default user agent, one request per second, nothing else.
//
//   node fetch-corpus.mjs <out-dir> <paths.txt> [--fragments=2] [--max-fragments=6]
//
// paths.txt: one site path per line (/products/photoshop.html). Writes <out-dir>/files/*.html and
// <out-dir>/manifest.json: { pages: { path: { status, file, fragments: [path] } }, fragments: {…} }.
// Re-running skips what is already saved.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const [out, list, ...flags] = process.argv.slice(2);
if (!out || !list) { console.error('usage: fetch-corpus.mjs <out-dir> <paths.txt>'); process.exit(1); }
const opt = Object.fromEntries(flags.map((f) => f.replace(/^--/, '').split('=')));
const DEPTH = Number(opt.fragments ?? 2);
const MAX_FRAGMENTS = Number(opt['max-fragments'] ?? 6);
const ORIGIN = 'https://www.adobe.com';
mkdirSync(join(out, 'files'), { recursive: true });
const manifestFile = join(out, 'manifest.json');
const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : { pages: {}, fragments: {} };

// The homepage's document lives at /homepage/index-loggedout (the plain of / is a 404 and
// /homepage/index says "Preview has moved").
const plainUrl = (path) => {
  if (path === '/') path = '/homepage/index-loggedout';
  return `${ORIGIN}${path.replace(/\.html$/, '').replace(/\/$/, '/index')}.plain.html`;
};
const fileOf = (path) => `${path.replace(/^\//, '').replace(/[^a-z0-9._-]+/gi, '_') || 'root'}.plain.html`;

let last = 0;
async function get(url) {
  const wait = 1000 - (Date.now() - last);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  last = Date.now();
  try {
    const res = await fetch(url, { redirect: 'follow' });
    return { status: res.status, body: res.ok ? await res.text() : '' };
  } catch (e) {
    return { status: 0, body: '', error: String(e) };
  }
}

/** Fragment links in a document: Milo inlines any link whose path holds /fragments/. */
export function fragmentLinks(html) {
  const out = new Set();
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    let u;
    try { u = new URL(m[1].replaceAll('&amp;', '&'), ORIGIN); } catch { continue; }
    if (!/(^|\.)adobe\.com$|\.aem\.(page|live)$|\.hlx\.(page|live)$/.test(u.host)) continue;
    if (!u.pathname.includes('/fragments/')) continue;
    out.add(u.pathname.replace(/\.html$/, ''));
  }
  return [...out];
}

async function save(kind, path, depth) {
  const store = manifest[kind];
  if (store[path]?.status === 200 || store[path]?.status === 404) return store[path];
  const url = plainUrl(path);
  const r = await get(url);
  const entry = { url, status: r.status, file: r.status === 200 ? fileOf(`${kind}-${path}`) : null, fragments: [] };
  if (r.status === 200) {
    writeFileSync(join(out, 'files', entry.file), r.body);
    entry.fragments = fragmentLinks(r.body);
  }
  store[path] = entry;
  writeFileSync(manifestFile, JSON.stringify(manifest, null, 1));
  console.log(kind, r.status, path);
  if (depth < DEPTH) for (const f of entry.fragments.slice(0, MAX_FRAGMENTS)) await save('fragments', f, depth + 1);
  return entry;
}

const paths = readFileSync(list, 'utf8').split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('#'));
for (const p of paths) await save('pages', p, 0);
console.log('done', Object.keys(manifest.pages).length, 'pages', Object.keys(manifest.fragments).length, 'fragments');

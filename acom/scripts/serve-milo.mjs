#!/usr/bin/env node
// Serves the Milo harness: a consumer-style site whose /libs is Milo itself (context/milo/libs,
// read only) and whose /blocks are ours (out/milo/blocks). See milo/README.md.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const ROOT = join(PKG, '..');
const ROUTES = [
  // MILO_LIBS: another Milo checkout's libs (a branch laid out by export-to-milo.mjs).
  ['/libs/', process.env.MILO_LIBS ?? join(ROOT, 'context/milo/libs/')],
  ['/blocks/', join(PKG, 'milo/blocks/')],
  ['/styles/', join(PKG, 'milo/styles/')],
  ['/fixtures/', join(PKG, 'src/blocks/router-marquee/fixtures/')],
  // Each block's fetched media (gitignored): /media/<slug>/<file>.
  ['/media/whats-new/', join(PKG, 'src/blocks/whats-new/fixtures/media/')],
  ['/media/social-proof/', join(PKG, 'src/blocks/social-proof/fixtures/media/')],
  ['/media/products/', join(PKG, 'src/blocks/products/fixtures/media/')],
  ['/harness/merch-card/', join(PKG, 'harness/merch-card/')],
  ['/scripts/', join(PKG, 'harness/milo/')],
  ['/', join(PKG, 'harness/milo/')],
];
// The live content's own media addresses (an authoring host's /homepage/videos/…/media_<hash>.mp4,
// or Milo's video block asking for /media_<hash>.mp4 at the code root) find the fetched copy by name.
const MEDIA_DIRS = ROUTES.filter(([p]) => p.startsWith('/media/')).map(([, d]) => d);
const byName = (path) => {
  const name = path.split('/').pop();
  if (!/^media_[0-9a-f]+\.(mp4|png|jpg)$/.test(name)) return null;
  return MEDIA_DIRS.map((d) => join(d, name)).find((f) => existsSync(f)) ?? null;
};
// Drop-ins (C2-6): a page that sets <meta name="acom-libs" content="/swap-libs"> gets Milo's libs as they
// are, except the blocks we replace, which are answered with ours under Milo's own names. The page
// keeps Milo's tables; only the code inside the block changes, as it would on adobe.com.
export const SWAPS = { 'router-marquee': 'acom-router-marquee', 'base-card': 'acom-whats-new', 'elastic-carousel': 'acom-category-router', 'rich-content': 'acom-rich-content', 'carousel-c2': 'acom-social-proof', news: 'acom-news', 'explore-card': 'acom-products', tabs: 'acom-tabs', 'merch-card-collection-autoblock': 'acom-merch-card', 'merch-card-autoblock': 'acom-merch-card' };
// A swapped block that hands a shape back to Milo (rich-content's fallback, d-rc-fallback) asks for
// its own file with ?acom-fallback: that request gets Milo's original.
function swapped(path, fallback = false) {
  if (!path.startsWith('/swap-libs/')) return null;
  const shared = path.match(/^\/swap-libs\/(?:c2\/)?styles\/(acom-milo-(?:rules|analytics))\.js$/);
  if (shared) return { type: '.js', body: readFileSync(join(PKG, `milo/styles/${shared[1]}.js`)) };
  if (path === '/swap-libs/c2/styles/acom-shared.css') return { type: '.css', body: readFileSync(join(PKG, 'milo/styles/acom-shared.css')) };
  // Test pages only: Milo's merch module (what starts commerce.js) is answered by a stand-in that
  // writes the live page's prices (harness/merch-card/commerce-stand-in.js, offers.json).
  if (path === '/swap-libs/blocks/merch/merch.js') return { type: '.js', body: readFileSync(join(PKG, 'harness/merch-card/commerce-stand-in.js')) };
  // c2 blocks, and Milo's M@S autoblocks (libs/blocks/, C2-63).
  const m = path.match(/^\/swap-libs\/(?:c2\/)?blocks\/([a-z0-9-]+)\/\1\.(js|css)$/);
  if (m && SWAPS[m[1]] && !fallback) {
    const ours = SWAPS[m[1]];
    let body = readFileSync(join(PKG, `milo/blocks/${ours}/${ours}.${m[2]}`), 'utf8');
    // Our CSS keys on our own class; the loader calls the default export with the block.
    if (m[2] === 'js') body = `${body.replace(/export default (async )?function (\w+)\b/, '$1function $2')}
export default function __acomInit(el) { el.classList.add('${ours}'); return ${body.match(/export default (?:async )?function (\w+)\b/)[1]}(el); }\n`;
    return { type: `.${m[2]}`, body };
  }
  const file = join(ROOT, 'context/milo/libs', path.slice('/swap-libs/'.length));
  return existsSync(file) && statSync(file).isFile() ? { type: extname(file), body: readFileSync(file) } : null;
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };

// overrides: { '/libs/c2/styles/styles.css': '<css text>' } serves that text in place of the file
// (the scorecard's token-overhead check swaps in what Milo's own token sync would produce).
export function start(port = Number(process.env.PORT ?? 6020), { overrides = {} } = {}) {
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(req.url.split('?')[0]));
    // M@S's fragment service (/mas/io/fragment?id=…): answered from the saved fragments (C2-63).
    if (path === '/mas/io/fragment') {
      const id = new URLSearchParams(req.url.split('?')[1]).get('id') ?? '';
      const file = join(PKG, 'contracts/acom/merch-card/fixtures/cpro-plans', `${id.replace(/[^0-9a-f-]/g, '')}.json`);
      if (existsSync(file)) { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(readFileSync(file)); return; }
      res.writeHead(404).end(); return;
    }
    const swap = swapped(path, /[?&]acom-fallback\b/.test(req.url));
    if (swap) { res.writeHead(200, { 'content-type': TYPES[swap.type] ?? 'text/plain', 'cache-control': 'no-store' }).end(swap.body); return; }
    if (path in overrides) { res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'text/plain', 'cache-control': 'no-store' }).end(overrides[path]); return; }
    const [prefix, dir] = ROUTES.find(([p]) => path.startsWith(p));
    let file = join(dir, path.slice(prefix.length) || 'ours.html');
    if (!existsSync(file)) file = byName(path) ?? file;
    if (!(file.startsWith(dir) || MEDIA_DIRS.some((d) => file.startsWith(d))) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await start();
  console.log('Ours:   http://localhost:6020/ours.html\nMilo\'s: http://localhost:6020/milo.html');
}

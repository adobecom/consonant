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
  ['/libs/', join(ROOT, 'context/milo/libs/')],
  ['/blocks/', join(PKG, 'milo/blocks/')],
  ['/styles/', join(PKG, 'milo/styles/')],
  ['/fixtures/', join(PKG, 'src/blocks/router-marquee/fixtures/')],
  // Each block's fetched media (gitignored): /media/<slug>/<file>.
  ['/media/whats-new/', join(PKG, 'src/blocks/whats-new/fixtures/media/')],
  ['/scripts/', join(PKG, 'harness/milo/')],
  ['/', join(PKG, 'harness/milo/')],
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };

// overrides: { '/libs/c2/styles/styles.css': '<css text>' } serves that text in place of the file
// (the scorecard's token-overhead check swaps in what Milo's own token sync would produce).
export function start(port = Number(process.env.PORT ?? 6020), { overrides = {} } = {}) {
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(req.url.split('?')[0]));
    if (path in overrides) { res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'text/plain', 'cache-control': 'no-store' }).end(overrides[path]); return; }
    const [prefix, dir] = ROUTES.find(([p]) => path.startsWith(p));
    const file = join(dir, path.slice(prefix.length) || 'ours.html');
    if (!file.startsWith(dir) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await start();
  console.log('Ours:   http://localhost:6020/ours.html\nMilo\'s: http://localhost:6020/milo.html');
}

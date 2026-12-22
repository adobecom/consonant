// One server for all three arms, same headers for all (no compression, cache-control: no-store),
// so bytes and timings compare like for like:
//   /home-milo.html, /home-ours.html   the composed Milo pages (bench/pages), everything else they
//                                      ask for is answered by acom's own harness server (unchanged)
//   /astro/...                         the Astro static build (dist/)
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { start as startAcom } from '../../../acom/scripts/serve-milo.mjs';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.webp': 'image/webp' };
const send = (res, file) => res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));

export async function start(port = Number(process.env.PORT ?? 6120)) {
  const acom = await startAcom(0);
  const acomHandler = acom.listeners('request')[0];
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(req.url.split('?')[0]));
    if (/^\/home-(milo|ours)\.html$/.test(path)) return send(res, join(HERE, 'pages', path));
    if (path === '/astro' || path.startsWith('/astro/')) {
      let file = join(DIST, path.slice('/astro'.length));
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
      if (!file.startsWith(DIST) || !existsSync(file)) return res.writeHead(404).end();
      return send(res, file);
    }
    return acomHandler(req, res);
  });
  await new Promise((r) => server.listen(port, r));
  return { server, close: () => { server.close(); acom.close(); } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await start();
  console.log('http://localhost:6120/home-milo.html\nhttp://localhost:6120/home-ours.html\nhttp://localhost:6120/astro/');
}

// Saves each block's DOM as Milo hands it to the block's init (after Milo's own page-level
// decoration: links, pictures, video autoblocks). That is the shape the Astro templates must emit
// for blocks that keep their client JS.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { start } from './serve.mjs';
const out = process.argv[2];
const srv = await start(6123);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
await p.route(/\/(swap-libs\/c2\/blocks|blocks\/acom-router-marquee)\/[a-z0-9-]+\/[a-z0-9-]+\.js$/, async (route) => {
  const res = await route.fetch();
  let body = await res.text();
  body = body.replace(/export default (async )?function (\w+)/, 'export default $1function __wrapped(el) { (window.__pre ??= []).push(el.outerHTML); return __orig(el); }\n$1function __orig');
  await route.fulfill({ response: res, body });
});
await p.goto('http://localhost:6123/home-ours.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
const pre = await p.evaluate(() => window.__pre);
writeFileSync(out, pre.join('\n\n<!-- ======== -->\n\n'));
console.log(pre.length, 'blocks');
await b.close(); srv.close();

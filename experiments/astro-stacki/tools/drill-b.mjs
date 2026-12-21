// Drill (b): the product grid from three across to four across, by changing the authored section
// style (the only place this layout is decided in both systems). Milo page: the authored HTML is
// rewritten in flight (the stand-in for editing the document); Astro: the JSON entry was edited and rebuilt.
import { chromium } from 'playwright';
import { start } from '../bench/serve.mjs';
const out = process.argv[2];
const srv = await start(6128);
const b = await chromium.launch();
for (const [name, path] of [['milo-ours', '/home-ours.html'], ['astro', '/astro/']]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  if (path.endsWith('.html')) await p.route((u) => u.pathname === path, async (r) => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace('three-up, container, dark', 'four-up, container, dark') }); });
  await p.goto('http://localhost:6128' + path, { waitUntil: 'networkidle' });
  for (let y = 0; y < 9000; y += 600) { await p.mouse.wheel(0, 600); await p.waitForTimeout(50); }
  await p.waitForTimeout(1000);
  const grid = p.locator('.section.product-grid');
  console.log(name, await grid.evaluate((e) => `${e.className} | cols=${getComputedStyle(e).gridTemplateColumns}`));
  await grid.screenshot({ path: `${out}/drill-b-${name}.png` });
  await p.close();
}
await b.close(); srv.close();

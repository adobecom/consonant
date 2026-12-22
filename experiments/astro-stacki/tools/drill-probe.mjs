import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { start } from '../bench/serve.mjs';
const wt = process.argv[2];
const srv = await start(6127);
const b = await chromium.launch();
for (const [path, swap] of [['/home-ours.html', true], ['/astro/', false]]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  if (swap) {
    await p.route((u) => u.pathname.endsWith('/acom-router-marquee.css'), (r) => r.fulfill({ contentType: 'text/css', body: readFileSync(`${wt}/acom/milo/blocks/acom-router-marquee/acom-router-marquee.css`) }));
  }
  await p.goto('http://localhost:6127' + path, { waitUntil: 'networkidle' });
  for (let y = 0; y < 9000; y += 600) { await p.mouse.wheel(0, 600); await p.waitForTimeout(50); }
  await p.waitForTimeout(800);
  console.log(path, JSON.stringify(await p.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).borderTopLeftRadius : 'none'; };
    return { neutralBg: getComputedStyle(document.body).getPropertyValue('--s2-neutral-background-color-default').trim(),
      categoryCard: r('.acom-cr-card'), whatsNewMedia: r('.acom-wn-media'), productCard: r('.acom-product-card'), sectionTop: r('.section.rounded-corners-top'), sectionBottom: getComputedStyle(document.querySelector('.section.rounded-corners-bottom')).borderBottomLeftRadius };
  })));
  await p.close();
}
await b.close(); srv.close();

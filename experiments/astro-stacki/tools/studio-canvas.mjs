// Scrolls the Studio canvas to the category router, clicks a card's title and a news headline, and
// records what the inspector offers for each.
import { chromium } from 'playwright';
const out = process.argv[2];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
await p.goto('http://127.0.0.1:4350/studio', { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(12000);
const frame = p.frames().find((f) => f.url().includes('avb-design')) ?? p.frames()[1];
for (const [name, sel] of [['09-canvas-category-card', '.acom-cr-card h3, .acom-category-router h3'], ['10-canvas-news-title', '.acom-news-title'], ['11-canvas-product-card', '.acom-product-card-title']]) {
  const el = frame.locator(sel).first();
  await el.scrollIntoViewIfNeeded().catch(() => {});
  await p.waitForTimeout(2500);
  await el.click({ timeout: 8000 }).catch((e) => console.log('click failed', sel, e.message.slice(0, 120)));
  await p.waitForTimeout(2000);
  await p.screenshot({ path: `${out}/${name}.png` });
  const insp = await p.locator('body').innerText();
  console.log('====', name, '\n', insp.split('\n').filter(Boolean).slice(0, 60).join(' | ').slice(0, 1200));
}
await b.close();

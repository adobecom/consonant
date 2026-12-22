import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)); });
p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 300)));
await p.goto('http://127.0.0.1:4350/studio', { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(12000);
const frame = p.frames().find((f) => f.url().includes('avb-design'));
console.log(await frame.evaluate(async () => {
  const el = document.querySelector('.acom-category-router');
  el.scrollIntoView();
  await new Promise((r) => setTimeout(r, 3000));
  return `status=${el.dataset.blockStatus} visibility=${getComputedStyle(el).visibility} classes=${el.className} firstRow=${el.firstElementChild?.outerHTML.slice(0, 400)}`;
}));
await frame.evaluate(() => window.scrollBy(0, -120)); await p.waitForTimeout(1500); await p.screenshot({ path: process.argv[2] + '/12-canvas-category-router-edited.png' }); const fb = await p.locator('iframe').first().boundingBox(); await p.mouse.click(fb.x + 250, fb.y + 330); await p.waitForTimeout(2000); await p.screenshot({ path: process.argv[2] + '/13-canvas-category-card-click.png' }); console.log((await p.locator('body').innerText()).split('\n').filter(Boolean).slice(0, 60).join(' | '));
await b.close();

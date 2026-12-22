import { chromium } from 'playwright';
const out = process.argv[2];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 200)));
await p.goto('http://127.0.0.1:4350/studio', { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(20000);
await p.screenshot({ path: `${out}/02-canvas.png` });
// left rail buttons, with their accessible names
const rail = await p.locator('button, a').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().x < 44).map((e) => `${Math.round(e.getBoundingClientRect().y)} ${e.getAttribute('aria-label') ?? e.title ?? ''}`));
console.log(rail.join('\n'));
await b.close();

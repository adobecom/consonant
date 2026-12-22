import { chromium } from 'playwright';
import { start } from '../bench/serve.mjs';
const [, , path, sel, width = '1440'] = process.argv;
const srv = await start(6124);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +width, height: 900 } });
await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
await p.goto('http://localhost:6124' + path, { waitUntil: 'networkidle' });
for (let y = 0; y < 9000; y += 600) { await p.mouse.wheel(0, 600); await p.waitForTimeout(50); }
await p.waitForTimeout(800);
console.log(await p.evaluate((s) => [...document.querySelectorAll(s)].map((e) => { const c = getComputedStyle(e); return `${e.className} | display=${c.display} cols=${c.gridTemplateColumns} w=${e.getBoundingClientRect().width}`; }).join('\n'), sel));
await b.close(); srv.close();

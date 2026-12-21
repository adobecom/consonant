// One load of a page: every request with its gzip size, any page errors, and a full-page screenshot.
import { chromium } from 'playwright';
import { gzipSync } from 'node:zlib';
import { start } from './serve.mjs';
const [, , path, width = '1440', shot] = process.argv;
const srv = await start(6121);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +width, height: 900 } });
const reqs = [];
p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
p.on('requestfailed', (r) => console.log('FAILED', r.url(), r.failure()?.errorText));
p.on('response', async (r) => { const body = await r.body().catch(() => Buffer.alloc(0)); reqs.push([r.status(), gzipSync(body).length, r.url().replace('http://localhost:6121', '')]); });
await p.goto('http://localhost:6121' + path, { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
for (let y = 0; y < 20000; y += 600) { await p.mouse.wheel(0, 600); await p.waitForTimeout(60); }
await p.waitForTimeout(1000);
if (shot) await p.screenshot({ path: shot, fullPage: true });
for (const r of reqs) console.log(r.join('\t'));
console.log('requests', reqs.length);
await b.close(); srv.close();

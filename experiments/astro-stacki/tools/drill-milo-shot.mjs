// The Milo + acom page with the token drill's rebuilt CSS (from a scratch worktree) swapped in.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { start } from '../bench/serve.mjs';
const [, , wt, out] = process.argv;
const srv = await start(6126);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
await p.route((u) => u.pathname.endsWith('/acom-router-marquee.css'), (r) => r.fulfill({ contentType: 'text/css', body: readFileSync(`${wt}/acom/milo/blocks/acom-router-marquee/acom-router-marquee.css`) }));
await p.route((u) => u.pathname.endsWith('/acom-shared.css'), (r) => r.fulfill({ contentType: 'text/css', body: readFileSync(`${wt}/acom/milo/styles/acom-shared.css`) }));
await p.goto('http://localhost:6126/home-ours.html', { waitUntil: 'networkidle' });
for (let y = 0; y < 9000; y += 600) { await p.mouse.wheel(0, 600); await p.waitForTimeout(60); }
await p.waitForTimeout(1000);
await p.screenshot({ path: out, fullPage: true });
await b.close(); srv.close();

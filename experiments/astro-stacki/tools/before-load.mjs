import { chromium } from 'playwright';
import { start } from '../bench/serve.mjs';
const srv = await start(6125);
const b = await chromium.launch();
for (const path of ['/astro/', '/home-ours.html']) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await ctx.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (4 * 1048576) / 8, uploadThroughput: (1.5 * 1048576) / 8 });
  await p.goto('http://localhost:6125' + path, { waitUntil: 'load' });
  console.log(path, await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0].loadEventEnd; return performance.getEntriesByType('resource').filter((e) => e.startTime < n).map((e) => `${Math.round(e.startTime)}-${Math.round(e.responseEnd)} ${Math.round(e.encodedBodySize / 1024)}KB ${e.name.replace(/^http:\/\/localhost:\d+/, '')}`).join('\n'); }));
  await ctx.close();
}
await b.close(); srv.close();

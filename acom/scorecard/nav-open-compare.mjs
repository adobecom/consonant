#!/usr/bin/env node
// Is the global nav's slow open a Pricing thing? Opens the Products menu on several live pages at
// a 4x slower CPU and times it (Event Timing, worst event), with each page's element count.
//   node scorecard/nav-open-compare.mjs [--loads=3] [--cpu=4]
import { chromium } from 'playwright';
import { BEACONS } from './live-swap.mjs';
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const LOADS = Number(arg('loads', 3)); const CPU = Number(arg('cpu', 4));
const PAGES = ['https://www.adobe.com/pricing.html', 'https://www.adobe.com/creativecloud/pro/plans.html', 'https://www.adobe.com/acrobat/plans.html', 'https://www.adobe.com/'];
const browser = await chromium.launch({ headless: false, args: ['--window-position=-2400,0'] });
const res = {};
for (let i = 0; i < LOADS; i++) for (const url of PAGES) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route('**/*', (r) => (BEACONS.some((re) => re.test(r.request().url())) ? r.abort() : r.continue()));
  const page = await ctx.newPage();
  await page.addInitScript(() => { navigator.sendBeacon = () => true; window.__ev = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) window.__ev.push(e.duration); }).observe({ type: 'event', durationThreshold: 16 }); });
  await page.goto(url, { waitUntil: 'load', timeout: 90000 }); await page.waitForTimeout(5000);
  const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const els = await page.evaluate(() => document.querySelectorAll('*').length);
  const cards = await page.evaluate(() => document.querySelectorAll('merch-card').length);
  await page.click('header button.mega-menu:has-text("Products")', { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(2000);
  const worst = Math.round(Math.max(0, ...(await page.evaluate(() => window.__ev))));
  const k = url.replace('https://www.adobe.com', '') || '/';
  (res[k] ??= { ms: [], els, cards }).ms.push(worst);
  await ctx.close();
}
await browser.close();
for (const [k, v] of Object.entries(res)) { const s = [...v.ms].sort((a, b) => a - b); console.log(`${k.padEnd(32)} open Products: median ${s[s.length >> 1]} ms (${v.ms.join(', ')}); ${v.els} elements, ${v.cards} merch cards`); }

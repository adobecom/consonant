#!/usr/bin/env node
// Two checks on live Plans pages, phone (4x slower CPU, mobile connection), a few loads each:
//  1. Target: does LCP wait for Adobe Target? Its request (experienceedge …/interact) is held for
//     0, 1, 2 or 4 s and then failed, so nothing reaches Adobe; if LCP moves with the hold, it waits.
//  2. Deep-linked tabs: LCP with the default tab against a link that opens another tab (?<tabs id>=<tab>).
// Other measurement calls are blocked as in live-swap.mjs. Headed Chrome, off screen.
//   node scorecard/plans-tests.mjs [--loads=3] [--url=<url>]
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEACONS } from './live-swap.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=') ?? d;
const LOADS = Number(arg('loads', 3));
const URLS = arg('url', 'https://www.adobe.com/creativecloud/pro/plans.html,https://www.adobe.com/acrobat/plans.html').split(',');
const TARGET = /\/experienceedge\/.*\/interact/;
const OTHER = BEACONS.filter((re) => !String(re).includes('interact'));
const OUT = join(PKG, 'generated/scorecard/plans-tests'); mkdirSync(OUT, { recursive: true });

async function load(browser, url, holdMs) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
  let targetSeen = 0; let targetAt = null;
  await ctx.route('**/*', async (r) => {
    const u = r.request().url();
    if (TARGET.test(u)) { targetSeen += 1; await new Promise((res) => setTimeout(res, holdMs)); return r.abort(); }
    if (/\/experienceedge\/.*\/collect/.test(u) || OTHER.some((re) => re.test(u))) return r.abort();
    return r.continue();
  });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.__lcp = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp.push([e.startTime, (e.element?.innerText || e.url || e.element?.tagName || '').replace(/\s+/g, ' ').trim().slice(0, 50)]); }).observe({ type: 'largest-contentful-paint', buffered: true });
    navigator.sendBeacon = () => true;
  });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (4 * 1048576) / 8, uploadThroughput: (1.5 * 1048576) / 8 });
  page.on('request', (q) => { if (TARGET.test(q.url()) && targetAt == null) targetAt = Date.now(); });
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'load', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(Math.max(6000, holdMs + 3000));
  const lcp = await page.evaluate(() => window.__lcp.at(-1));
  const tabs = await page.evaluate(() => [...document.querySelectorAll('.tabs')].map((b) => ({ id: b.id.replace(/^tabs-/, ''), deeplinks: [...b.querySelectorAll('[data-deeplink]')].map((x) => x.dataset.deeplink), labels: [...b.querySelectorAll('[role="tab"]')].map((x) => x.textContent.trim().slice(0, 30)) })));
  await ctx.close();
  return { lcp: Math.round(lcp?.[0] ?? -1), el: lcp?.[1], targetSeen, targetStart: targetAt ? targetAt - t0 : null, tabs };
}
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor((s.length - 1) / 2)]; };
const browser = await chromium.launch({ headless: false, channel: 'chrome', args: ['--window-position=-2400,-2400', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const report = {};
try {
  for (const url of URLS) {
    const short = url.replace('https://www.adobe.com', ''); report[url] = { target: {}, tabs: {} };
    console.log(`\n${short} (phone)`);
    let tabsInfo = null;
    for (const hold of [0, 1000, 2000, 4000]) {
      const runs = []; for (let i = 0; i < LOADS; i++) runs.push(await load(browser, url, hold));
      tabsInfo ??= runs[0].tabs; report[url].target[hold] = runs;
      console.log(`  Target held ${hold / 1000}s: LCP ${runs.map((r) => r.lcp).join(' / ')} (median ${med(runs.map((r) => r.lcp))}) · Target requests ${runs[0].targetSeen} · LCP "${runs[0].el}"`);
    }
    const t = tabsInfo?.find((x) => x.deeplinks.length > 1) ?? tabsInfo?.find((x) => x.labels.length > 1);
    if (!t) { console.log('  tabs: none with deep links'); continue; }
    console.log(`  tabs "${t.id}": ${t.labels.join(' | ')} · deep links: ${t.deeplinks.join(', ') || '(none)'}`);
    const links = t.deeplinks.length > 1 ? t.deeplinks.slice(1, 3) : [];
    for (const dl of links) {
      const u = `${url}?${encodeURIComponent(t.id)}=${encodeURIComponent(dl)}`;
      const runs = []; for (let i = 0; i < LOADS; i++) runs.push(await load(browser, u, 0));
      report[url].tabs[dl] = runs;
      console.log(`  deep link ?${t.id}=${dl}: LCP ${runs.map((r) => r.lcp).join(' / ')} (median ${med(runs.map((r) => r.lcp))}) · LCP "${runs[0].el}"`);
    }
  }
} finally { await browser.close(); }
const file = join(OUT, `${new Date().toISOString().slice(0, 10)}.json`);
writeFileSync(file, `${JSON.stringify(report, null, 1)}\n`); console.log(`\n${file}`);

#!/usr/bin/env node
// Why a live page's largest paint (LCP) lands when it does. For each page, phone (4x slower CPU,
// a mobile connection) and desktop, a few fresh loads: the LCP element, and its time split the way
// web.dev does it: server response (TTFB), the wait before the LCP file starts loading, the load
// itself, and the wait to draw it after it arrived. Plus what the page was doing meanwhile: when
// merch cards were defined and filled, when the price and fragment calls ran, which scripts and how
// much main-thread blocking came before the paint. Outgoing measurement calls are blocked as in
// live-swap.mjs. Headed Chrome, off screen (adobe.com refuses headless).
//
//   node scorecard/lcp-breakdown.mjs [--loads=3] [--only=phone|desktop] [--url=<url>,<url>]
// Writes generated/scorecard/lcp-breakdown/<date>.json and prints a summary per page and device.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEACONS } from './live-swap.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=') ?? d;
const LOADS = Number(arg('loads', 3));
const URLS = arg('url', 'https://www.adobe.com/acrobat/plans.html,https://www.adobe.com/creativecloud/pro/plans.html').split(',');
const DEVICES = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, cpu: 4, net: { latency: 150, down: 4, up: 1.5 },
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, cpu: 1, net: null },
};
const ONLY = arg('only', null);
const OUT = join(PKG, 'generated/scorecard/lcp-breakdown');
mkdirSync(OUT, { recursive: true });

const OBSERVE = () => {
  const m = window.__lcpb = { lcp: [], long: [], marks: {} };
  const describe = (n) => {
    if (!n?.tagName) return null;
    const own = `${n.tagName.toLowerCase()}${n.id ? `#${n.id}` : ''}${n.classList?.length ? `.${[...n.classList].slice(0, 3).join('.')}` : ''}`;
    let host = n; while (host && !host.matches?.('merch-card, [data-block-status], .section > div[class]')) host = host.parentElement ?? host.getRootNode?.()?.host;
    const text = (n.innerText || n.alt || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    return `${own}${host && host !== n ? ` in ${host.tagName.toLowerCase()}${host.classList?.length ? `.${[...host.classList].slice(0, 2).join('.')}` : ''}` : ''}${text ? ` "${text}"` : ''}`;
  };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) m.lcp.push({ t: e.startTime, render: e.renderTime, load: e.loadTime, size: e.size, url: e.url, el: describe(e.element), inCard: !!e.element?.closest?.('merch-card') || !!e.element?.getRootNode?.()?.host?.closest?.('merch-card') }); }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) m.long.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true });
  // Merch cards: when the element is defined, when the first one is in the page, when its price shows.
  customElements.whenDefined('merch-card').then(() => { m.marks.cardDefined = performance.now(); });
  const tick = () => {
    if (!m.marks.cardInPage && document.querySelector('merch-card')) m.marks.cardInPage = performance.now();
    const price = document.querySelector('merch-card [is="inline-price"], merch-card span.price, merch-card .price');
    if (!m.marks.priceShown && price && (price.textContent || '').match(/\d/)) m.marks.priceShown = performance.now();
    if (!m.marks.priceShown || !m.marks.cardInPage) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const KINDS = [
  ['lit', /\/lit[-/.]|lit-html|lit-element|@lit/],
  ['merch / MAS code', /\/mas\/|merch|commerce\.js|\/deps\/mas/],
  ['price and offer calls', /wcs|\/web_commerce_artifact|commerce\.adobe\.com\/(?!amsterdam)|offers?\b.*json/],
  ['MAS fragments', /mas\.adobe\.com|\/adobe\/sites\/fragments|odin|aem-fragment/],
  ['Target / personalization', /tt\.omtrdc|adobetarget|\/interact|mep|manifest/],
  ['fonts', /use\.typekit|\.woff2?/],
];

async function load(browser, url, dev) {
  const ctx = await browser.newContext({ viewport: dev.viewport, deviceScaleFactor: dev.deviceScaleFactor, isMobile: dev.isMobile, hasTouch: dev.hasTouch, userAgent: dev.userAgent });
  await ctx.route('**/*', (r) => (BEACONS.some((re) => re.test(r.request().url())) ? r.abort() : r.continue()));
  const page = await ctx.newPage();
  await page.addInitScript(OBSERVE);
  await page.addInitScript(() => { navigator.sendBeacon = () => true; });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: dev.cpu });
  if (dev.net) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: dev.net.latency, downloadThroughput: (dev.net.down * 1048576) / 8, uploadThroughput: (dev.net.up * 1048576) / 8 });
  await page.goto(url, { waitUntil: 'load', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(6000);
  const r = await page.evaluate((kinds) => {
    const m = window.__lcpb;
    const nav = performance.getEntriesByType('navigation')[0];
    const last = m.lcp.at(-1) ?? {};
    const res = performance.getEntriesByType('resource');
    const lcpRes = last.url ? res.find((e) => e.name === last.url) : null;
    const ttfb = nav?.responseStart ?? 0;
    const lcp = last.t ?? null;
    const parts = lcpRes
      ? { ttfb, 'wait before loading it': lcpRes.startTime - ttfb, 'loading it': lcpRes.responseEnd - lcpRes.startTime, 'drawing it after it arrived': lcp - lcpRes.responseEnd }
      : { ttfb, 'waiting to draw (text, or a file already in hand)': lcp - ttfb };
    const before = res.filter((e) => e.startTime < (lcp ?? 0));
    const byKind = Object.fromEntries(kinds.map(([k, src]) => { const re = new RegExp(src); const hit = res.filter((e) => re.test(e.name)); return [k, hit.length ? { first: Math.round(Math.min(...hit.map((e) => e.startTime))), lastEnd: Math.round(Math.max(...hit.map((e) => e.responseEnd))), count: hit.length, beforeLcp: hit.filter((e) => e.startTime < lcp).length } : null]; }));
    const scripts = before.filter((e) => e.initiatorType === 'script' || /\.js(\?|$)/.test(e.name));
    const tbtBefore = m.long.filter(([s]) => s < lcp).reduce((n, [, d]) => n + Math.max(0, d - 50), 0);
    return {
      lcp: Math.round(lcp), element: last.el, inCard: last.inCard, url: last.url || null, size: last.size, candidates: m.lcp.map((e) => [Math.round(e.t), e.el?.slice(0, 70)]),
      parts: Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, Math.round(v)])),
      marks: Object.fromEntries(Object.entries(m.marks).map(([k, v]) => [k, Math.round(v)])),
      byKind, scriptsBeforeLcp: scripts.length, kbBeforeLcp: Math.round(before.reduce((n, e) => n + (e.transferSize || 0), 0) / 1024),
      blockingBeforeLcp: Math.round(tbtBefore), domContentLoaded: Math.round(nav?.domContentLoadedEventEnd ?? 0),
    };
  }, KINDS.map(([k, re]) => [k, re.source]));
  await ctx.close();
  return r;
}

const median = (xs) => { const s = xs.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const browser = await chromium.launch({ headless: false, channel: 'chrome', args: ['--window-position=-2400,-2400', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const report = { read: new Date().toISOString(), pages: {} };
try {
  for (const url of URLS) {
    report.pages[url] = {};
    for (const [name, dev] of Object.entries(DEVICES)) {
      if (ONLY && ONLY !== name) continue;
      const loads = [];
      for (let i = 0; i < LOADS; i++) loads.push(await load(browser, url, dev));
      report.pages[url][name] = loads;
      const mid = loads.slice().sort((a, b) => a.lcp - b.lcp)[Math.floor((loads.length - 1) / 2)];
      console.log(`\n${url.replace('https://www.adobe.com', '')} · ${name}: LCP ${loads.map((l) => l.lcp).join(' / ')} ms (median ${median(loads.map((l) => l.lcp))})`);
      console.log(`  LCP element (middle load): ${mid.element}${mid.inCard ? '  [inside a merch card]' : ''}`);
      console.log(`  split: ${Object.entries(mid.parts).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
      console.log(`  merch card: defined ${mid.marks.cardDefined ?? '—'} · in page ${mid.marks.cardInPage ?? '—'} · first price shown ${mid.marks.priceShown ?? '—'}`);
      for (const [k, v] of Object.entries(mid.byKind)) if (v) console.log(`  ${k}: ${v.count} requests, first at ${v.first}, last done ${v.lastEnd}, ${v.beforeLcp} before LCP`);
      console.log(`  before LCP: ${mid.scriptsBeforeLcp} scripts, ${mid.kbBeforeLcp} KB, ${mid.blockingBeforeLcp} ms main-thread blocking; DOMContentLoaded ${mid.domContentLoaded}`);
      if (mid.candidates.length > 1) console.log(`  LCP candidates in order: ${mid.candidates.map(([t, e]) => `${t} ${e}`).join(' → ')}`);
    }
  }
} finally { await browser.close(); }
const file = join(OUT, `${new Date().toISOString().slice(0, 10)}.json`);
writeFileSync(file, `${JSON.stringify(report, null, 1)}\n`);
console.log(`\n${file}`);

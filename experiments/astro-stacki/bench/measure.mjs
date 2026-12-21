#!/usr/bin/env node
// Lab comparison, three arms of the same homepage content, served by one local server:
//   milo   Milo's own blocks on Milo's loader      /home-milo.html
//   ours   acom blocks on Milo's loader            /home-ours.html
//   astro  Astro static build, acom CSS + islands  /astro/
// Device settings are acom/scorecard's (lcp-breakdown.mjs, merch-card-swap.mjs): phone 390x844 at
// DPR 3, 4x CPU, 150 ms / 4 Mbps down / 1.5 Mbps up; desktop 1440x900, no throttling. Loads are
// interleaved across arms. Requests to other hosts (Typekit, Launch, Milo's federal placeholders) are
// blocked in every arm so only local files count; the Milo arms would make them on a real page.
// Lab numbers on one machine. They compare the arms with each other; they are not field data.
import { chromium } from 'playwright';
import { gzipSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { start } from './serve.mjs';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const LOADS = Number(arg('loads', 20));
const ONLY = arg('only', null);
const OUT = arg('out', new URL('./results/lab.json', import.meta.url).pathname);
const ARMS = { milo: '/home-milo.html', ours: '/home-ours.html', astro: '/astro/' };
const DEVICES = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, cpu: 4, net: { latency: 150, down: 4, up: 1.5 },
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, cpu: 1, net: null },
};
const PORT = 6130;
const BASE = `http://localhost:${PORT}`;

const kind = (url, ct = '') => {
  const p = new URL(url).pathname;
  if (/\.m?js$/.test(p) || ct.includes('javascript')) return 'js';
  if (/\.css$/.test(p) || ct.includes('css')) return 'css';
  if (ct.includes('html') || p.endsWith('/') || p.endsWith('.html')) return 'html';
  if (/\.json$/.test(p)) return 'json';
  return 'media';
};

async function load(browser, path, dev, { bytes = false } = {}) {
  const ctx = await browser.newContext({ viewport: dev.viewport, deviceScaleFactor: dev.deviceScaleFactor, isMobile: dev.isMobile, hasTouch: dev.hasTouch, userAgent: dev.userAgent, reducedMotion: 'no-preference' });
  let external = 0;
  await ctx.route(/^https?:\/\/(?!localhost)/, (r) => { external++; return r.abort(); });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  if (dev.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: dev.cpu });
  if (dev.net) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: dev.net.latency, downloadThroughput: (dev.net.down * 1048576) / 8, uploadThroughput: (dev.net.up * 1048576) / 8 });
  await page.addInitScript(() => {
    window.__m = { lcp: 0, lcpEl: '', cls: 0, long: [] };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__m.lcp = e.startTime; window.__m.lcpEl = `${e.element?.tagName ?? ''}.${[...(e.element?.classList ?? [])].slice(0, 2).join('.')} ${(e.element?.innerText ?? '').slice(0, 30)}`; } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.long.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true });
  });
  const reqs = [];
  page.on('response', async (r) => {
    if (!r.url().startsWith(BASE)) return;
    const ct = r.headers()['content-type'] ?? '';
    const k = kind(r.url(), ct);
    const entry = { url: r.url().slice(BASE.length), k, status: r.status() };
    reqs.push(entry);
    if (bytes && k !== 'media') { const b = await r.body().catch(() => null); if (b) { entry.raw = b.length; entry.gz = gzipSync(b).length; } }
  });
  await page.goto(BASE + path, { waitUntil: 'load', timeout: 120000 }).catch(() => {});
  await page.waitForTimeout(3000);
  if (bytes) { // the weight pass also scrolls to the end, so lazy blocks and islands load
    for (let y = 0; y < 12000; y += 500) { await page.mouse.wheel(0, 500); await page.waitForTimeout(80); }
    await page.waitForTimeout(2000);
  }
  const m = await page.evaluate(() => {
    const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null;
    // TBT as Lighthouse defines it: long-task time over 50 ms, between first paint and the end of the window.
    const tbt = window.__m.long.filter(([s]) => fcp == null || s >= fcp).reduce((n, [, d]) => n + Math.max(0, d - 50), 0);
    const nav = performance.getEntriesByType('navigation')[0];
    return { lcp: window.__m.lcp, lcpEl: window.__m.lcpEl, cls: window.__m.cls, tbt, fcp, load: nav?.loadEventEnd ?? null };
  });
  await ctx.close();
  return { ...m, requests: reqs.length, codeRequests: reqs.filter((r) => r.k !== 'media').length, external, reqs: bytes ? reqs : undefined };
}

const median = (xs) => { const s = xs.filter((x) => x != null).sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const pct = (xs, p) => { const s = xs.filter((x) => x != null).sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };

const srv = await start(PORT);
const browser = await chromium.launch();
const report = { read: new Date().toISOString(), loads: LOADS, devices: DEVICES, arms: ARMS, weight: {}, results: {} };
try {
  // Weight: one unthrottled desktop load per arm with bodies (deterministic files; gzip -6 of each).
  for (const [arm, path] of Object.entries(ARMS)) {
    const r = await load(browser, path, DEVICES.desktop, { bytes: true });
    const w = { html: 0, css: 0, js: 0, json: 0, files: {} };
    for (const q of r.reqs.filter((x) => x.gz != null)) { w[q.k] += q.gz; w.files[q.k] = (w.files[q.k] ?? 0) + 1; }
    // what loads before any scrolling, from the first timed load below, is reported separately
    w.requests = r.requests; w.codeRequests = r.codeRequests; w.external = r.external;
    w.list = r.reqs.filter((x) => x.k !== 'media').map((x) => `${x.status} ${x.k} ${x.gz ?? '-'} ${x.url}`);
    report.weight[arm] = w;
    console.log(arm, JSON.stringify({ ...w, list: undefined }));
  }
  for (const [dev, d] of Object.entries(DEVICES)) {
    if (ONLY && ONLY !== dev) continue;
    report.results[dev] = Object.fromEntries(Object.keys(ARMS).map((a) => [a, []]));
    for (let i = 0; i < LOADS; i++) {
      for (const [arm, path] of Object.entries(ARMS)) {
        const r = await load(browser, path, d);
        report.results[dev][arm].push(r);
      }
      process.stdout.write(`${dev} ${i + 1}/${LOADS}\r`);
    }
    console.log();
    for (const [arm, rs] of Object.entries(report.results[dev])) {
      const s = (k) => Math.round(median(rs.map((r) => r[k])) * 1000) / 1000;
      console.log(dev, arm, 'LCP', s('lcp'), 'p75', Math.round(pct(rs.map((r) => r.lcp), 0.75)), 'CLS', s('cls'), 'TBT', s('tbt'), 'FCP', s('fcp'), 'req', s('requests'), 'lcpEl', rs[0].lcpEl);
    }
    writeFileSync(OUT, JSON.stringify(report, null, 1));
  }
} finally {
  await browser.close();
  srv.close();
}
writeFileSync(OUT, JSON.stringify(report, null, 1));

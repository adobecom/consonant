#!/usr/bin/env node
// What moves on the live adobe.com homepage on a phone. Real visits (CrUX, Nov 2026) put the
// homepage's phone layout shift at 0.28, "poor", against 0.08 for adobe.com as a whole; our lab
// loads read about 0. This looks for the gap: the live page as a first-time visitor gets it
// (consent banner, personalization, promo, all of it), on a phone with a 4x slower CPU and a
// mobile connection, scrolled top to bottom the way a person does. Every layout shift is kept
// with the elements that moved, where they were and where they went.
//
// Google's number is the worst "session window" (shifts less than 1 s apart, at most 5 s long),
// not the sum; both are reported. Outgoing measurement calls are blocked as in live-swap.mjs, so
// these loads don't land in Adobe's data. Headed Chrome (adobe.com refuses headless).
//
//   node scorecard/cls-hunt.mjs [--loads=3] [--width=390] [--hold=<s>] [--no-throttle] [--background] [--url=...]
// Writes generated/scorecard/cls-hunt/<date>.json and prints the elements that moved most.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEACONS } from './live-swap.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=') ?? d;
const LOADS = Number(arg('loads', 3));
const WIDTH = Number(arg('width', 390));
const URL_ = arg('url', 'https://www.adobe.com/');
const THROTTLE = !process.argv.includes('--no-throttle');
const BACKGROUND = process.argv.includes('--background');
// --hold=<s>: stay on the hero that long before scrolling (it advances on its own; people read it).
const HOLD = Number(arg('hold', 0)) * 1000;
const OUT = join(PKG, 'generated/scorecard/cls-hunt');
mkdirSync(OUT, { recursive: true });

// In the page, before anything else: keep every shift with what moved.
const OBSERVE = () => {
  window.__shifts = [];
  window.__scrolling = false;
  const describe = (n) => {
    if (!n || !n.tagName) return n?.nodeName ?? '?';
    const own = `${n.tagName.toLowerCase()}${n.id ? `#${n.id}` : ''}${n.classList?.length ? `.${[...n.classList].slice(0, 3).join('.')}` : ''}`;
    const block = n.closest?.('[data-block-status], .section > div[class]');
    const section = n.closest?.('.section');
    const where = block && block !== n ? ` in ${block.tagName.toLowerCase()}.${[...block.classList].slice(0, 2).join('.')}` : '';
    const idx = section ? ` (section ${[...document.querySelectorAll('main > .section')].indexOf(section) + 1})` : (n.closest?.('header') ? ' (header)' : n.closest?.('footer') ? ' (footer)' : '');
    const text = (n.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 50);
    return `${own}${where}${idx}${text ? ` "${text}"` : ''}`;
  };
  const r = (x) => [x.x, x.y, x.width, x.height].map(Math.round);
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      window.__shifts.push({
        t: Math.round(e.startTime), value: e.value, input: e.hadRecentInput, scrolling: window.__scrolling, scrollY: Math.round(scrollY),
        sources: (e.sources ?? []).map((s) => ({ node: describe(s.node), from: r(s.previousRect), to: r(s.currentRect) })),
      });
    }
  }).observe({ type: 'layout-shift', buffered: true });
};

/** Google's layout shift: the worst window of shifts under 1 s apart, at most 5 s long. */
function sessionMax(shifts) {
  let best = 0; let cur = 0; let start = -1; let last = -1;
  for (const s of shifts.filter((x) => !x.input)) {
    if (start < 0 || s.t - last > 1000 || s.t - start > 5000) { cur = 0; start = s.t; }
    cur += s.value; last = s.t; best = Math.max(best, cur);
  }
  return best;
}

async function visit(browser) {
  const ctx = await browser.newContext({
    viewport: { width: WIDTH, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    // The browser's own user agent by default; --android-ua sends a phone one (off by owner rule: no spoofing on adobe.com).
    ...(process.argv.includes('--android-ua') ? { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' } : {}),
  });
  let blocked = 0;
  await ctx.route('**/*', (route) => { if (BEACONS.some((re) => re.test(route.request().url()))) { blocked += 1; return route.abort(); } return route.continue(); });
  const page = await ctx.newPage();
  await page.addInitScript(OBSERVE);
  await page.addInitScript(() => { navigator.sendBeacon = () => true; });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  // A middling mobile connection (Lighthouse's "slow 4G" is 1.6 Mbps / 150 ms; this is a little better).
  if (THROTTLE) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (4 * 1024 * 1024) / 8, uploadThroughput: (1.5 * 1024 * 1024) / 8 });
  await page.goto(URL_, { waitUntil: 'load', timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(4000 + HOLD);
  // Read the page as a person: a screen at a time, with a pause, top to bottom.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 420) {
    await page.evaluate((to) => { window.__scrolling = true; scrollTo({ top: to, behavior: 'instant' }); }, y);
    await page.waitForTimeout(150);
    await page.evaluate(() => { window.__scrolling = false; });
    await page.waitForTimeout(650);
  }
  await page.waitForTimeout(1500);
  const shifts = await page.evaluate(() => window.__shifts);
  const banner = await page.evaluate(() => !!document.querySelector('#onetrust-banner-sdk, #onetrust-consent-sdk [role="dialog"]'));
  await ctx.close();
  return { shifts, blocked, banner, cls: sessionMax(shifts), sum: shifts.filter((s) => !s.input).reduce((n, s) => n + s.value, 0) };
}

const args = BACKGROUND ? ['--window-position=-2400,-2400', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] : [];
const browser = await chromium.launch({ headless: false, channel: 'chrome', args });
const loads = [];
try {
  for (let i = 0; i < LOADS; i++) {
    const v = await visit(browser);
    loads.push(v);
    console.log(`load ${i + 1}: layout shift ${v.cls.toFixed(3)} (Google's way), ${v.sum.toFixed(3)} summed, ${v.shifts.length} shifts, consent banner ${v.banner ? 'shown' : 'not shown'}`);
  }
} finally { await browser.close(); }

// What moved most, over every load: each source element's share of the shift it was part of.
const by = {};
for (const v of loads) for (const s of v.shifts.filter((x) => !x.input)) {
  const n = Math.max(1, s.sources.length);
  for (const src of s.sources.length ? s.sources : [{ node: '(no source)' }]) {
    const k = src.node.replace(/"[^"]*"$/, '').trim();
    by[k] ??= { value: 0, count: 0, scrolling: 0, example: src };
    by[k].value += s.value / n; by[k].count += 1; if (s.scrolling) by[k].scrolling += 1;
  }
}
const ranked = Object.entries(by).sort((a, b) => b[1].value - a[1].value);
console.log('\nWhat moved most (shift value shared among the elements of each shift, summed over loads):');
for (const [k, v] of ranked.slice(0, 15)) console.log(`  ${v.value.toFixed(3)}  x${v.count}${v.scrolling ? ` (${v.scrolling} while scrolling)` : ''}  ${k}\n         ${v.example.from ? `${JSON.stringify(v.example.from)} -> ${JSON.stringify(v.example.to)}` : ''} ${v.example.node?.match(/"[^"]*"$/)?.[0] ?? ''}`);
const file = join(OUT, `${new Date().toISOString().slice(0, 10)}-${WIDTH}${HOLD ? `-hold${HOLD / 1000}` : ''}${THROTTLE ? '' : '-fast'}.json`);
writeFileSync(file, `${JSON.stringify({ url: URL_, width: WIDTH, throttle: THROTTLE, loads, ranked }, null, 1)}\n`);
console.log(`\n${file}`);

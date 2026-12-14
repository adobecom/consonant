#!/usr/bin/env node
// What a tap costs on the live /pricing.html, Milo's bar against ours (scorecard/pricing-page.mjs):
// each pill in turn, All Filters (opens and closes the drawer), and typing a search. Every
// interaction's duration as INP counts it (Event Timing), split into wait, work and paint, with
// what the work was spent on. Field INP on desktop is 206 ms (CrUX, p75, to 2026-12-12).
//   node scorecard/pricing-inp.mjs [--loads=3] [--width=1440] [--cpu=1]
import { chromium } from 'playwright';
import { openPricing, PRICING_URL } from './pricing-page.mjs';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const LOADS = Number(arg('loads', 3)); const WIDTH = Number(arg('width', 1440)); const CPU = Number(arg('cpu', 1));
const OBSERVE = () => {
  window.__ev = [];
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) window.__ev.push({ id: e.interactionId, name: e.name, dur: e.duration, wait: e.processingStart - e.startTime, work: e.processingEnd - e.processingStart, paint: e.startTime + e.duration - e.processingEnd }); }).observe({ type: 'event', durationThreshold: 16, buffered: true });
};
const worst = (evs) => { const by = {}; for (const e of evs) if (!by[e.id] || e.dur > by[e.id].dur) by[e.id] = e; return Object.values(by).sort((a, b) => b.dur - a.dur)[0]; };
const browser = await chromium.launch({ headless: false, args: ['--window-position=-2400,0'] });
const all = { milo: {}, ours: {} };
for (let i = 0; i < LOADS; i++) for (const arm of i % 2 ? ['ours', 'milo'] : ['milo', 'ours']) {
  const { ctx, page } = await openPricing(browser, arm, WIDTH, OBSERVE);
  const cdp = await ctx.newCDPSession(page); if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await page.goto(PRICING_URL, { waitUntil: 'load', timeout: 90000 }); await page.waitForTimeout(5000);
  const bar = arm === 'ours' ? '.acom-pricing-bar' : '.product-pricing-filter-bar';
  const labels = await page.$$eval(`${bar} label`, (ls) => ls.filter((l) => l.offsetWidth).map((l) => l.innerText.trim()));
  const step = async (name, fn) => { const n = await page.evaluate(() => window.__ev.length); await fn(); await page.waitForTimeout(1500); const w = worst(await page.evaluate((k) => window.__ev.slice(k), n)); (all[arm][name] ??= []).push(w ? Math.round(w.dur) : 0); if (w && i === 0) console.log(`${arm.padEnd(4)} ${name.padEnd(28)} ${Math.round(w.dur)} ms (wait ${Math.round(w.wait)}, work ${Math.round(w.work)}, paint ${Math.round(w.paint)}) ${w.name}`); };
  // The customer-type pills (Business turns the category off, so the category pill is not tapped).
  for (const l of ['Students & Teachers', 'Business', 'Individuals']) if (labels.includes(l)) await step(`pill ${l}`, () => page.click(`${bar} label:has-text("${l}")`));
  await step('All Filters (open)', () => page.click(`${bar} button[aria-haspopup=dialog]`));
  await step('drawer close (Escape)', () => page.keyboard.press('Escape'));
  await page.click(`${bar} input[type=search]`);
  await step('search: type a letter', () => page.keyboard.type('p'));
  await ctx.close();
}
await browser.close();
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
console.log(`\nMedian of ${LOADS} loads, width ${WIDTH}, CPU ${CPU}x:`);
for (const name of Object.keys(all.milo)) console.log(`  ${name.padEnd(28)} milo ${med(all.milo[name])} ms   ours ${all.ours[name] ? med(all.ours[name]) : '-'} ms`);

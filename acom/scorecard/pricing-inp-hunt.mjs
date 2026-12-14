#!/usr/bin/env node
// Where does Pricing's desktop field INP (206 ms, p75) come from, if not the filter bar
// (WORKLOG 8)? Times every other kind of tap on the live /pricing.html, Milo as shipped: the
// global nav, a card's links and buttons, and taps made while the page is still loading. Each
// interaction's worst event (Event Timing), split into wait / work / paint, with the scripts the
// long animation frame ran (LoAF). Navigations away are stopped; beacons blocked (Target too).
//   node scorecard/pricing-inp-hunt.mjs [--loads=3] [--width=1440] [--cpu=1]
import { chromium } from 'playwright';
import { openPricing, PRICING_URL } from './pricing-page.mjs';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const LOADS = Number(arg('loads', 3)); const WIDTH = Number(arg('width', 1440)); const CPU = Number(arg('cpu', 1));
const OBSERVE = () => {
  window.__ev = []; window.__loaf = [];
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) window.__ev.push({ id: e.interactionId, t: e.startTime, name: e.name, dur: e.duration, wait: e.processingStart - e.startTime, work: e.processingEnd - e.processingStart, paint: e.startTime + e.duration - e.processingEnd }); }).observe({ type: 'event', durationThreshold: 16, buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__loaf.push({ t: e.startTime, end: e.startTime + e.duration, scripts: e.scripts.map((s) => ({ src: (s.sourceURL || s.invoker || '').split('/').slice(-2).join('/'), fn: s.sourceFunctionName, inv: s.invoker, ms: Math.round(s.duration) })).filter((s) => s.ms > 4) }); }).observe({ type: 'long-animation-frame', buffered: true });
};
const browser = await browser0();
async function browser0() { return chromium.launch({ headless: false, args: ['--window-position=-2400,0'] }); }
const all = {}; const why = {};
for (let i = 0; i < LOADS; i++) {
  const { ctx, page } = await openPricing(browser, 'milo', WIDTH, OBSERVE);
  ctx.on('page', (p) => { if (p !== page) p.close().catch(() => {}); });
  let loaded = false;
  await page.route('**/*', (r) => (loaded && r.request().isNavigationRequest() && r.request().frame() === page.mainFrame() ? r.abort() : r.fallback()));
  const cdp = await ctx.newCDPSession(page); if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const record = async (name, from) => {
    const r = await page.evaluate((k) => ({ ev: window.__ev.slice(k), loaf: window.__loaf }), from);
    const by = {}; for (const e of r.ev) if (!by[e.id] || e.dur > by[e.id].dur) by[e.id] = e;
    const w = Object.values(by).sort((a, b) => b.dur - a.dur)[0];
    (all[name] ??= []).push(w ? Math.round(w.dur) : 0);
    if (w && (!why[name] || w.dur > why[name].dur)) {
      const lf = r.loaf.filter((f) => f.end > w.t && f.t < w.t + w.dur).flatMap((f) => f.scripts).sort((a, b) => b.ms - a.ms).slice(0, 3);
      why[name] = { dur: Math.round(w.dur), wait: Math.round(w.wait), work: Math.round(w.work), paint: Math.round(w.paint), event: w.name, scripts: lf.map((s) => `${s.ms}ms ${s.inv || ''} ${s.fn || ''} ${s.src}`.trim()) };
    }
  };
  const step = async (name, fn) => { const n = await page.evaluate(() => window.__ev.length); try { await fn(); } catch (e) { (all[name] ??= []).push(null); return; } await page.waitForTimeout(1500); await record(name, n); await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(500); };
  // Taps while loading: the first pill as soon as it exists, and the nav right after.
  const nav = page.goto(PRICING_URL, { waitUntil: 'load', timeout: 90000 });
  await page.locator('.product-pricing-filter-bar label:visible').nth(1).waitFor({ timeout: 60000 });
  await step('early: pill as soon as it shows', () => page.locator('.product-pricing-filter-bar label:visible').nth(1).click({ timeout: 5000 }));
  await nav; loaded = true; await page.waitForTimeout(4000);
  await step('nav: open Products', () => page.click('header button.mega-menu:has-text("Products")', { timeout: 5000 }));
  await step('nav: open Learn & Support', () => page.click('header button.mega-menu:has-text("Learn")', { timeout: 5000 }));
  const card = page.locator('merch-card:visible').first();
  await card.scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
  await step('card: See terms', () => card.locator('a:has-text("See terms")').click({ timeout: 5000 }));
  await step('card: Free trial', () => card.locator('a:has-text("Free trial")').click({ timeout: 5000 }));
  await step('card: Buy now', () => card.locator('a:has-text("Buy now")').click({ timeout: 5000 }));
  await page.mouse.wheel(0, 2500); await page.waitForTimeout(1500);
  const lower = page.locator('merch-card:visible').nth(9);
  await step('card further down: Buy now', () => lower.locator('a:has-text("Buy now")').click({ timeout: 5000 }));
  await ctx.close();
}
await browser.close();
const med = (a) => { const s = a.filter((x) => x != null).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
console.log(`\nMilo as shipped, width ${WIDTH}, CPU ${CPU}x, ${LOADS} loads (median, worst, and what the worst spent its time on):`);
for (const [name, v] of Object.entries(all)) console.log(`  ${name.padEnd(34)} median ${med(v)} ms, worst ${Math.max(...v.filter((x) => x != null))} ms  ${why[name] ? `(wait ${why[name].wait}, work ${why[name].work}, paint ${why[name].paint}, ${why[name].event}) ${why[name].scripts.join(' | ')}` : ''}`);

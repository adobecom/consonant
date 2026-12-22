#!/usr/bin/env node
// Live swap for the Pricing filter bar: the real /pricing.html, loaded with Milo's bar and with
// ours in its place, everything else identical. Ours goes in where Milo builds its bar: Milo's
// merch-card-collection-autoblock.js is served with one line changed, the call to
// buildProductPricingBar(collection, groups) becomes our buildBar() (src/blocks/pricing/pricing.js)
// with the same groups, placeholders and translated names. Milo's wiring (hash, drawer, counts),
// its stylesheet, M@S and the cards are the page's own in both arms. Our CSS and the shared sheet
// go in as styles in the head before the page runs, as a page carrying our block links them.
//
//   node scorecard/pricing-swap.mjs [--check] [--loads=10] [--widths=1920,1440,1280,1024,375]
// --check: one load per arm and width, a picture of the bar, the bar's pieces at rest.
// Measured per load: layout shift (all of it, and the bar's share), whether the bar ever changed
// stacking, the bar at rest. Browser's own user agent, beacons blocked, headed (adobe.com refuses
// headless). Writes generated/scorecard/pricing-swap/<date>.json (and pictures with --check).
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPricing } from './pricing-page.mjs';
import { compare } from './live-swap.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const CHECK = process.argv.includes('--check');
const LOADS = CHECK ? 1 : Number(arg('loads', 10));
const WIDTHS = arg('widths', '1920,1440,1280,1024,375').split(',').map(Number);
const URL_ = 'https://www.adobe.com/pricing.html';
const OUT = join(PKG, 'generated/scorecard/pricing-swap'); mkdirSync(OUT, { recursive: true });

const OBSERVE = () => {
  window.__ls = []; window.__stack = []; window.__lcp = 0;
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls.push({ t: e.startTime, value: e.value, bar: (e.sources || []).some((s) => s.node?.closest?.('.product-pricing-filter-bar, .acom-pricing-bar, merch-card-collection')) }); }).observe({ type: 'layout-shift', buffered: true });
  new MutationObserver(() => { const b = document.querySelector('.product-pricing-filter-bar'); if (b) window.__stack.push(b.hasAttribute('data-stacked')); })
    .observe(document, { subtree: true, attributes: true, attributeFilter: ['data-stacked'] });
};
const REST = () => {
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map((v) => Math.round(v)); };
  const bar = document.querySelector('.acom-pricing-bar, .product-pricing-filter-bar');
  const visible = [...(bar?.querySelectorAll('.acom-filter-pill, .product-pricing-filter-trigger, .product-pricing-pill') ?? [])].filter((p) => p.offsetWidth);
  return {
    bar: box(bar), search: box(bar?.querySelector('.acom-search-field, .product-pricing-filter-search')),
    pills: visible.map((p) => ({ box: box(p), text: p.innerText.trim(), on: p.matches(':has(input:checked), button') })),
    firstCard: box(document.querySelector('merch-card-collection merch-card')),
    names: [...(bar?.querySelectorAll('input[type=radio]') ?? [])].filter((i) => i.closest('label').offsetWidth).map((i) => i.getAttribute('aria-label') || i.closest('label').innerText.trim()),
  };
};

async function load(browser, arm, width) {
  const { ctx, page, swapped } = await openPricing(browser, arm, width, OBSERVE);
  await page.goto(URL_, { waitUntil: 'load', timeout: 90000 });
  await page.waitForTimeout(5000);
  const r = await page.evaluate(() => ({ ls: window.__ls, stack: window.__stack, lcp: window.__lcp }));
  const rest = await page.evaluate(REST);
  let shot;
  if (CHECK) { const bar = await page.$('.acom-pricing-bar, .product-pricing-filter-bar'); await bar?.scrollIntoViewIfNeeded(); shot = join(OUT, `${arm}-${width}.png`); await page.screenshot({ path: shot, clip: { x: 0, y: Math.max(0, rest.bar[1] - 40 - (await page.evaluate(() => scrollY))), width, height: Math.min(900, rest.bar[3] + 400) } }); }
  await ctx.close();
  if (arm === 'ours' && !swapped()) throw new Error('the autoblock was never requested: nothing was swapped');
  const sum = (a) => +a.reduce((s, x) => s + x.value, 0).toFixed(3);
  return { cls: sum(r.ls), barCls: sum(r.ls.filter((x) => x.bar)), stackChanges: r.stack.length, lcp: Math.round(r.lcp), rest, shot };
}

const browser = await chromium.launch({ headless: false, args: ['--window-position=-2400,0'] });
const out = { url: URL_, date: new Date().toISOString(), loads: LOADS, widths: {} };
for (const width of WIDTHS) {
  const runs = { milo: [], ours: [] };
  for (let i = 0; i < LOADS; i++) for (const arm of i % 2 ? ['ours', 'milo'] : ['milo', 'ours']) runs[arm].push(await load(browser, arm, width));
  out.widths[width] = runs;
  const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const line = (arm) => `${arm} shift ${med(runs[arm].map((x) => x.cls))} (bar ${med(runs[arm].map((x) => x.barCls))}), stack changes ${runs[arm][0].stackChanges}, search ${runs[arm][0].rest.search?.[2]}, bar ${runs[arm][0].rest.bar?.[2]}x${runs[arm][0].rest.bar?.[3]}`;
  console.log(`${width}: ${line('milo')} | ${line('ours')}`);
  if (!CHECK) {
    // Layout shift scaled by 1000 for the comparison (compare() rounds to whole units).
    const k = (arm, f) => runs[arm].map(f).filter((v) => v != null);
    out.widths[width].compare = {
      cls: { ...compare(k('ours', (x) => x.cls * 1000), k('milo', (x) => x.cls * 1000)), unit: 'layout shift × 1000' },
      lcp: { ...compare(k('ours', (x) => x.lcp), k('milo', (x) => x.lcp)), unit: 'ms' },
    };
    const p75 = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.ceil(0.75 * s.length) - 1]; };
    out.widths[width].p75 = Object.fromEntries(['milo', 'ours'].map((arm) => [arm, { cls: p75(k(arm, (x) => x.cls)), lcp: p75(k(arm, (x) => x.lcp)) }]));
    console.log(`  p75 shift milo ${out.widths[width].p75.milo.cls} ours ${out.widths[width].p75.ours.cls}; ${JSON.stringify(out.widths[width].compare)}`);
  }
}
await browser.close();
const file = join(OUT, `${out.date.slice(0, 10)}${CHECK ? '-check' : ''}.json`);
writeFileSync(file, `${JSON.stringify(out, null, 1)}\n`);
console.log(`Wrote ${file}`);

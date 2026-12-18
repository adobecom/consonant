#!/usr/bin/env node
// Saves what the live /pricing.html hands our bar (the groups, the placeholders, each translated
// key) as src/blocks/pricing/fixtures/live-bar.json, for the Storybook story and tests.
//   node scripts/read-pricing-bar-fixture.mjs
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPricing, PRICING_URL } from '../scorecard/pricing-page.mjs';

const OUT = fileURLToPath(new URL('../src/blocks/pricing/fixtures/live-bar.json', import.meta.url));
const browser = await chromium.launch({ headless: false, args: ['--window-position=-2400,0'] });
const { page } = await openPricing(browser, 'ours', 1440, () => {
  let real;
  Object.defineProperty(window, 'acomPricingBar', { configurable: true, get: () => real && ((groups, placeholders, translate) => {
    const strip = (g) => ({ ...g, options: g.options.map(({ el, input, ...o }) => o) });
    window.__bar = { groups: JSON.parse(JSON.stringify(groups.map(strip))), placeholders: JSON.parse(JSON.stringify(placeholders)), translated: {} };
    const t = (k) => translate(k).then((v) => { window.__bar.translated[k] = v; return v; });
    return real(groups, placeholders, t);
  }), set: (f) => { real = f; } });
});
await page.goto(PRICING_URL, { waitUntil: 'load', timeout: 90000 }); await page.waitForTimeout(5000);
const bar = await page.evaluate(() => window.__bar);
await browser.close();
if (!bar) throw new Error('the bar was not built: has Milo changed?');
writeFileSync(OUT, `${JSON.stringify({ url: PRICING_URL, read: new Date().toISOString(), ...bar }, null, 1)}\n`);
console.log(`groups ${bar.groups.length}: ${bar.groups.map((g) => `${g.title} (${g.options.length})`).join(', ')}; translated ${Object.keys(bar.translated).join(', ')}`);

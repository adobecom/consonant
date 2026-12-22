#!/usr/bin/env node
// The live CC Pro plans page's prices, per offer, for the test pages' stand-in for commerce.js
// (harness/merch-card/fill-commerce.js). On adobe.com, M@S's commerce.js writes each price into an
// <span is="inline-price" data-wcs-osi="…" data-template="…">; this reads what it wrote for every
// offer on the page, through each tab and "Plans for:" choice, keyed by offer id, template and promotion code (one offer shows a promo price in one card and
// its regular price in another).
// Headed Chrome off screen (adobe.com refuses headless); measurement calls blocked as in live-swap.
//   node scripts/read-milo-plan-prices.mjs
// Writes harness/merch-card/offers.json (test pages only; prices change, so it is dated).
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BEACONS } from '../scorecard/live-swap.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const URL_ = 'https://www.adobe.com/creativecloud/pro/plans.html';

const browser = await chromium.launch({ headless: false, channel: 'chrome', args: ['--window-position=-2400,-2400'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
await ctx.route('**/*', (route) => (BEACONS.some((r) => r.test(route.request().url())) ? route.abort() : route.continue()));
const page = await ctx.newPage();
await page.goto(URL_, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('merch-card', { timeout: 60000 });

const offers = {};
const read = () => page.evaluate(() => [...document.querySelectorAll('span[is="inline-price"][data-wcs-osi]')]
  .filter((s) => s.textContent.trim())
  .map((s) => [`${s.dataset.wcsOsi}|${s.dataset.template ?? 'price'}|${s.dataset.promotionCode ?? ''}`, s.innerHTML]));
// Every tab, then every "Plans for:" choice in it, so each collection has loaded and been priced.
const tabs = await page.locator('.tabs [role="tab"]').count();
for (let t = 0; t < Math.max(tabs, 1); t += 1) {
  if (tabs) await page.locator('.tabs [role="tab"]').nth(t).click();
  await page.waitForTimeout(1500);
  const choices = page.locator('[role="tabpanel"]:not([hidden]) [role="radio"], [role="tabpanel"]:not([hidden]) input[type="radio"]');
  const n = await choices.count();
  for (let c = 0; c < Math.max(n, 1); c += 1) {
    if (n) await choices.nth(c).click({ force: true }).catch(() => {});
    await page.waitForTimeout(2500);
    for (const [k, v] of await read()) offers[k] = v;
  }
}
await browser.close();
writeFileSync(`${PKG}harness/merch-card/offers.json`, `${JSON.stringify({
  $comment: `Prices commerce.js wrote on ${URL_}, read ${new Date().toISOString().slice(0, 10)} (read-milo-plan-prices.mjs), by offer id|template|promotion code. Test pages only: on adobe.com, commerce.js writes them.`,
  offers,
}, null, 1)}\n`);
console.log(`${Object.keys(offers).length} prices from ${tabs} tabs`);

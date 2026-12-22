#!/usr/bin/env node
// Storybook against the live page: the Pricing filter bar's story (adobe.com/Blocks/Pricing filter bar)
// and our bar on the live /pricing.html (the `ours` arm of `node scorecard/pricing-swap.mjs --check`,
// read from its latest -check.json) should draw the bar the same, since people look at Storybook.
// At each width the check measured: the bar's size, the search's box from the bar's top-left, and
// each pill's words, state, size and x. Within 1 px counts as the same. Needs Storybook on 6006.
//
// Known, not a fault: where the bar sits on the page (the story pads a stand-in section 40; the live
// page has the heading above), so every box is taken from the bar's own top-left.
//   node scripts/check-pricing-storybook.mjs
import { chromium } from 'playwright';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const DIR = join(PKG, 'generated/scorecard/pricing-swap');
const latest = existsSync(DIR) && readdirSync(DIR).filter((f) => f.endsWith('-check.json')).sort().pop();
if (!latest) { console.log('skip: no live measurement here. First: node scorecard/pricing-swap.mjs --check'); process.exit(0); }
const file = join(DIR, latest);
const live = JSON.parse(readFileSync(file, 'utf8'));
const STORY = (w) => `http://localhost:6006/iframe.html?id=adobe-com-blocks-pricing-filter-bar--${w >= 1440 ? 'desktop-1440' : w >= 1280 ? 'desktop-1280' : w >= 600 ? 'tablet' : 'phone'}&viewMode=story`;

const browser = await chromium.launch();
let differences = 0;
for (const [width, arms] of Object.entries(live.widths)) {
  const o = arms.ours[0].rest;
  const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
  await page.goto(STORY(Number(width)));
  await page.locator('.acom-pricing-bar .acom-filter-pill').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  const s = await page.evaluate(() => {
    const bar = document.querySelector('.acom-pricing-bar');
    const b = (el) => { const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; };
    const pills = [...bar.querySelectorAll('.acom-filter-pill')].filter((p) => p.offsetWidth);
    return { bar: b(bar), search: b(bar.querySelector('.acom-search-field')), pills: pills.map((p) => ({ box: b(p), text: p.innerText.trim(), on: p.matches(':has(input:checked), button') })) };
  });
  await page.close();
  const rel = (box, bar) => [box[0] - bar[0], box[1] - bar[1], box[2], box[3]];
  const lines = [];
  const cmp = (name, a, b) => { const d = a.map((v, i) => Math.round(b[i] - v)); if (d.some((v) => Math.abs(v) > 1)) { differences++; lines.push(`  OFF ${name}: live ${JSON.stringify(a.map(Math.round))}, story ${JSON.stringify(b.map(Math.round))}`); } };
  cmp('bar size', o.bar.slice(2), s.bar.slice(2));
  cmp('search', rel(o.search, o.bar), rel(s.search, s.bar));
  if (o.pills.length !== s.pills.length) { differences++; lines.push(`  OFF pills: live ${o.pills.length}, story ${s.pills.length}`); }
  o.pills.forEach((p, i) => {
    const q = s.pills[i];
    if (!q) return;
    if (p.text !== q.text || p.on !== q.on) { differences++; lines.push(`  OFF pill ${i + 1}: live "${p.text}" ${p.on ? 'on' : 'off'}, story "${q.text}" ${q.on ? 'on' : 'off'}`); }
    cmp(`pill "${p.text}"`, rel(p.box, o.bar), rel(q.box, s.bar));
  });
  console.log(`${width}: ${lines.length ? `${lines.length} difference(s)` : `the same (bar, search, ${s.pills.length} pills)`}`);
  lines.forEach((l) => console.log(l));
}
await browser.close();
console.log(differences ? `\n${differences} difference(s) between the story and the live page.` : `\nThe story draws the bar as the live page does (${file.split('/').pop()}).`);
process.exit(differences ? 1 : 0);

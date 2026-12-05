#!/usr/bin/env node
// Storybook against the test page: the category router's story (adobe.com/Blocks/Category router,
// "Content only") and the Milo test page (harness/milo/category-router.html) should draw the
// block the same, since every overlay and motion check runs on the test page and people look at
// Storybook. Measured at the design's four widths, motion off, resting and with card 2 hovered:
// the panel's top padding, heading, paragraph and each card, from the panel's top. Within 1px
// counts as the same. Needs Storybook on 6006.
//
// Known, not a fault: the panel is 32px taller on the test page (24px at 1024 and below). The live
// page authors the section "spacing-xs-bottom", Milo's section spacing (--s2a-section-spacing-xs,
// Milo's site-wide c2/styles.css), which the test page loads and Storybook does not.
//   node scripts/check-category-router-storybook.mjs
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';

const PORT = 6073;
const STORY = 'http://localhost:6006/iframe.html?id=adobe-com-blocks-category-router--default&viewMode=story';
const server = await start(PORT);
const browser = await chromium.launch();

async function measure(url, width, hover) {
  const page = await browser.newPage({ viewport: { width, height: 1400 }, reducedMotion: 'reduce', isMobile: width < 768, hasTouch: width < 768 });
  await page.goto(url);
  await page.locator('.acom-cr-card').first().waitFor();
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector('.acom-cr-heading').scrollIntoView({ block: 'center' }));
  if (hover) { await page.locator('.acom-cr-card').nth(1).hover(); await page.waitForTimeout(600); }
  const out = await page.evaluate(() => {
    const panel = document.querySelector('.acom-cr-heading').closest('.section');
    const top = panel.getBoundingClientRect().top;
    const box = (el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y - top, w: b.width, h: b.height }; };
    const res = { panel: { ...box(panel), radius: parseFloat(getComputedStyle(panel).borderTopLeftRadius), padTop: parseFloat(getComputedStyle(panel).paddingTop) } };
    res.heading = { ...box(document.querySelector('.acom-cr-heading')), font: getComputedStyle(document.querySelector('.acom-cr-heading')).font };
    res.body = { ...box(document.querySelector('.acom-cr-intro-body')), font: getComputedStyle(document.querySelector('.acom-cr-intro-body')).font };
    document.querySelectorAll('.acom-cr-card').forEach((c, i) => {
      res[`card ${i + 1}`] = { ...box(c), title: c.querySelector('.acom-cr-title').getBoundingClientRect().height, font: getComputedStyle(c.querySelector('.acom-cr-title')).font };
    });
    return res;
  });
  await page.close();
  return out;
}

const KNOWN = { 'panel h': (width, a, b) => Math.abs(a - b - (width > 1024 ? 32 : 24)) <= 1 };

let failed = 0;
for (const width of [1920, 1440, 1024, 375]) {
  for (const hover of width >= 768 ? [false, true] : [false]) {
    const a = await measure(`http://localhost:${PORT}/category-router.html`, width, hover);
    const b = await measure(STORY, width, hover);
    const off = [], known = [];
    for (const [piece, va] of Object.entries(a)) for (const [k, x] of Object.entries(va)) {
      const y = b[piece]?.[k];
      if (KNOWN[`${piece} ${k}`]?.(width, x, y)) { known.push(`${piece} ${k}`); continue; }
      if (typeof x === 'number' ? Math.abs(x - y) > 1 : x !== y) off.push(`${piece} ${k}: test page ${typeof x === 'number' ? x.toFixed(1) : x}, Storybook ${typeof y === 'number' ? y.toFixed(1) : y}`);
    }
    const n = Object.values(a).reduce((s, v) => s + Object.keys(v).length, 0);
    console.log(`${width}${hover ? ' hovered' : ''}: ${n - off.length - known.length} of ${n} the same${known.length ? `, ${known.length} known (Milo's section spacing)` : ''}${off.length ? `, ${off.length} different` : ''}`);
    off.forEach((o) => console.log(`  ${o}`));
    failed += off.length;
  }
}
await browser.close();
server.close();
console.log(failed ? `\nStorybook and the test page differ in ${failed} places.` : '\nStorybook draws the category router as the test page does.');
process.exit(failed ? 1 : 0);

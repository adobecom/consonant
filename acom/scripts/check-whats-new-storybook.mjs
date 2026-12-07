#!/usr/bin/env node
// Storybook against the test page: What's New's story (adobe.com/Blocks/What's New, "Live
// adobe.com") and the Milo test page (harness/milo/whats-new.html) should draw the block the
// same, since every overlay and motion check runs on the test page and people look at Storybook.
// Measured at the design's four widths, motion off, resting and with card 2 hovered: the heading,
// paragraph and every card's parts, from the eyebrow's top, plus their type. Within 1px counts as
// the same. Needs Storybook on 6006.
//
// Known, not a fault: the section's padding. The test page authors the live section metadata
// ("spacing-3xl", Milo's site-wide c2/styles.css: 128, 64 below 1280, 40 on phones), which
// Storybook doesn't load; the story pads its stand-in section 80.
//   node scripts/check-whats-new-storybook.mjs
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';

const PORT = 6079;
const STORY = 'http://localhost:6006/iframe.html?id=adobe-com-blocks-what-s-new--live-adobe-com&viewMode=story';
const server = await start(PORT);
const browser = await chromium.launch();

async function measure(url, width, hover) {
  const page = await browser.newPage({ viewport: { width, height: 1400 }, reducedMotion: 'reduce', isMobile: width < 768, hasTouch: width < 768 });
  await page.goto(url);
  await page.locator('.acom-wn-card').first().waitFor();
  await page.mouse.move(1, 1);
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector('.acom-wn-card:nth-child(2), .acom-wn-row .acom-wn-card').scrollIntoView({ block: 'center' }));
  if (hover) { await page.locator('.acom-wn-card').nth(1).hover(); await page.waitForTimeout(900); }
  const out = await page.evaluate(() => {
    const top = document.querySelector('.acom-wn-eyebrow').getBoundingClientRect().top;
    const box = (el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y - top, w: b.width, h: b.height }; };
    const font = (el) => getComputedStyle(el).font;
    const res = {};
    for (const [k, s] of [['eyebrow', '.acom-wn-eyebrow'], ['heading', '.acom-wn-heading'], ['body', '.acom-wn-intro-body']]) {
      const el = document.querySelector(s); res[k] = { ...box(el), font: font(el) };
    }
    document.querySelectorAll('.acom-wn-card').forEach((c, i) => {
      const q = (s) => c.querySelector(s);
      const img = [...c.querySelectorAll('.acom-wn-frame img, .acom-wn-frame video')].find((m) => m.checkVisibility());
      res[`card ${i + 1}`] = { ...box(c), font: font(q('.acom-wn-title')) };
      res[`card ${i + 1} media`] = box(q('.acom-wn-media'));
      res[`card ${i + 1} picture`] = { w: img.getBoundingClientRect().width };
      res[`card ${i + 1} icon`] = box(q('.acom-wn-icon'));
      res[`card ${i + 1} description`] = { ...box(q('.acom-wn-description')), font: font(q('.acom-wn-description')) };
      res[`card ${i + 1} link`] = { ...box(q('.acom-wn-link-text')), font: font(q('.acom-wn-link')) };
      if (q('.acom-wn-pause')) res[`card ${i + 1} pause`] = box(q('.acom-wn-pause'));
    });
    return res;
  });
  await page.close();
  return out;
}

let failed = 0;
for (const width of [1920, 1440, 1024, 375]) {
  for (const hover of width >= 768 ? [false, true] : [false]) {
    const a = await measure(`http://localhost:${PORT}/whats-new.html`, width, hover);
    const b = await measure(STORY, width, hover);
    const off = [];
    for (const [piece, va] of Object.entries(a)) for (const [k, x] of Object.entries(va)) {
      const y = b[piece]?.[k];
      if (typeof x === 'number' ? !(Math.abs(x - y) <= 1) : x !== y) off.push(`${piece} ${k}: test page ${typeof x === 'number' ? x.toFixed(1) : x}, Storybook ${typeof y === 'number' ? y.toFixed(1) : y}`);
    }
    const n = Object.values(a).reduce((s, v) => s + Object.keys(v).length, 0);
    console.log(`${width}${hover ? ' hovered' : ''}: ${n - off.length} of ${n} the same${off.length ? `, ${off.length} different` : ''}`);
    off.forEach((o) => console.log(`  ${o}`));
    failed += off.length;
  }
}
await browser.close();
server.close();
console.log(failed ? `\nStorybook and the test page differ in ${failed} places.` : '\nStorybook draws What\'s New as the test page does (the section\'s padding aside, known).');
process.exit(failed ? 1 : 0);

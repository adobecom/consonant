#!/usr/bin/env node
// Social Proof's showing slide, measured from the code at the design's four widths, motion off: each
// piece's box from the slide's top left. The Figma rebuild (acom/TestimonialSlide, board 10.2) is
// held to these numbers, as measure-whats-new-code.mjs does for What's New.
//   node scripts/measure-social-proof-code.mjs
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';
const s = await start(6083); const b = await chromium.launch(); const out = {};
for (const w of [1920, 1440, 1024, 375]) {
  const p = await b.newPage({ viewport: { width: w, height: 1000 }, reducedMotion: 'reduce', isMobile: w < 768, hasTouch: w < 768 });
  await p.goto('http://localhost:6083/social-proof.html'); await p.waitForSelector('.acom-sp-track'); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelector('.carousel-c2').scrollIntoView({ block: 'center' })); await p.waitForTimeout(500);
  out[w] = await p.evaluate(() => {
    const slide = document.querySelector('.acom-sp-track').children[1]; const r0 = slide.getBoundingClientRect();
    const box = (sel) => { const e = slide.querySelector(sel); const r = e.getBoundingClientRect(); return [Math.round(r.left - r0.left), Math.round(r.top - r0.top), Math.round(r.width), Math.round(r.height)]; };
    return { slide: [0, 0, Math.round(r0.width), Math.round(r0.height)], copy: box('.acom-sp-copy'), quote: box('.acom-sp-quote-text'), name: box('.acom-sp-name'), title: box('.acom-sp-title'), cta: box('.acom-sp-cta a, .acom-sp-cta button, .acom-sp-cta > *') };
  });
  await p.close();
}
console.log(JSON.stringify(out)); await b.close(); s.close();

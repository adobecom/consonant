#!/usr/bin/env node
// Measures What's New's pieces in our build (Milo test page, motion off) at 1920, 1440, 1024 and
// 375, from the eyebrow's top and the section's left, for checking the Figma rebuild against the
// code. Prints JSON: { width: { piece: [x, y, w, h] } }.
//   node scripts/measure-whats-new-code.mjs > out.json
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';
const server = await start(6093); const b = await chromium.launch(); const out = {};
for (const w of [1920, 1440, 1024, 375]) {
  const p = await b.newPage({ viewport: { width: w, height: 1400 }, reducedMotion: 'reduce', isMobile: w < 768, hasTouch: w < 768 });
  await p.goto('http://localhost:6093/whats-new.html'); await p.locator('.acom-wn-card').first().waitFor(); await p.mouse.move(1, 1);
  await p.waitForTimeout(500);
  out[w] = await p.evaluate(() => {
    const top = document.querySelector('.acom-wn-eyebrow').getBoundingClientRect().top;
    const r = (n) => Math.round(n * 10) / 10;
    const box = (el) => { const b = el.getBoundingClientRect(); return [r(b.x), r(b.y - top), r(b.width), r(b.height)]; };
    const res = { eyebrow: box(document.querySelector('.acom-wn-eyebrow')), heading: box(document.querySelector('.acom-wn-heading')), body: box(document.querySelector('.acom-wn-intro-body')) };
    document.querySelectorAll('.acom-wn-card').forEach((c, i) => {
      const q = (s) => c.querySelector(s);
      res[`card ${i + 1}`] = box(c); res[`card ${i + 1} media`] = box(q('.acom-wn-media')); res[`card ${i + 1} icon`] = box(q('.acom-wn-icon'));
      res[`card ${i + 1} title`] = box(q('.acom-wn-title')); res[`card ${i + 1} description`] = box(q('.acom-wn-description')); res[`card ${i + 1} link`] = box(q('.acom-wn-link-text'));
      if (q('.acom-wn-pause')) res[`card ${i + 1} pause`] = box(q('.acom-wn-pause'));
    });
    return res;
  });
  await p.close();
}
await b.close(); server.close();
console.log(JSON.stringify(out));

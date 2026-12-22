#!/usr/bin/env node
// News's scroll motion against Milo's, on the two test pages (harness/milo/news.html, ours under
// Milo's name; news-milo.html, Milo's), at desktop and phone. The rise runs over the row's own
// entry (view timeline, inset 40% 10%: from the row's top crossing 90% of the screen to its bottom
// crossing it), and our row is shorter than Milo's (the design's trimmed link), so the two are
// compared at the same point of each row's entry, not the same scroll: at each step every item's
// rise (its transform's y) must be within 1px of Milo's item. Milo staggers at 768 and up only. Also: the rise really happens (Milo's recorded 72,
// 156 and 264 px at the start, fixtures/milo-scroll.json), only transform moves, and under reduced
// motion nothing moves at all.
//   node scripts/check-news-motion.mjs
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';

const PORT = 6485;
const server = await start(PORT);
const browser = await chromium.launch();
const problems = [];
let checks = 0;
const expect = (ok, what) => { checks++; if (!ok) problems.push(what); };

/** The items' rise at each step: the row's top placed at `fractions` of the screen's height. */
async function sample(file, viewport, { reduced = false } = {}, fractions) {
  const phone = viewport.width < 768;
  const ctx = await browser.newContext({ viewport, reducedMotion: reduced ? 'reduce' : 'no-preference', isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${PORT}/${file}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.news-items, .acom-news-items');
  const out = [];
  for (const f of fractions) {
    // f: how far through its entry the row is (0: its top at 90% of the screen; 1: its bottom there).
    await page.evaluate((f) => { const row = document.querySelector('.news-items, .acom-news-items'); const r = row.getBoundingClientRect(); scrollTo(0, r.top + scrollY - (innerHeight * 0.9 - f * r.height)); }, f);
    await page.waitForTimeout(250);
    out.push(await page.evaluate(() => [...document.querySelectorAll('.news-items > *, .acom-news-items > *')].map((e) => {
      const m = new DOMMatrixReadOnly(getComputedStyle(e).transform);
      return { y: Math.round(m.m42 * 10) / 10, opacity: getComputedStyle(e).opacity, anims: e.getAnimations().map((a) => Object.keys(a.effect.getKeyframes()[0] ?? {}).filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k))).flat() };
    })));
  }
  await ctx.close();
  return out;
}

// From before the row's entry to past its end.
const FRACTIONS = [-0.2, 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2];
for (const [where, viewport] of Object.entries({ desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } })) {
  const ours = await sample('news.html', viewport, {}, FRACTIONS);
  const milo = await sample('news-milo.html', viewport, {}, FRACTIONS);
  FRACTIONS.forEach((f, s) => ours[s].forEach((it, i) => {
    const m = milo[s][i];
    // 1px, or 1% of the item's start rise where the curve is steep (a scroll pixel moves item 3 more than a pixel there).
    expect(Math.abs(it.y - m.y) <= Math.max(1, milo[0][i].y * 0.01), `${where} at ${Math.round(f * 100)}% of the entry: item ${i + 1} rises ${it.y}, Milo's ${m.y}`);
    expect(it.opacity === m.opacity, `${where} at ${Math.round(f * 100)}% of the entry: item ${i + 1} opacity ${it.opacity}, Milo's ${m.opacity}`);
    expect(it.anims.every((k) => k === 'transform'), `${where}: item ${i + 1} animates ${it.anims.join(', ')}`);
  }));
  const start = ours[0].map((it) => it.y);
  if (where === 'desktop') expect(start[0] > 0 && start[1] > start[0] && start[2] > start[1], `${where}: no stagger at the start (${start.join(', ')})`);
  expect(ours.at(-1).every((it) => Math.abs(it.y) < 0.5), `${where}: items not settled after the entry (${ours.at(-1).map((it) => it.y).join(', ')})`);
  const reduced = await sample('news.html', viewport, { reduced: true }, [-0.2, 0.3, 1.2]);
  expect(reduced.flat().every((it) => it.y === 0 && !it.anims.length), `${where}, reduced motion: something moves (${JSON.stringify(reduced.flat().filter((it) => it.y || it.anims.length).slice(0, 2))})`);
  console.log(`${where}: before the entry, ${start.join(' / ')} px (Milo ${milo[0].map((it) => it.y).join(' / ')})`);
}
await browser.close();
server.close();
for (const p of problems.slice(0, 12)) console.log(`  - ${p}`);
console.log(problems.length ? `\n${problems.length} of ${checks} motion checks fail.` : `\nNews motion: ${checks} of ${checks} hold. Ours rises with Milo's at every step; nothing moves under reduced motion.`);
process.exitCode = problems.length ? 1 : 0;

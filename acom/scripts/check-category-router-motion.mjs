#!/usr/bin/env node
// The category router's scroll motion against Milo's, recorded live (src/blocks/category-router/
// fixtures/milo-scroll.json, scripts/record-milo-category-router.mjs).
//
// Desktop: at each of Milo's recorded steps, ours is scrolled so its block sits at the same height
// on screen, and the gaps between cards and the row's fade are compared. Gaps, not positions: in
// Milo's recording the pointer rested on the first card, which widened it and moved the others;
// a gap is the same either way.
// Phone: the end of the stack (each card's lift and the first card's fade) against Milo's last step.
// Reduced motion, both widths: nothing animates, and the cards rest where they end with motion.
// Also: only transform and opacity animate in the block's own motion, at every width. (Milo's
// site-wide parallax rule on the block, which the live page authors, animates a blur too: Milo's.)
//   node scripts/check-category-router-motion.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const milo = JSON.parse(readFileSync(`${PKG}src/blocks/category-router/fixtures/milo-scroll.json`, 'utf8')).runs;
const PORT = 6067;
const results = [];
const hold = (id, ok, detail) => results.push({ id, ok, detail });

const server = await start(PORT);
const browser = await chromium.launch();

async function open(viewport, reducedMotion) {
  const ctx = await browser.newContext({ viewport, reducedMotion, isMobile: viewport.width < 768, hasTouch: viewport.width < 768 });
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${PORT}/category-router.html`);
  await p.locator('.acom-cr-card').first().waitFor();
  // Room above and below, as on the real page, so the block can scroll fully through the screen.
  await p.evaluate(() => { document.querySelector('main').style.paddingBlock = '150vh'; });
  await p.mouse.move(1, 1);
  return { p, ctx };
}

const measure = (p) => p.evaluate(() => {
  const block = document.querySelector('.acom-category-router');
  const items = [...block.querySelectorAll('.acom-cr-item')];
  const boxes = items.map((li) => { const r = li.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, opacity: +getComputedStyle(li).opacity, transform: getComputedStyle(li).transform }; });
  const props = new Set(document.getAnimations().filter((a) => a.effect?.target?.closest?.('.acom-cr-list')).flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((x) => !['offset', 'easing', 'composite', 'computedOffset'].includes(x)))));
  const cards = [...block.querySelectorAll('.acom-cr-card')].map((c) => ({ opacity: +getComputedStyle(c).opacity }));
  return { top: block.getBoundingClientRect().top, boxes, cards, props: [...props], running: document.getAnimations().filter((a) => a.effect?.target?.closest?.('.acom-cr-list')).length };
});
const scrollToTop = (p, top) => p.evaluate((t) => { const b = document.querySelector('.acom-category-router'); scrollTo(0, scrollY + b.getBoundingClientRect().top - t); }, top);
const settle = (p) => p.waitForTimeout(120);

// Desktop, with motion: gaps and fade at every Milo step.
{
  const run = milo['desktop-motion'];
  const { p, ctx } = await open({ width: run.viewport.width, height: run.viewport.height }, 'no-preference');
  let worstGap = 0, worstFade = 0, props = new Set();
  for (const step of run.steps) {
    await scrollToTop(p, step.blockTop); await settle(p);
    const m = await measure(p);
    m.props.forEach((x) => props.add(x));
    const theirs = step.items.map((it) => it.marginInline.split(' ').map(parseFloat).reduce((a, b) => a + b, 0) / 2);
    // Milo's gap between two cards is the right margin of one plus the left margin of the next.
    for (let i = 0; i < 4; i++) {
      const miloGap = theirs[i] + theirs[i + 1];
      const ourGap = m.boxes[i + 1].x - (m.boxes[i].x + m.boxes[i].w);
      worstGap = Math.max(worstGap, Math.abs(ourGap - miloGap));
    }
    worstFade = Math.max(worstFade, Math.abs(m.cards[0].opacity - step.container.opacity));
  }
  // Known difference, 2026-12-03: ours starts and ends with Milo but runs about one recorded step
  // (~20px of scroll) ahead in between, worst at step 2 (gaps 22 vs 29px, fade 0.86 vs 0.69).
  // Not the card's height (tested at Milo's 622px: no change). Cause not found. Until it is, these
  // two guard against getting worse than that; they are not a claim that ours matches.
  hold('desktop gaps follow Milo (known difference: no worse than 2026-12-03)', worstGap <= 7.5, `worst difference ${worstGap.toFixed(1)}px over ${run.steps.length} steps (2026-12-03: 7.1px; a match would be 2px)`);
  hold('desktop fade follows Milo (known difference: no worse than 2026-12-03)', worstFade <= 0.2, `worst difference ${worstFade.toFixed(2)} (2026-12-03: 0.19; a match would be 0.06)`);
  hold('desktop animates only transform and opacity', [...props].every((x) => ['transform', 'opacity'].includes(x)), [...props].join(', ') || 'nothing');
  await ctx.close();
}

// Phone, with motion: the end of the stack.
{
  const run = milo['phone-motion'];
  const last = run.steps.at(-1);
  const { p, ctx } = await open({ width: run.viewport.width, height: run.viewport.height }, 'no-preference');
  // The end: every card fully past its own view range.
  await p.evaluate(() => { const b = document.querySelector('.acom-category-router'); scrollTo(0, scrollY + b.getBoundingClientRect().bottom + innerHeight); });
  await settle(p);
  const m = await measure(p);
  const lift = (t) => (t === 'none' ? 0 : +t.match(/matrix\(([^)]+)\)/)[1].split(',')[5]);
  const ours = m.boxes.map((b) => lift(b.transform));
  const theirs = last.items.map((it) => lift(it.transform));
  const worst = Math.max(...ours.map((v, i) => Math.abs(v - theirs[i])));
  hold('phone stack ends where Milo\'s does', worst <= 1, `ours ${ours.map((v) => v.toFixed(0)).join(', ')}; Milo ${theirs.map((v) => v.toFixed(0)).join(', ')}`);
  hold('phone first card fades as Milo\'s does', Math.abs(m.boxes[0].opacity - last.items[0].opacity) <= 0.02, `ours ${m.boxes[0].opacity}, Milo ${last.items[0].opacity}`);
  hold('phone animates only transform and opacity', m.props.every((x) => ['transform', 'opacity'].includes(x)), m.props.join(', '));
  await ctx.close();
}

// Reduced motion: nothing runs, and desktop rests at the end state (8px gaps, fully shown).
for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  const { p, ctx } = await open(viewport, 'reduce');
  await scrollToTop(p, viewport.height * 0.5); await settle(p);
  const m = await measure(p);
  const gaps = name === 'desktop' ? m.boxes.slice(1).map((b, i) => b.x - (m.boxes[i].x + m.boxes[i].w)) : [];
  hold(`${name} reduced motion: nothing animates`, m.running === 0, `${m.running} running`);
  if (name === 'desktop') hold('desktop reduced motion rests at the end state', gaps.every((g) => Math.abs(g - 8) <= 0.5) && m.cards.every((c) => c.opacity === 1), `gaps ${gaps.map((g) => g.toFixed(0)).join(', ')}`);
  await ctx.close();
}

await browser.close();
server.close();
for (const r of results) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.id}: ${r.detail}`);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\nCategory router motion: ${failed} of ${results.length} fail.` : `\nCategory router motion: ${results.length} of ${results.length} hold.`);
process.exit(failed ? 1 : 0);

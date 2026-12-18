#!/usr/bin/env node
// Social Proof's scroll-in against Milo's carousel-c2, step by step, at 1440 and 375.
// Ours is harness/milo/social-proof.html, Milo's social-proof-milo.html: the same content. Both are
// scrolled so the carousel's top sits at the same place in the window, and at each step every
// motion is read as how far it has run: 0 where it starts, 1 at rest. The slides differ in size
// (d-sp-width), so the fractions compare, not the pixels. Within 0.05 is a match.
//   - slide: the showing slide's width, from the carousel's width down to its own;
//   - spread: the gap to the next slide, from half a screen out to 8;
//   - arrow: the next arrow, from 70% of the screen out to its place (768 and up);
//   - copy: the showing slide's copy, from lowered to in place.
// Then, with reduced motion: nothing moves, at the first step everything is at rest.
//   node scripts/check-social-proof-motion.mjs
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';

const PORT = 6077;
// Differences kept on purpose. The copy's rise is the same rule as Milo's (its own box, view(),
// entry 0% to cover 30%), so a taller copy box enters view, and rises, sooner.
const KNOWN = {
  'copy 1440': "the live quote wraps one more line in the design's 510 column than in Milo's 512, so our copy box is 504 tall to Milo's 448 and its rise starts sooner (d-sp-copy-wrap)",
  'copy 375': "the design's 16 under the quote (Milo 8) makes our copy box 8 taller (d-sp-milo-name-gap)",
};
const TOLERANCE = 0.05;
const server = await start(PORT);
const browser = await chromium.launch();
let bad = 0;

async function read(page, arm) {
  return page.evaluate((arm) => {
    const block = document.querySelector('.carousel-c2');
    const ours = arm === 'ours';
    const slides = ours ? [...block.querySelector('.acom-sp-track').children] : [...block.querySelectorAll('.carousel-slide')];
    const active = ours ? slides[1] : slides.find((s) => s.classList.contains('active'));
    const next = active.nextElementSibling;
    const r = (el) => el.getBoundingClientRect();
    const copy = ours ? active.querySelector('.acom-sp-copy') : active.querySelector('.rich-content .content');
    const arrow = ours ? block.querySelector('.acom-sp-next') : block.querySelector('button.next');
    const a = r(active);
    return {
      top: r(block).top,
      w: a.width,
      gap: r(next).left - a.right,
      arrowX: arrow && r(arrow).width ? r(arrow).left : null,
      copyY: r(copy).top - a.top,
    };
  }, arm);
}

async function run(arm, width, reduced) {
  const phone = width < 768;
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference', isMobile: phone, hasTouch: phone });
  await page.goto(`http://localhost:${PORT}/${arm === 'ours' ? 'social-proof' : 'social-proof-milo'}.html`);
  await page.locator('.carousel-c2').waitFor({ state: 'attached' });
  await page.waitForTimeout(1500);
  await page.mouse.move(1, 1);
  const docTop = await page.evaluate(() => document.querySelector('.carousel-c2').getBoundingClientRect().top + scrollY);
  // The carousel's top from the window's bottom edge to its top, in 15 steps, then at rest.
  const tops = [...Array(16)].map((_, i) => Math.round(900 - (i * 900) / 15));
  const steps = [];
  for (const top of tops) {
    await page.evaluate((y) => window.scrollTo(0, y), docTop - top);
    await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
    steps.push(await read(page, arm));
  }
  // Rest: well past the range, then back to the carousel centered.
  await page.evaluate((y) => window.scrollTo(0, y), docTop - 100);
  await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
  const rest = await read(page, arm);
  await page.close();
  return { tops, steps, rest };
}

const progress = (v, start, end) => (start === end ? 1 : (v - start) / (end - start));

for (const width of [1440, 375]) {
  const phone = width < 768;
  const arms = { ours: await run('ours', width, false), milo: await run('milo', width, false) };
  // Each motion's start is the first step's value; its end, the rest.
  const frac = (arm, key) => {
    const { steps, rest } = arms[arm];
    const start = steps[0][key];
    return steps.map((s) => (s[key] == null ? null : +progress(s[key], start, rest[key]).toFixed(2)));
  };
  const keys = ['w', 'gap', 'copyY', ...(phone ? [] : ['arrowX'])];
  const names = { w: 'slide', gap: 'spread', copyY: 'copy', arrowX: 'arrow' };
  console.log(`\n${width}: carousel top in the window ${arms.ours.tops.join(' ')}`);
  for (const k of keys) {
    const o = frac('ours', k); const m = frac('milo', k);
    const off = o.map((v, i) => (v == null || m[i] == null ? 0 : Math.abs(v - m[i])));
    const worst = Math.max(...off);
    const ok = worst <= TOLERANCE;
    const why = ok ? null : KNOWN[`${names[k]} ${width}`];
    if (!ok && !why) bad++;
    console.log(`  ${ok ? 'ok  ' : why ? 'KNOWN' : 'OFF '} ${names[k].padEnd(7)} worst ${worst.toFixed(2)}${why ? `: ${why}` : ''}`);
    console.log(`        ours ${o.join(' ')}`);
    console.log(`        milo ${m.join(' ')}`);
  }
  // Reduced motion: at the first step, already at rest.
  for (const arm of ['ours', 'milo']) {
    const { steps, rest } = await run(arm, width, true);
    const moved = keys.filter((k) => steps[0][k] != null && Math.abs(steps[0][k] - rest[k]) > 1);
    if (arm === 'ours' && moved.length) bad++;
    console.log(`  reduced motion, ${arm}: ${moved.length ? `still moves: ${moved.map((k) => names[k]).join(', ')}` : 'nothing moves'}`);
  }
}
await browser.close();
server.close();
console.log(bad ? `\n${bad} check(s) off` : '\nScroll-in matches Milo; nothing moves under reduced motion.');
process.exitCode = bad ? 1 : 0;

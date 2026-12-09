#!/usr/bin/env node
// Record what Milo's category router (rich-content heading + elastic-carousel) does on live
// adobe.com as the page scrolls: where each card sits, how wide, how faded, at each step of the
// scroll, at phone and desktop widths, with and without reduced motion. Plus what the scroll costs
// the browser. This is the evidence the category router's motion contract is written from.
//
// Output:
//   src/blocks/category-router/fixtures/milo-scroll.json   numbers, committed (evidence is read, not authored)
//   test-assets/screenshots/category-router-milo/...       pictures at each step, gitignored
// adobe.com refuses headless browsers, so real Chrome opens for a few minutes.
//   node scripts/record-milo-category-router.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PAGE = 'https://www.adobe.com/';
const PKG = fileURLToPath(new URL('..', import.meta.url));
const SHOTS = join(PKG, 'test-assets/screenshots/category-router-milo');
const OUT = join(PKG, 'src/blocks/category-router/fixtures/milo-scroll.json');
const RUNS = [
  { name: 'desktop', width: 1440, height: 900, cpu: 1 },
  { name: 'phone', width: 390, height: 844, cpu: 4, mobile: true },
];
const STEPS = 24; // scroll positions from the block entering the screen to leaving it

/** In the page: everything that moves, measured. */
const MEASURE = () => {
  const block = document.querySelector('.elastic-carousel');
  const box = (e) => { const r = e.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
  const container = block.querySelector('.elastic-carousel-container');
  const items = [...block.querySelectorAll('.elastic-carousel-item')];
  const cs = (e) => getComputedStyle(e);
  return {
    block: box(block),
    container: { ...box(container), marginInlineStart: cs(container).marginInlineStart, opacity: +cs(container).opacity, transform: cs(container).transform },
    items: items.map((it) => {
      const inner = it.querySelector('.elastic-carousel-item-container') ?? it;
      const s = cs(it), si = cs(inner);
      return { ...box(it), marginInline: `${s.marginInlineStart} ${s.marginInlineEnd}`, transform: s.transform, opacity: +s.opacity, filter: s.filter, innerMargin: `${si.marginLeft} ${si.marginRight}`, position: s.position, zIndex: s.zIndex };
    }),
  };
};

rmSync(SHOTS, { recursive: true, force: true });
const browser = await chromium.launch({ headless: false, channel: 'chrome' });
const result = { source: PAGE, recorded: new Date().toISOString(), note: 'Live adobe.com, real Chrome. Read by the category router contract; do not edit, run the script again.', runs: {} };
try {
  for (const run of RUNS) {
    for (const motion of ['no-preference', 'reduce']) {
      const key = `${run.name}-${motion === 'reduce' ? 'reduced-motion' : 'motion'}`;
      const ctx = await browser.newContext({ viewport: { width: run.width, height: run.height }, isMobile: !!run.mobile, hasTouch: !!run.mobile, reducedMotion: motion, deviceScaleFactor: 1 });
      const p = await ctx.newPage();
      // Analytics stays out of Adobe's data, as in the live-swap test.
      await p.route(/(adobedc\.net|omtrdc\.net|demdex\.net|adobedtm\.com\/.*launch|sstats\.adobe\.com|edge\.adobedc)/, (r) => r.abort());
      const cdp = await ctx.newCDPSession(p);
      await p.goto(PAGE, { waitUntil: 'load', timeout: 90000 });
      await p.waitForSelector('.elastic-carousel .elastic-carousel-item', { timeout: 60000 });
      await p.waitForTimeout(2500);
      // The block's place in the page, and the heading above it.
      const where = await p.evaluate(() => {
        const block = document.querySelector('.elastic-carousel');
        const section = block.closest('.section');
        const heading = section?.querySelector('h1, h2, h3');
        const animations = [...block.querySelectorAll('*'), block].flatMap((e) => e.getAnimations().map((a) => ({ on: e.className.split(' ')[0], name: a.animationName, timeline: a.timeline?.constructor?.name, range: [a.rangeStart?.rangeName ?? String(a.rangeStart), a.rangeEnd?.rangeName ?? String(a.rangeEnd)] })));
        const uniq = [...new Map(animations.map((a) => [`${a.on}|${a.name}`, a])).values()];
        return { top: block.getBoundingClientRect().top + scrollY, height: block.offsetHeight, heading: heading?.textContent.trim().slice(0, 120), cards: [...block.querySelectorAll('.elastic-carousel-item')].map((c) => c.querySelector('h1,h2,h3,h4,h5,h6')?.textContent.trim() ?? c.textContent.trim().slice(0, 40)), animations: uniq };
      });
      const start = Math.max(0, where.top - run.height), end = where.top + where.height;
      if (run.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: run.cpu });
      // What the scroll costs: one smooth pass through the block, traced.
      await p.evaluate((y) => scrollTo(0, y), start); await p.waitForTimeout(500);
      await cdp.send('Performance.enable');
      const before = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
      const frames = await p.evaluate(async ([from, to]) => {
        const times = []; let last = performance.now();
        for (let y = from; y <= to; y += 12) { scrollTo(0, y); await new Promise(requestAnimationFrame); const now = performance.now(); times.push(now - last); last = now; }
        times.sort((a, b) => a - b);
        return { frames: times.length, median: +times[Math.floor(times.length / 2)].toFixed(1), p95: +times[Math.floor(times.length * 0.95)].toFixed(1), over33: times.filter((t) => t > 33.4).length };
      }, [start, end]);
      const after = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
      const cost = Object.fromEntries(['RecalcStyleDuration', 'LayoutDuration', 'TaskDuration', 'ScriptDuration', 'LayoutCount', 'RecalcStyleCount'].map((k) => [k, +(((after[k] ?? 0) - (before[k] ?? 0)) * (k.endsWith('Duration') ? 1000 : 1)).toFixed(1)]));
      if (run.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      // Step through: settle at each position, measure, photograph.
      const steps = [];
      mkdirSync(join(SHOTS, key), { recursive: true });
      for (let i = 0; i <= STEPS; i++) {
        const y = Math.round(start + ((end - start) * i) / STEPS);
        await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(250);
        const m = await p.evaluate(MEASURE);
        steps.push({ step: i, progress: +(i / STEPS).toFixed(3), scrollY: y, blockTop: m.block.y, ...m });
        await p.screenshot({ path: join(SHOTS, key, `${String(i).padStart(2, '0')}.png`) });
      }
      result.runs[key] = { viewport: { width: run.width, height: run.height, cpu: run.cpu }, reducedMotion: motion === 'reduce', ...where, scrollPass: { ...frames, ...cost }, steps };
      console.log(`${key}: ${where.cards.length} cards, ${where.animations.length} scroll animations, scroll pass median frame ${frames.median} ms, p95 ${frames.p95}, ${frames.over33} slow frames, layout ${cost.LayoutDuration} ms, style ${cost.RecalcStyleDuration} ms`);
      await ctx.close();
    }
  }
} finally { await browser.close(); }
mkdirSync(join(OUT, '..'), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(result, null, 2)}\n`);
console.log(`\nWrote ${OUT.replace(`${PKG}/`, '')} and pictures in test-assets/screenshots/category-router-milo/`);

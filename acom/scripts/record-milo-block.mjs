#!/usr/bin/env node
// Record what a Milo block does on live adobe.com as the page scrolls: where each card and its
// media sit, how scaled and faded, at each step from the block entering the screen to leaving it,
// at phone and desktop widths, with and without reduced motion; which animations run and on what
// timeline; and what one smooth scroll through the block costs the browser. The evidence the
// block's motion contract is written from. Selectors come from scripts/blocks.mjs.
//   src/blocks/<slug>/fixtures/milo-scroll.json        numbers, committed
//   test-assets/screenshots/<slug>-milo/<run>/NN.png   pictures at each step, gitignored
// Headed Chrome (adobe.com refuses headless); measurement beacons blocked; pointer off the block.
//   node scripts/record-milo-block.mjs --slug=<slug>
import { chromium } from 'playwright';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEACONS, PROMO } from '../scorecard/live-swap.mjs';
import { block, LIVE, SPAN } from './blocks.mjs';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const B = block();
const SHOTS = join(PKG, `test-assets/screenshots/${B.slug}-milo`);
const OUT = join(PKG, `src/blocks/${B.slug}/fixtures/milo-scroll.json`);
const RUNS = [
  { name: 'desktop', width: 1440, height: 900, cpu: 1 },
  { name: 'phone', width: 390, height: 844, cpu: 4, mobile: true },
];
const STEPS = 24;

/** In the page: every card, its media and the sections, measured where they are on screen. */
const MEASURE = ([cardSel, parts]) => {
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
  const look = (e) => { if (!e) return null; const s = getComputedStyle(e); return { transform: s.transform, opacity: +s.opacity, filter: s.filter, clipPath: s.clipPath }; };
  const secs = [...document.querySelectorAll('[data-acom-span]')];
  return {
    sections: secs.map((s) => ({ ...box(s), ...look(s) })),
    cards: secs.flatMap((s) => [...s.querySelectorAll(cardSel)]).map((c) => ({
      ...box(c), ...look(c),
      media: { ...box(c.querySelector(parts?.media ?? 'picture, video')), ...look(c.querySelector(parts?.media ?? 'picture, video')) },
      picture: { ...box(c.querySelector(parts?.picture ?? 'img, video')), ...look(c.querySelector(parts?.picture ?? 'img, video')) },
      copy: { ...box(c.querySelector(parts?.foreground ?? 'h3')), ...look(c.querySelector(parts?.foreground ?? 'h3')) },
    })),
  };
};

rmSync(SHOTS, { recursive: true, force: true });
const browser = await chromium.launch({ headless: false, channel: 'chrome' });
const result = { source: LIVE, block: B.name, recorded: new Date().toISOString(), note: `Live adobe.com, real Chrome. Read by the ${B.name} contract; do not edit, run the script again.`, runs: {} };
try {
  for (const run of RUNS) {
    for (const motion of ['no-preference', 'reduce']) {
      const key = `${run.name}-${motion === 'reduce' ? 'reduced-motion' : 'motion'}`;
      const ctx = await browser.newContext({ viewport: { width: run.width, height: run.height }, isMobile: !!run.mobile, hasTouch: !!run.mobile, reducedMotion: motion, deviceScaleFactor: 1 });
      await ctx.route('**/*', (route) => {
        const url = route.request().url();
        if (BEACONS.some((r) => r.test(url))) return route.abort();
        if (PROMO.test(url)) return route.fulfill({ contentType: 'application/json', body: '{}' });
        return route.continue();
      });
      const p = await ctx.newPage();
      const cdp = await ctx.newCDPSession(p);
      await p.goto(LIVE, { waitUntil: 'load', timeout: 90000 });
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); } scrollTo(0, 0); });
      await p.locator(B.milo.cards).first().waitFor({ timeout: 60000 });
      await p.evaluate(SPAN, [B.milo.heading, B.milo.cards]);
      await p.mouse.move(1, 1);
      await p.waitForTimeout(1500);
      const where = await p.evaluate((cardSel) => {
        const secs = [...document.querySelectorAll('[data-acom-span]')];
        const top = secs[0].getBoundingClientRect().top + scrollY;
        const bottom = secs.at(-1).getBoundingClientRect().bottom + scrollY;
        const els = secs.flatMap((s) => [s, ...s.querySelectorAll('*')]);
        const animations = els.flatMap((e) => e.getAnimations().map((a) => ({ on: (typeof e.className === 'string' ? e.className : '').split(' ').slice(0, 2).join('.') || e.tagName, name: a.animationName ?? a.constructor.name, timeline: a.timeline?.constructor?.name, range: [a.rangeStart?.rangeName ?? String(a.rangeStart ?? ''), a.rangeEnd?.rangeName ?? String(a.rangeEnd ?? '')] })));
        const uniq = [...new Map(animations.map((a) => [`${a.on}|${a.name}`, a])).values()];
        const sectionClasses = secs.map((s) => s.className);
        return { top, height: bottom - top, cards: secs.flatMap((s) => [...s.querySelectorAll(cardSel)]).map((c) => c.querySelector('h1,h2,h3,h4,h5,h6')?.textContent.trim()), sectionClasses, animations: uniq };
      }, B.milo.cards);
      const start = Math.max(0, where.top - run.height), end = where.top + where.height;
      if (run.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: run.cpu });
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
      const steps = [];
      mkdirSync(join(SHOTS, key), { recursive: true });
      for (let i = 0; i <= STEPS; i++) {
        const y = Math.round(start + ((end - start) * i) / STEPS);
        await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(250);
        steps.push({ step: i, progress: +(i / STEPS).toFixed(3), scrollY: y, ...(await p.evaluate(MEASURE, [B.milo.cards, B.milo.parts])) });
        await p.screenshot({ path: join(SHOTS, key, `${String(i).padStart(2, '0')}.png`) });
      }
      result.runs[key] = { viewport: { width: run.width, height: run.height, cpu: run.cpu }, reducedMotion: motion === 'reduce', ...where, scrollPass: { ...frames, ...cost }, steps };
      console.log(`${key}: ${where.cards.length} cards, ${where.animations.length} animations, median frame ${frames.median} ms, p95 ${frames.p95}, ${frames.over33} slow, layout ${cost.LayoutDuration} ms, style ${cost.RecalcStyleDuration} ms`);
      await ctx.close();
    }
  }
} finally { await browser.close(); }
writeFileSync(OUT, `${JSON.stringify(result, null, 2)}\n`);
console.log(`\nWrote ${OUT.replace(PKG, '')} and pictures in test-assets/screenshots/${B.slug}-milo/`);

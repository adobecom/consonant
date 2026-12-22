#!/usr/bin/env node
// Products' scroll motion against Milo's, on the two test pages (harness/milo/products.html, ours
// under Milo's names; products-milo.html, Milo's), at desktop and phone. Both run Milo's page
// styles, so this proves ours keeps the hooks they need and moves the same:
//   - the hero (garage door): the section's rise and its picture's drift, compared at the same
//     point of the section's own view (both sections are 1040 / 640 tall); the copy's drift and
//     the heading, line and button's fade-and-rise, compared at the same point of the .foreground's
//     view (ours starts 32 lower: d-pc-hero-top, so the same scroll is a different point);
//   - the grid (parallax-stagger-ltr): each card's rise at the same point of the section's entry
//     (view timeline, inset 40% 10%: the entry lasts the grid's height or the 50% window, whichever
//     is less; both grids are taller than the window, so the same scroll is the same point).
// Each value within 1px (or 1% of a steep start) and 0.02 opacity of Milo's. Also: the stagger
// really happens, only transform, translate and opacity move, and under reduced motion nothing
// moves at all and the copy is fully shown. Hover is checked by check-a11y (the picture's fade).
//   node scripts/check-products-motion.mjs
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';

const PORT = 6486;
const server = await start(PORT);
const browser = await chromium.launch();
const problems = [];
let checks = 0;
const expect = (ok, what) => { checks++; if (!ok) problems.push(what); };

const HERO = '.section.parallax-garage-door-reveal';
const GRID = '.section.parallax-stagger-ltr';
// What may animate. marginBottom: Milo's garage-door section rise moves the section's bottom margin
// with its transform (styles.css), on Milo's section on both pages, not on anything of ours.
const KEYS = ['transform', 'translate', 'opacity', 'marginBottom', 'marginBlockEnd'];

/** A thing's motion now: its transform's and translate's y, and its opacity. */
const READ = (els) => els.map((e) => {
  const c = getComputedStyle(e);
  const m = new DOMMatrixReadOnly(c.transform === 'none' ? undefined : c.transform);
  const t = c.translate === 'none' ? 0 : parseFloat(c.translate.split(' ')[1] ?? 0);
  return { y: Math.round((m.m42 + t) * 10) / 10, opacity: Math.round(parseFloat(c.opacity) * 100) / 100, anims: e.getAnimations().flatMap((a) => Object.keys(a.effect.getKeyframes()[0] ?? {})).filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)) };
});

async function sample(file, viewport, { reduced = false } = {}) {
  const phone = viewport.width < 768;
  const ctx = await browser.newContext({ viewport, reducedMotion: reduced ? 'reduce' : 'no-preference', isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${PORT}/${file}`, { waitUntil: 'networkidle' });
  await page.waitForSelector(`${GRID} .explore-card`);
  // Place `sel`'s box at a point of its view: f 0 its top at the screen's foot, f 1 its foot at the top
  // (cover), or, for the grid, its entry with the 40% / 10% inset (f 0 top at 90%, 1 foot at 90%).
  const place = (sel, f, entry) => page.evaluate(({ sel, f, entry }) => {
    const r = document.querySelector(sel).getBoundingClientRect();
    // View timelines read the layout box: take away the hero section's rise (a transform), which
    // moves its own box and everything inside it on screen.
    const rise = (e) => { const t = getComputedStyle(e).transform; return t === 'none' ? 0 : new DOMMatrixReadOnly(t).m42; };
    const hero = document.querySelector('.section.parallax-garage-door-reveal');
    const top = r.top + scrollY - (hero.contains(document.querySelector(sel)) ? rise(hero) : 0);
    // The entry lasts the box's height, or the inset window's (50% of the screen) when the box is taller.
    const y = entry ? top - (innerHeight * 0.9 - f * Math.min(r.height, innerHeight * 0.5)) : top - (innerHeight - f * (innerHeight + r.height));
    const moved = Math.abs(y - scrollY);
    scrollTo(0, y);
    return moved;
  }, { sel, f, entry });
  // Scrolling moves the hero's animated bottom margin, which moves everything under it: place, let
  // the frame run, and place again until the box holds still.
  const at = async (sel, f, entry = false) => {
    for (let i = 0; i < 6; i++) { if (await place(sel, f, entry) < 0.5 && i) break; await page.waitForTimeout(60); }
  };
  const read = (sel) => page.evaluate(({ sel, fn }) => new Function('els', `return (${fn})(els)`)([...document.querySelectorAll(sel)]), { sel, fn: READ.toString() });
  const out = { section: [], copy: [], grid: [] };
  for (const f of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.64, 0.8]) {
    await at(HERO, f); await page.waitForTimeout(200);
    out.section.push([...(await read(HERO)), ...(await read(`${HERO} .section-background img`))]);
  }
  for (const f of [0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.7, 0.9]) {
    await at(`${HERO} .foreground`, f); await page.waitForTimeout(200);
    out.copy.push([...(await read(`${HERO} .foreground .content`)), ...(await read(`${HERO} .foreground .content > *`))]);
  }
  for (const f of [-0.2, 0, 0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.6, 2.2]) {
    await at(GRID, f, true); await page.waitForTimeout(200);
    out.grid.push(await read(`${GRID} > .explore-card`));
  }
  await ctx.close();
  return out;
}

const close = (a, b) => Math.abs(a.y - b.y) <= Math.max(1, Math.abs(b.y) * 0.01) && Math.abs(a.opacity - b.opacity) <= 0.02;
for (const [where, viewport] of Object.entries({ desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } })) {
  const ours = await sample('products.html', viewport);
  const milo = await sample('products-milo.html', viewport);
  for (const part of ['section', 'copy', 'grid']) {
    ours[part].forEach((step, s) => step.forEach((it, i) => {
      const m = milo[part][s][i];
      expect(m && close(it, m), `${where} ${part} step ${s + 1}, piece ${i + 1}: ours y ${it.y} opacity ${it.opacity}, Milo's ${m?.y} / ${m?.opacity}`);
      expect(it.anims.every((k) => KEYS.includes(k)), `${where} ${part}: piece ${i + 1} animates ${it.anims.join(', ')}`);
    }));
  }
  // The motion really happens: the section rises, the copy fades in, the cards stagger (768 up).
  expect(ours.section[0][0].y < 0, `${where}: the hero section doesn't rise (${ours.section[0][0].y})`);
  expect(ours.copy[0].slice(1).every((it) => it.opacity < 1), `${where}: the copy is shown before its reveal`);
  const first = ours.grid[0].slice(0, 3).map((it) => it.y);
  if (where === 'desktop') expect(first[0] > 0 && first[1] > first[0] && first[2] > first[1], `${where}: no stagger at the start (${first.join(', ')})`);
  expect(ours.grid.at(-1).every((it) => Math.abs(it.y) < 0.5), `${where}: cards not settled after the entry (${ours.grid.at(-1).map((it) => it.y).join(", ")}; Milo ${milo.grid.at(-1).map((it) => it.y).join(", ")})`);
  const reduced = await sample('products.html', viewport, { reduced: true });
  const all = [...reduced.section, ...reduced.copy, ...reduced.grid].flat();
  expect(all.every((it) => it.y === 0 && !it.anims.length && it.opacity === 1), `${where}, reduced motion: something moves or hides (${JSON.stringify(all.filter((it) => it.y || it.anims.length || it.opacity !== 1).slice(0, 2))})`);
  console.log(`${where}: hero rises ${ours.section[0][0].y} px at the start (Milo ${milo.section[0][0].y}); cards start ${first.join(' / ')} px (Milo ${milo.grid[0].slice(0, 3).map((it) => it.y).join(' / ')})`);
}
await browser.close();
server.close();
for (const p of problems.slice(0, 12)) console.log(`  - ${p}`);
console.log(problems.length ? `\n${problems.length} of ${checks} motion checks fail.` : `\nProducts motion: ${checks} of ${checks} hold. The garage door and the stagger move ours as Milo's; nothing moves under reduced motion.`);
process.exitCode = problems.length ? 1 : 0;

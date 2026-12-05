#!/usr/bin/env node
// Scroll cost of the category router: ours against Milo's own elastic-carousel, same content, same
// Milo page (harness/milo/category-router.html and category-router-milo.html; video links are
// same-site, or Milo leaves them as links and its cards render shorter). Each run scrolls
// the block fully through the screen in 12px steps, one frame each, and reads Chrome's own
// counters (style, layout, all main-thread work) and the frame times. Medians of --runs (default 5).
// Phone runs at 4x slower CPU. Lab numbers on this machine, not field data.
//   node scripts/measure-category-router.mjs [--runs=5] [--no-video]
// --no-video: video files refused in both arms, to separate playing video from the block's own work.
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';

const runs = Number(process.argv.find((a) => a.startsWith('--runs='))?.slice(7) ?? 5);
const NO_VIDEO = process.argv.includes('--no-video');
const PAGES = { ours: ['category-router.html', '.acom-cr-card'], milo: ['category-router-milo.html', '.elastic-carousel-item'] };
const VIEWPORTS = { desktop: { width: 1440, height: 900, cpu: 1 }, phone: { width: 390, height: 844, cpu: 4 } };
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const PORT = 6068;
const server = await start(PORT);
const browser = await chromium.launch();

async function once(file, sel, vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.width < 768, hasTouch: vp.width < 768 });
  const p = await ctx.newPage();
  if (NO_VIDEO) await p.route(/\.mp4(\?|$)/, (r) => r.abort());
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Performance.enable');
  await p.goto(`http://localhost:${PORT}/${file}`);
  await p.locator(sel).first().waitFor({ timeout: 30000 });
  await p.evaluate(() => { document.querySelector('main').style.paddingBlock = '150vh'; });
  // No pointer over the page: a card passing under a parked pointer opens, and that is hover's
  // cost, not scrolling's (found 2026-12-05: it was half our desktop number).
  await p.waitForTimeout(800);
  if (vp.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: vp.cpu });
  const read = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const before = await read();
  const frames = await p.evaluate(async (s) => {
    const b = document.querySelector(s).closest('main > div > div');
    const top = b.getBoundingClientRect().top + scrollY;
    const from = Math.max(0, top - innerHeight), to = top + b.offsetHeight;
    const times = [];
    scrollTo(0, from);
    await new Promise(requestAnimationFrame);
    let last = performance.now();
    for (let y = from; y <= to; y += 12) { scrollTo(0, y); await new Promise(requestAnimationFrame); const now = performance.now(); times.push(now - last); last = now; }
    return times;
  }, sel);
  const after = await read();
  await ctx.close();
  const d = (k) => ((after[k] ?? 0) - (before[k] ?? 0)) * 1000;
  return { styleMs: d('RecalcStyleDuration'), layoutMs: d('LayoutDuration'), taskMs: d('TaskDuration'), frames: frames.length, slow: frames.filter((t) => t > 33.4).length, p95: [...frames].sort((a, b) => a - b)[Math.floor(frames.length * 0.95)] };
}

// Hover, desktop: the pointer opens each card in turn, left to right, and leaves; work counted
// until every opening has finished (the width eases over the motion token's duration).
async function hover(file, sel) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Performance.enable');
  await p.goto(`http://localhost:${PORT}/${file}`);
  await p.locator(sel).first().waitFor({ timeout: 30000 });
  await p.locator(sel).first().scrollIntoViewIfNeeded();
  await p.evaluate(() => scrollBy(0, 200));
  await p.waitForTimeout(1500);
  const read = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const before = await read();
  for (let i = 0; i < 5; i++) {
    const b = await p.locator(sel).nth(i).boundingBox();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 4 });
    await p.waitForTimeout(700);
  }
  await p.mouse.move(1, 1);
  await p.waitForTimeout(700);
  const after = await read();
  await ctx.close();
  const d = (k) => ((after[k] ?? 0) - (before[k] ?? 0)) * 1000;
  return { styleMs: d('RecalcStyleDuration'), layoutMs: d('LayoutDuration'), taskMs: d('TaskDuration') };
}

const out = {};
for (const [vpName, vp] of Object.entries(VIEWPORTS)) {
  for (const [name, [file, sel]] of Object.entries(PAGES)) {
    const all = [];
    for (let i = 0; i < runs; i++) all.push(await once(file, sel, vp));
    out[`${vpName} ${name}`] = Object.fromEntries(Object.keys(all[0]).map((k) => [k, +median(all.map((r) => r[k])).toFixed(1)]));
  }
}
const hovers = {};
for (const [name, [file, sel]] of Object.entries(PAGES)) {
  const all = [];
  for (let i = 0; i < runs; i++) all.push(await hover(file, sel));
  hovers[name] = Object.fromEntries(Object.keys(all[0]).map((k) => [k, +median(all.map((r) => r[k])).toFixed(1)]));
}
await browser.close();
server.close();
console.log(`Scroll cost, median of ${runs} (ms; slow = frames over 33 ms)`);
console.log('run'.padEnd(16), ['style', 'layout', 'all work', 'frames', 'slow', 'p95 frame'].map((h) => h.padStart(10)).join(''));
for (const [k, v] of Object.entries(out)) console.log(k.padEnd(16), [v.styleMs, v.layoutMs, v.taskMs, v.frames, v.slow, v.p95].map((x) => String(x).padStart(10)).join(''));
console.log(`\nHover, desktop: each card opened in turn, then left (ms, median of ${runs})`);
console.log('run'.padEnd(16), ['style', 'layout', 'all work'].map((h) => h.padStart(10)).join(''));
for (const [k, v] of Object.entries(hovers)) console.log(`hover ${k}`.padEnd(16), [v.styleMs, v.layoutMs, v.taskMs].map((x) => String(x).padStart(10)).join(''));

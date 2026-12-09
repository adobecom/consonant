#!/usr/bin/env node
// Scroll and hover cost of one block: ours against Milo's own, same content, same Milo page
// (harness/milo/<slug>.html and <slug>-milo.html). Each run scrolls the block fully through the
// screen in 12px steps, one frame each, and reads Chrome's own counters (style, layout, all
// main-thread work) and the frame times. Hover: the pointer rests on each card in turn, then leaves.
// Medians of --runs (default 5). Phone runs at 4x slower CPU. Lab numbers on this machine, not field data.
//   node scripts/measure-block.mjs --slug=category-router|whats-new|social-proof|news|products [--runs=5] [--no-video]
// --no-video: video files refused in both arms, to separate playing video from the block's own work.
// Was measure-category-router.mjs until What's New, the third block (2026-12-07).
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const runs = Number(arg('runs') ?? 5);
const NO_VIDEO = process.argv.includes('--no-video');
// --css=<file>: a sheet added to our arm only, to test one cause at a time (e.g. the glass off).
const EXTRA_CSS = arg('css');
// --script=<file>: a script run in our arm only, after the block is built (same purpose).
const EXTRA_JS = arg('script');
// --arm=milo: add --css / --script to Milo's arm instead of ours.
const EXTRA_ARM = arg('arm') ?? 'ours';
// Per block: the page, the cards (hovered in turn), and what spans the block (scrolled through).
// What's New is four blocks in three sections on both pages (ours a drop-in for base-card), so its
// span runs from rich-content to the last card.
const BLOCKS = {
  'category-router': {
    ours: { file: 'category-router.html', card: '.acom-cr-card', span: '.acom-category-router' },
    milo: { file: 'category-router-milo.html', card: '.elastic-carousel-item', span: '.elastic-carousel' },
  },
  'whats-new': {
    ours: { file: 'whats-new.html', card: '.acom-wn-card', span: '.rich-content, .base-card' },
    milo: { file: 'whats-new-milo.html', card: '.base-card', span: '.rich-content, .base-card' },
  },
  // Social Proof, a drop-in for carousel-c2: hover is the two arrows (the slides don't react).
  'social-proof': {
    ours: { file: 'social-proof.html', card: '.acom-sp-arrow', span: '.carousel-c2' },
    milo: { file: 'social-proof-milo.html', card: '.carousel-c2 button.prev, .carousel-c2 button.next', span: '.carousel-c2' },
  },
  // News: hover rests on each story's link (nothing changes on hover, in either).
  news: {
    ours: { file: 'news.html', card: '.acom-news-link', span: '.news' },
    milo: { file: 'news-milo.html', card: '.news-item-link a', span: '.news' },
  },
  // Products: the dark hero and the nine cards (garage door and stagger are Milo's page styles,
  // on both). Hover rests on each card: its picture fades in, in both.
  products: {
    ours: { file: 'products.html', card: '.acom-product-card', span: '.parallax-garage-door-reveal, .parallax-stagger-ltr' },
    milo: { file: 'products-milo.html', card: '.explore-card', span: '.parallax-garage-door-reveal, .parallax-stagger-ltr' },
  },
};
const slug = arg('slug');
if (!BLOCKS[slug]) { console.error(`--slug=${Object.keys(BLOCKS).join('|')}`); process.exit(1); }
const PAGES = BLOCKS[slug];
// --span=<selector>: scroll only through this part, in both arms (to find which part costs).
if (arg('span')) for (const a of Object.values(PAGES)) a.span = decodeURIComponent(arg('span'));
const VIEWPORTS = { desktop: { width: 1440, height: 900, cpu: 1 }, phone: { width: 390, height: 844, cpu: 4 } };
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const PORT = 6068;
const server = await start(PORT);
// --headed: real Chrome with its GPU (headless Chromium draws blur and other filters in software).
const browser = await chromium.launch(process.argv.includes('--headed') ? { channel: 'chrome', headless: false } : {});

async function once({ file, card: sel, span }, vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.width < 768, hasTouch: vp.width < 768 });
  const p = await ctx.newPage();
  if (NO_VIDEO) await p.route(/\.mp4(\?|$)/, (r) => r.abort());
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Performance.enable');
  await p.goto(`http://localhost:${PORT}/${file}`);
  // Built, not necessarily visible: a carousel's arrows are hidden on phones.
  await p.locator(sel).first().waitFor({ state: 'attached', timeout: 30000 });
  if (EXTRA_CSS && file === PAGES[EXTRA_ARM].file) await p.addStyleTag({ path: EXTRA_CSS });
  if (EXTRA_JS && file === PAGES[EXTRA_ARM].file) await p.addScriptTag({ path: EXTRA_JS });
  await p.waitForTimeout(500);
  await p.evaluate(() => { document.querySelector('main').style.paddingBlock = '150vh'; });
  // No pointer over the page: a card passing under a parked pointer opens, and that is hover's
  // cost, not scrolling's (found 2026-12-05: it was half our desktop number).
  await p.waitForTimeout(800);
  if (vp.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: vp.cpu });
  const read = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const before = await read();
  const frames = await p.evaluate(async (s) => {
    const boxes = [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect());
    const top = Math.min(...boxes.map((b) => b.top)) + scrollY;
    const bottom = Math.max(...boxes.map((b) => b.bottom)) + scrollY;
    const from = Math.max(0, top - innerHeight), to = bottom;
    const times = [];
    scrollTo(0, from);
    await new Promise(requestAnimationFrame);
    let last = performance.now();
    for (let y = from; y <= to; y += 12) { scrollTo(0, y); await new Promise(requestAnimationFrame); const now = performance.now(); times.push(now - last); last = now; }
    return times;
  }, span);
  const after = await read();
  await ctx.close();
  const d = (k) => ((after[k] ?? 0) - (before[k] ?? 0)) * 1000;
  return { styleMs: d('RecalcStyleDuration'), layoutMs: d('LayoutDuration'), taskMs: d('TaskDuration'), frames: frames.length, slow: frames.filter((t) => t > 33.4).length, p95: [...frames].sort((a, b) => a - b)[Math.floor(frames.length * 0.95)] };
}

// Hover, desktop: the pointer opens each card in turn, left to right, and leaves; work counted
// until every opening has finished (the width eases over the motion token's duration).
async function hover({ file, card: sel }) {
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
  const n = await p.locator(sel).count();
  for (let i = 0; i < n; i++) {
    await p.locator(sel).nth(i).scrollIntoViewIfNeeded();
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
  for (const [name, page] of Object.entries(PAGES)) {
    const all = [];
    for (let i = 0; i < runs; i++) all.push(await once(page, vp));
    out[`${vpName} ${name}`] = Object.fromEntries(Object.keys(all[0]).map((k) => [k, +median(all.map((r) => r[k])).toFixed(1)]));
  }
}
const hovers = {};
for (const [name, page] of Object.entries(PAGES)) {
  const all = [];
  for (let i = 0; i < runs; i++) all.push(await hover(page));
  hovers[name] = Object.fromEntries(Object.keys(all[0]).map((k) => [k, +median(all.map((r) => r[k])).toFixed(1)]));
}
await browser.close();
server.close();
console.log(`${slug}${NO_VIDEO ? ', video refused' : ''}. Scroll cost, median of ${runs} (ms; slow = frames over 33 ms)`);
console.log('run'.padEnd(16), ['style', 'layout', 'all work', 'frames', 'slow', 'p95 frame'].map((h) => h.padStart(10)).join(''));
for (const [k, v] of Object.entries(out)) console.log(k.padEnd(16), [v.styleMs, v.layoutMs, v.taskMs, v.frames, v.slow, v.p95].map((x) => String(x).padStart(10)).join(''));
console.log(`\nHover, desktop: the pointer on each card in turn, then off (ms, median of ${runs})`);
console.log('run'.padEnd(16), ['style', 'layout', 'all work'].map((h) => h.padStart(10)).join(''));
for (const [k, v] of Object.entries(hovers)) console.log(`hover ${k}`.padEnd(16), [v.styleMs, v.layoutMs, v.taskMs].map((x) => String(x).padStart(10)).join(''));

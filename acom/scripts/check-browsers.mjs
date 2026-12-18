#!/usr/bin/env node
// Every block in Safari's and Firefox's engines (WebKit, Firefox), against Chrome's, on our own test
// pages (harness/milo/<block>.html, Milo's loader), desktop 1440 and phone 390. Every other check
// runs in Chrome only; this is the look pass (backlog C2-27):
//   - did the block draw, and did the page throw;
//   - what the engine supports of what we and Milo's page styles lean on (scroll-driven
//     animations, :has(), light-dark(), backdrop-filter, overflow: clip);
//   - at rest (reduced motion), every piece's box against Chrome's, within 2px;
//   - with motion on, scrolled into view and settled: is anything of ours still hidden or shifted
//     (an engine without scroll-driven animations must still show the block);
//   - does the page scroll sideways.
// A picture per engine, block and width goes to test-assets/screenshots/browsers/. An engine that
// isn't installed is skipped and named (npx playwright install webkit firefox). WebKit here is
// Playwright's build of Safari's engine, not Safari on an iPhone: a real-device look comes after.
//   node scripts/check-browsers.mjs [--only=<block>] [--engines=chromium,webkit,firefox]
import { chromium, firefox, webkit } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const BLOCKS = {
  'router-marquee': { file: 'ours.html', root: '.acom-router-marquee' },
  'category-router': { file: 'category-router.html', root: '.acom-cr-card' },
  'whats-new': { file: 'whats-new.html', root: '.acom-wn-media' },
  'social-proof': { file: 'social-proof.html', root: '.acom-sp-slide' },
  news: { file: 'news.html', root: '.acom-news-item' },
  products: { file: 'products.html', root: '.acom-product-card' },
};
const ONLY = arg('only');
const ENGINES = { chromium, webkit, firefox };
const WANT = (arg('engines') ?? 'chromium,webkit,firefox').split(',');
const WIDTHS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
const PORT = 6487;
const OUT = `${PKG}test-assets/screenshots/browsers`;
mkdirSync(OUT, { recursive: true });

const SUPPORT = () => ({
  'scroll-driven animations': CSS.supports('animation-timeline: view()'),
  ':has()': CSS.supports('selector(:has(a))'),
  'light-dark()': CSS.supports('color: light-dark(#000, #fff)'),
  'backdrop-filter': CSS.supports('backdrop-filter: blur(1px)') || CSS.supports('-webkit-backdrop-filter: blur(1px)'),
  'overflow: clip': CSS.supports('overflow: clip'),
  'color-mix()': CSS.supports('color: color-mix(in srgb, #000 50%, #fff)'),
});
// Every element of ours, keyed by its first acom- class and its order, from the page's top.
const BOXES = () => {
  const seen = {};
  return Object.fromEntries([...document.querySelectorAll('[class*="acom-"]')].map((e) => {
    const cls = [...e.classList].find((c) => c.startsWith('acom-'));
    seen[cls] = (seen[cls] ?? 0) + 1;
    const r = e.getBoundingClientRect();
    return [`${cls}#${seen[cls]}`, [r.x, r.y + scrollY, r.width, r.height].map(Math.round)];
  }));
};
// With motion on, after the block has been scrolled through and rests in view: pieces of ours that
// are still see-through or moved by a transform that Chrome has finished.
const SETTLED = () => {
  const seen = {};
  const out = {};
  for (const e of document.querySelectorAll('[class*="acom-"]')) {
    const cls = [...e.classList].find((c) => c.startsWith('acom-'));
    seen[cls] = (seen[cls] ?? 0) + 1;
    let opacity = 1;
    for (let n = e; n && n !== document.documentElement; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity);
    const t = getComputedStyle(e).transform;
    const m = t === 'none' ? null : new DOMMatrixReadOnly(t);
    out[`${cls}#${seen[cls]}`] = { opacity: Math.round(opacity * 100) / 100, shift: m ? Math.round(Math.hypot(m.m41, m.m42)) : 0 };
  }
  return out;
};

async function look(engine, name, block, where) {
  const viewport = WIDTHS[where];
  const result = { errors: [] };
  // At rest.
  let ctx = await engine.newContext({ viewport, reducedMotion: 'reduce' });
  let page = await ctx.newPage();
  page.on('pageerror', (e) => result.errors.push(e.message.split('\n')[0]));
  await page.goto(`http://localhost:${PORT}/${block.file}`, { waitUntil: 'load' });
  result.drew = await page.locator(block.root).first().waitFor({ state: 'attached', timeout: 20000 }).then(() => true, () => false);
  await page.waitForTimeout(1500);
  result.support = await page.evaluate(SUPPORT);
  // Scroll through once so lazy parts load, then measure from the top.
  await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); });
  await page.waitForTimeout(600);
  result.boxes = await page.evaluate(BOXES);
  result.sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await page.locator(block.root).first().scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${name}-${where}-${engine.browserType().name()}.png` }).catch(() => {});
  await ctx.close();
  // With motion.
  ctx = await engine.newContext({ viewport, reducedMotion: 'no-preference' });
  page = await ctx.newPage();
  await page.goto(`http://localhost:${PORT}/${block.file}`, { waitUntil: 'load' });
  await page.locator(block.root).first().waitFor({ state: 'attached', timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1000);
  // Each piece is read when it sits in the middle of the screen, after the page has scrolled to it.
  result.settled = {};
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += viewport.height / 3) {
    await page.evaluate((to) => scrollTo(0, to), y);
    await page.waitForTimeout(350);
    const now = await page.evaluate(SETTLED);
    const boxes = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[class*="acom-"]')].map((e, i) => { const r = e.getBoundingClientRect(); return [i, (r.top + r.bottom) / 2]; })));
    Object.keys(now).forEach((k, i) => { const mid = boxes[i]; if (mid > viewport.height * 0.3 && mid < viewport.height * 0.7) result.settled[k] = now[k]; });
  }
  await page.screenshot({ path: `${OUT}/${name}-${where}-${engine.browserType().name()}-motion.png` }).catch(() => {});
  await ctx.close();
  return result;
}

const server = await start(PORT);
const report = { read: new Date().toISOString().slice(0, 10), skipped: [], engines: {}, blocks: {} };
const running = {};
for (const n of WANT) {
  try { running[n] = await ENGINES[n].launch(); report.engines[n] = running[n].version(); } catch (e) { report.skipped.push(n); console.log(`SKIP ${n}: not installed (npx playwright install ${n})`); }
}
let problems = 0;
for (const [name, block] of Object.entries(BLOCKS)) {
  if (ONLY && ONLY !== name) continue;
  report.blocks[name] = {};
  for (const where of Object.keys(WIDTHS)) {
    const got = {};
    for (const [n, engine] of Object.entries(running)) {
      try { got[n] = await look(engine, name, block, where); } catch (e) { got[n] = { drew: false, errors: [e.message.split('\n')[0]], boxes: {}, settled: {}, support: {} }; }
    }
    const ref = got.chromium;
    const lines = {};
    for (const [n, r] of Object.entries(got)) {
      const off = []; const hidden = [];
      if (ref && n !== 'chromium') {
        for (const [k, b] of Object.entries(ref.boxes)) {
          const o = r.boxes[k];
          if (!o) { off.push(`${k} missing`); continue; }
          const d = b.map((v, i) => o[i] - v);
          if (d.some((v) => Math.abs(v) > 2)) off.push(`${k} ${['x', 'y', 'w', 'h'].map((a, i) => (Math.abs(d[i]) > 2 ? `${a}${d[i] > 0 ? '+' : ''}${d[i]}` : '')).filter(Boolean).join(' ')}`);
        }
        for (const [k, s] of Object.entries(r.settled)) {
          const c = ref.settled[k];
          if (c && (s.opacity < c.opacity - 0.1 || s.shift > c.shift + 4)) hidden.push(`${k} opacity ${s.opacity} (Chrome ${c.opacity}) shift ${s.shift} (Chrome ${c.shift})`);
        }
      }
      const missing = Object.entries(r.support ?? {}).filter(([, v]) => !v).map(([k]) => k);
      lines[n] = { drew: r.drew, errors: r.errors, sideways: r.sideways, pieces: Object.keys(r.boxes).length, off, hidden, missing };
      if (n !== 'chromium') problems += (r.drew ? 0 : 1) + off.length + hidden.length + (r.sideways > 1 ? 1 : 0);
      console.log(`${name.padEnd(16)} ${where.padEnd(8)} ${n.padEnd(9)} ${r.drew ? 'drew' : 'DID NOT DRAW'}; ${Object.keys(r.boxes).length} pieces; off ${off.length}; hidden or shifted in motion ${hidden.length}; sideways ${r.sideways ?? '—'}; errors ${r.errors.length}${missing.length ? `; no ${missing.join(', ')}` : ''}`);
      for (const l of [...off.slice(0, 6), ...hidden.slice(0, 6)]) console.log(`    ${l}`);
    }
    report.blocks[name][where] = lines;
  }
}
for (const b of Object.values(running)) await b.close();
server.close();
mkdirSync(`${PKG}generated/reports`, { recursive: true });
writeFileSync(`${PKG}generated/reports/browsers.report.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(`\n${problems} differences from Chrome${report.skipped.length ? `; not run: ${report.skipped.join(', ')}` : ''}. Pictures in test-assets/screenshots/browsers/.`);
process.exitCode = problems || report.skipped.length ? 1 : 0;

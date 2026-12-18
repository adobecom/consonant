#!/usr/bin/env node
// A side-by-side recording of a block's scroll motion, ours beside Milo's, for the board's motion
// section: both test pages (harness/milo/<file>.html and <file>-milo.html, Milo's loader) scrolled
// through the block at the same pace, desktop 1440 and phone 390, then joined with ffmpeg.
// The numbers come from check-<slug>-motion.mjs; this is the picture of them.
//   node scripts/record-motion-pair.mjs --slug=products --from=<selector> --to=<selector> --out=<dir>
// --from / --to: the first and last element of the block on both pages (a selector list may name
// ours and Milo's). --clicks=<sel>,<sel>,... records motion that starts on a click instead (tabs):
// the page parks with --from near the top and each selector is clicked in turn, 1.5 s apart.
// Needs ffmpeg. Writes <out>/<slug>-motion-desktop.mp4 and -phone.mp4.
import { chromium } from 'playwright';
import { mkdirSync, rmSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { start } from './serve-milo.mjs';

const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const slug = arg('slug'), from = arg('from'), to = arg('to') ?? from, out = arg('out');
if (!slug || !from || !out) { console.log('usage: --slug= --from= [--to=] --out='); process.exit(1); }
const clicks = arg('clicks')?.split(',');
const PORT = 6489, SECONDS = Number(arg('seconds') ?? (clicks ? clicks.length * 1.5 + 0.5 : 9));
const srv = await start(PORT);
const browser = await chromium.launch();
mkdirSync(out, { recursive: true });

async function record(file, viewport, dir, name) {
  rmSync(dir, { recursive: true, force: true });
  const phone = viewport.width < 768;
  const ctx = await browser.newContext({ viewport, isMobile: phone, hasTouch: phone, recordVideo: { dir, size: viewport } });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${PORT}/${file}`, { waitUntil: 'networkidle' });
  await page.waitForSelector(from);
  await page.evaluate(() => document.fonts.ready);
  // Load the lazy parts, then start a screen above the block.
  await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); } });
  const span = await page.evaluate(({ from, to }) => { const a = document.querySelector(from).getBoundingClientRect().top + scrollY, z = [...document.querySelectorAll(to)].at(-1).getBoundingClientRect().bottom + scrollY; return { start: Math.max(0, a - innerHeight), end: Math.min(document.documentElement.scrollHeight - innerHeight, z - innerHeight * 0.6) }; }, { from, to });
  // The label is drawn in the page (this ffmpeg has no text filter); pointer-events none, so nothing changes under it.
  await page.evaluate((name) => { const l = Object.assign(document.createElement('div'), { textContent: name }); l.style.cssText = 'position:fixed;left:12px;top:12px;z-index:2147483647;padding:6px 12px;border-radius:8px;background:rgba(0,0,0,.75);color:#fff;font:600 16px/1.2 system-ui;pointer-events:none'; document.documentElement.append(l); }, name);
  let t0;
  if (clicks) {
    // Park the block near the top, then click through: the same clicks, the same pace, on both pages.
    await page.evaluate((from) => scrollTo(0, document.querySelector(from).getBoundingClientRect().top + scrollY - innerHeight * 0.15), from);
    await page.waitForTimeout(700);
    t0 = Date.now();
    await page.waitForTimeout(500);
    for (const sel of clicks) { await page.click(sel); await page.waitForTimeout(1500); }
  } else {
    await page.evaluate((y) => scrollTo(0, y), span.start);
    await page.waitForTimeout(700);
    t0 = Date.now();
    // The same pace on both pages: position by the clock, each frame.
    await page.evaluate(({ span, ms }) => new Promise((done) => { const t = performance.now(); const step = (now) => { const f = Math.min(1, (now - t) / ms); scrollTo(0, span.start + (span.end - span.start) * f); f < 1 ? requestAnimationFrame(step) : done(); }; requestAnimationFrame(step); }), { span, ms: SECONDS * 1000 });
  }
  await page.waitForTimeout(900);
  const lead = (t0 - (await page.evaluate(() => performance.timeOrigin))) / 1000;
  await ctx.close();
  return { video: join(dir, readdirSync(dir).find((f) => f.endsWith('.webm'))), lead };
}

for (const [where, viewport] of Object.entries({ desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } })) {
  const ours = await record(`${slug}.html`, viewport, join(out, `_ours-${where}`), 'Ours');
  const milo = await record(`${slug}-milo.html`, viewport, join(out, `_milo-${where}`), "Milo's");
  const dst = join(out, `${slug}-motion-${where}.mp4`);
  // Trim each to the scroll (it starts `lead` seconds into the page's life, about where the recording does).
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(Math.max(0, ours.lead - 0.3)), '-t', String(SECONDS + 1.4), '-i', ours.video, '-ss', String(Math.max(0, milo.lead - 0.3)), '-t', String(SECONDS + 1.4), '-i', milo.video,
    '-filter_complex', '[0:v][1:v]hstack=inputs=2,pad=ceil(iw/2)*2:ceil(ih/2)*2,format=yuv420p[v]', '-map', '[v]', '-r', '30', '-c:v', 'libx264', '-crf', '20', '-movflags', '+faststart', dst]);
  console.log(`${dst}  (ours lead ${ours.lead.toFixed(2)}s, Milo's ${milo.lead.toFixed(2)}s)`);
}
await browser.close(); srv.close?.();

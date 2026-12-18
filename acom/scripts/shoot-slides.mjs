#!/usr/bin/env node
// Screenshot every slide of the router marquee at the exact size of the Figma hero frames, so a
// picture can be laid over the design to see where the build drifts.
//
// Output: test-assets/screenshots/router-marquee/<width>x<height>/<n>-<card label>.png, one pixel
// per Figma pixel, plus index.json. The folder is gitignored.
// Motion is switched off (prefers-reduced-motion) so each picture is the settled slide, and
// videos show their poster. Needs Storybook running on 6006.
//   node scripts/shoot-slides.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = (process.argv.find((a) => a.startsWith('--url=')) ?? '--url=http://localhost:6006').slice(6);
// --story=<id> --out=<folder> shoot another story (the proposal) into its own folder.
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).slice(k.length + 3);
const STORY = arg('story', 'adobe-com-blocks-router-marquee--default');
const OUT = fileURLToPath(new URL(`../test-assets/screenshots/${arg('out', 'router-marquee')}/`, import.meta.url));
// The hero frames in "Home — Original Design Specs" (9672:83669), and their sizes.
const FRAMES = [
  { width: 1920, height: 960, figma: '8278:188667' },
  { width: 1440, height: 810, figma: '8278:189188' },
  { width: 1024, height: 770, figma: '8278:189705' },
  { width: 375, height: 690, figma: '8278:190284' },
];
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

rmSync(OUT, { recursive: true, force: true });
const browser = await chromium.launch();
const index = { story: STORY, shot: new Date().toISOString(), note: 'One pixel per Figma pixel. Motion off; the pause control is forced to its playing look and videos to their first frame, the same as the Milo set. The Figma frames also hold the global nav, which this block does not draw.', frames: [] };
for (const frame of FRAMES) {
  const dir = join(OUT, `${frame.width}x${frame.height}`);
  mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: frame.width, height: frame.height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/iframe.html?id=${STORY}&viewMode=story`, { waitUntil: 'load' });
  const cards = page.locator('.acom-rm-viewport >> visible=true').locator('.acom-rm-card');
  await cards.first().waitFor({ timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  const count = await cards.count();
  const files = [];
  for (let i = 0; i < count; i += 1) {
    // A tile is a link: clicking follows it. Focusing it shows its slide, which is how a keyboard
    // reaches it; then the focus is dropped so no focus ring is in the picture.
    await cards.nth(i).evaluate((card) => { card.focus(); card.blur(); });
    await page.locator('.acom-rm-viewport >> visible=true').locator('.acom-rm-slide.is-active').waitFor();
    // Posters and stills for the slide just shown.
    await page.evaluate(async () => { await Promise.all([...document.querySelectorAll('.acom-rm-slide.is-active img')].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; setTimeout(r, 4000); })))); });
    await page.waitForTimeout(600);
    await page.mouse.move(0, 0);
    // Same state in every picture, ours and Milo's: the control shows "pause" (as the design
    // draws it) and a video sits on its first frame.
    await page.evaluate(async () => {
      for (const b of document.querySelectorAll('.acom-rm-pause-play')) b.classList.remove('is-paused');
      const v = [...document.querySelectorAll('.acom-rm-slide.is-active video')].find((x) => x.offsetParent);
      if (!v) return;
      v.pause();
      if (v.readyState < 2) await new Promise((r) => { v.addEventListener('loadeddata', r, { once: true }); setTimeout(r, 6000); });
      if (v.currentTime !== 0) { await new Promise((r) => { v.addEventListener('seeked', r, { once: true }); v.currentTime = 0; setTimeout(r, 3000); }); }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    });
    const label = (await cards.nth(i).locator('.acom-rm-card-label').textContent()).trim();
    const file = `${i + 1}-${slug(label)}.png`;
    await page.screenshot({ path: join(dir, file), clip: { x: 0, y: 0, width: frame.width, height: frame.height } });
    files.push({ slide: i + 1, label, file: `${frame.width}x${frame.height}/${file}` });
  }
  index.frames.push({ ...frame, files });
  console.log(`${frame.width}x${frame.height}: ${count} slides`);
  await ctx.close();
}
await browser.close();
writeFileSync(join(OUT, 'index.json'), `${JSON.stringify(index, null, 2)}\n`);
console.log(`\nIn acom/test-assets/screenshots/router-marquee/`);

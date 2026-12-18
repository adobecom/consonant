#!/usr/bin/env node
// Screenshot every slide of Milo's own router marquee on live adobe.com, at the exact size of the
// Figma hero frames, to lay beside (and over) the pictures from shoot-slides.mjs.
//
// Output: test-assets/screenshots/router-marquee-milo/<width>x<height>/<n>-<card label>.png and
// index.json. Gitignored. adobe.com refuses headless browsers, so real Chrome opens for a minute.
// Each picture is normalized the same way as ours: the pause control shows "pause", the video
// sits on its first frame, the pointer is off the block. The page is scrolled so the block's top
// is the picture's top; the sticky global nav then sits over it, as in the Figma frames.
//   node scripts/shoot-milo.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PAGE = 'https://www.adobe.com/';
const OUT = fileURLToPath(new URL('../test-assets/screenshots/router-marquee-milo/', import.meta.url));
const FRAMES = [
  { width: 1920, height: 960, figma: '8278:188667' },
  { width: 1440, height: 810, figma: '8278:189188' },
  { width: 1024, height: 770, figma: '8278:189705' },
  { width: 375, height: 690, figma: '8278:190284' },
];
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** In the page: helpers over the set of slides and cards that is on screen at this width. */
const HELPERS = () => {
  const shown = (e) => { for (let n = e; n; n = n.parentElement) if (getComputedStyle(n).display === 'none') return false; return true; };
  const block = document.querySelector('.router-marquee');
  window.__rm = {
    block,
    cards: () => [...block.querySelectorAll('.rm-card')].filter(shown),
    active: () => window.__rm.cards().findIndex((c) => c.classList.contains('is-active') || c.getAttribute('aria-selected') === 'true'),
    slide: () => [...block.querySelectorAll('.rm-slide.is-active, .rm-slide[aria-hidden="false"]')].find(shown),
  };
  // Tiles are links to real pages. Keep Milo's own handlers, drop the navigation.
  block.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); }, true);
};

rmSync(OUT, { recursive: true, force: true });
const browser = await chromium.launch({ channel: 'chrome', headless: false });
const index = { page: PAGE, shot: new Date().toISOString(), note: 'Milo\'s router marquee on the live page, one pixel per Figma pixel. Pause control forced to its playing look, video on its first frame. Includes the sticky global nav.', frames: [] };
for (const frame of FRAMES) {
  const dir = join(OUT, `${frame.width}x${frame.height}`);
  mkdirSync(dir, { recursive: true });
  // Tablet and phone widths are touch devices: Milo moves the tile row on a tap, not on a pointer.
  const touch = frame.width <= 1024;
  const ctx = await browser.newContext({ viewport: { width: frame.width, height: frame.height }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('.router-marquee .rm-slide', { state: 'attached', timeout: 30000 });
  await page.waitForTimeout(6000);
  await page.evaluate(HELPERS);
  const rect = await page.evaluate(() => { const r = window.__rm.block.getBoundingClientRect(); window.scrollTo(0, Math.round(r.top + scrollY)); const s = window.__rm.block.getBoundingClientRect(); return { top: Math.round(s.top), width: Math.round(s.width), height: Math.round(s.height) }; });
  const count = await page.evaluate(() => window.__rm.cards().length);
  const files = [];
  for (let i = 0; i < count; i += 1) {
    // Try what a visitor would do, in order: point at the tile, tap it, arrow to it.
    let how = 'already showing';
    if (touch) {
      // On touch widths Milo's tiles do not switch slides; a visitor swipes. Go back to the first
      // slide with Milo's own reset button, then swipe left once per slide.
      if (i === 0) {
        if (await page.evaluate(() => window.__rm.active()) !== 0) await page.evaluate(() => [...window.__rm.block.querySelectorAll('.rm-card-reset')].find((b) => b.offsetParent)?.click());
      } else {
        const cdp = await ctx.newCDPSession(page);
        const y = Math.round(frame.height * 0.3), from = Math.round(frame.width * 0.8), to = Math.round(frame.width * 0.2);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from, y }] });
        for (let k = 1; k <= 6; k += 1) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: Math.round(from + ((to - from) * k) / 6), y }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await cdp.detach();
      }
      how = await page.waitForFunction((n) => window.__rm.active() === n, i, { timeout: 5000 }).then(() => (i ? 'swipe' : 'reset'), () => 'failed');
    } else if (await page.evaluate(() => window.__rm.active()) !== i) {
      const ways = [
        ['hover', (n) => { const c = window.__rm.cards()[n]; c.dispatchEvent(new MouseEvent('mouseenter')); c.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); }],
        ['tap', (n) => window.__rm.cards()[n].click()],
        ['focus', (n) => window.__rm.cards()[n].focus()],
      ];
      if (touch) ways.unshift(ways.splice(1, 1)[0]);
      for (const [name, act] of ways) {
        await page.evaluate(act, i);
        const ok = await page.waitForFunction((n) => window.__rm.active() === n, i, { timeout: 2500 }).then(() => true, () => false);
        if (ok) { how = name; break; }
        how = 'failed';
      }
    }
    await page.waitForTimeout(touch ? 1200 : 1600);
    if (!touch) await page.mouse.move(frame.width / 2, Math.round(frame.height * 0.62));
    const label = await page.evaluate(async (n) => {
      document.activeElement?.blur();
      const b = window.__rm.block;
      for (const f of b.querySelectorAll('.rm-pause-play .offset-filler')) f.classList.add('is-playing');
      const v = window.__rm.slide()?.querySelector('video');
      if (v) {
        v.pause();
        if (v.readyState < 2) await new Promise((r) => { v.addEventListener('loadeddata', r, { once: true }); setTimeout(r, 6000); });
        if (v.currentTime !== 0) await new Promise((r) => { v.addEventListener('seeked', r, { once: true }); v.currentTime = 0; setTimeout(r, 3000); });
      }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const c = window.__rm.cards()[n];
      return (c.querySelector('.rm-card-label') ?? c).textContent.replace(/\s+/g, ' ').trim();
    }, i);
    const file = `${i + 1}-${slug(label)}.png`;
    await page.screenshot({ path: join(dir, file), clip: { x: 0, y: 0, width: frame.width, height: frame.height } });
    files.push({ slide: i + 1, label, file: `${frame.width}x${frame.height}/${file}`, shownBy: how });
  }
  index.frames.push({ ...frame, block: rect, files });
  console.log(`${frame.width}x${frame.height}: block ${rect.width}x${rect.height} at top ${rect.top}; ${files.map((f) => f.shownBy).join(', ')}`);
  await ctx.close();
}
await browser.close();
writeFileSync(join(OUT, 'index.json'), `${JSON.stringify(index, null, 2)}\n`);
console.log('\nIn acom/test-assets/screenshots/router-marquee-milo/');

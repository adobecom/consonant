#!/usr/bin/env node
// What's New's scroll motion, sampled from the code for the Figma motion study (the board's
// "What's New — scroll in, then hover, from the code"). Figma keyframes can't bind tokens or run
// on scroll, so the study is a steady scroll on a clock: at each sample, every moving piece's box
// on screen, read from the Milo test page (harness/milo/whats-new.html) with motion on.
// Also shoots each piece at rest (motion off) for the study's layers.
// Writes test-assets/screenshots/whats-new/motion/<width>/ (gitignored): samples.json and PNGs.
//   node scripts/sample-whats-new-motion.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const PORT = 6087;
const N = 28;
// The scroll: from the featured card's top at the screen's bottom edge until the last card has
// settled (its top this far down the screen), over this many seconds.
const RUNS = { 1440: { h: 900, endTop: 250, seconds: 2.7, last: '.acom-wn-card:not(.acom-wn-featured)' }, 375: { h: 844, endTop: 420, seconds: 3.2, last: '.three-up .acom-wn-card:nth-child(3 of .acom-wn-card)' } };

const server = await start(PORT);
const browser = await chromium.launch();
const layoutTop = (p, sel) => p.evaluate((s) => { let y = 0; for (let e = document.querySelector(s); e; e = e.offsetParent) y += e.offsetTop; return y; }, sel);

for (const [w, run] of Object.entries(RUNS).map(([k, v]) => [+k, v])) {
  const OUT = `${PKG}test-assets/screenshots/whats-new/motion/${w}/`;
  mkdirSync(OUT, { recursive: true });
  const phone = w < 768;
  const open = async (reducedMotion) => {
    const p = await browser.newPage({ viewport: { width: w, height: run.h }, reducedMotion, isMobile: phone, hasTouch: phone });
    await p.goto(`http://localhost:${PORT}/whats-new.html`);
    await p.locator('.acom-wn-card').first().waitFor();
    await p.evaluate(() => { document.querySelector('main').style.paddingBlock = '150vh'; });
    await p.mouse.move(1, 1);
    await p.evaluate(async () => { for (const c of document.querySelectorAll('.acom-wn-card')) { c.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 150)); } });
    await p.evaluate(() => Promise.all([...document.querySelectorAll('.acom-wn-card img')].filter((i) => i.checkVisibility()).map((i) => i.decode().catch(() => {}))));
    return p;
  };

  // The layers, at rest.
  const r = await open('reduce');
  await r.evaluate(() => { const v = [...document.querySelectorAll('.acom-wn-featured video')].find((x) => x.checkVisibility()); return v?.poster && Object.assign(new Image(), { src: v.poster }).decode(); });
  const shoot = async (sel, i, name, hide = []) => {
    const el = r.locator(sel).nth(i);
    await r.evaluate((h) => h.forEach((s) => document.querySelectorAll(s).forEach((e) => { e.style.visibility = 'hidden'; })), hide);
    await el.screenshot({ path: `${OUT}${name}.png` });
    await r.evaluate((h) => h.forEach((s) => document.querySelectorAll(s).forEach((e) => { e.style.visibility = ''; })), hide);
  };
  await shoot('.acom-rc', 0, 'intro');
  await shoot('.acom-wn-featured', 0, 'featured');
  const rest = await r.evaluate(() => {
    const top = document.querySelector('.acom-rc').getBoundingClientRect().top;
    const box = (el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y - top, w: b.width, h: b.height }; };
    return {
      intro: box(document.querySelector('.acom-rc')),
      featured: box(document.querySelector('.acom-wn-featured')),
      cards: [...document.querySelectorAll('.acom-wn-card:not(.acom-wn-featured)')].map((c) => ({ card: box(c), media: box(c.querySelector('.acom-wn-media')), icon: box(c.querySelector('.acom-wn-icon')), copy: box(c.querySelector('.acom-wn-copy')) })),
    };
  });
  for (let i = 0; i < rest.cards.length; i++) {
    await shoot('.acom-wn-card:not(.acom-wn-featured) .acom-wn-frame', i, `card${i + 1}-picture`, ['.acom-wn-icon']);
    await shoot('.acom-wn-card:not(.acom-wn-featured) .acom-wn-icon', i, `card${i + 1}-icon`);
    await shoot('.acom-wn-card:not(.acom-wn-featured) .acom-wn-copy', i, `card${i + 1}-copy`);
  }
  await r.close();

  // The motion, along a steady scroll.
  const p = await open('no-preference');
  const fTop = await layoutTop(p, '.acom-wn-featured');
  const lastTop = await layoutTop(p, run.last);
  const s0 = fTop - run.h, s1 = lastTop - run.endTop;
  const samples = [];
  for (let i = 0; i < N; i++) {
    await p.evaluate((y) => scrollTo(0, y), s0 + (s1 - s0) * (i / (N - 1)));
    await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
    samples.push({ t: +(run.seconds * i / (N - 1)).toFixed(3), ...(await p.evaluate(() => {
      const box = (el) => { const b = el.getBoundingClientRect(); return { x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) }; };
      return {
        intro: box(document.querySelector('.acom-rc')),
        featured: box(document.querySelector('.acom-wn-featured')),
        cards: [...document.querySelectorAll('.acom-wn-card:not(.acom-wn-featured)')].map((c) => {
          const m = c.querySelector('.acom-wn-media').getBoundingClientRect(); const pic = c.querySelector('.acom-wn-frame > picture').getBoundingClientRect();
          return { card: box(c), picture: { x: +(pic.x - m.x).toFixed(1), y: +(pic.y - m.y).toFixed(1), w: +pic.width.toFixed(1), h: +pic.height.toFixed(1) } };
        }),
      };
    })) });
  }
  await p.close();
  writeFileSync(`${OUT}samples.json`, `${JSON.stringify({ width: w, height: run.h, seconds: run.seconds, rest, samples }, null, 1)}\n`);
  const f = samples.map((s) => (s.featured.w / rest.featured.w).toFixed(3));
  console.log(`${w}: ${N} samples over ${run.seconds}s (scroll ${Math.round(s1 - s0)}px). Featured scale ${f[0]} → ${f.at(-1)}; card 3 lift ${samples.map((s) => Math.round(s.cards[2].card.y - (s.featured.y + rest.cards[2].card.y - rest.featured.y))).filter((v, i) => i % 4 === 0).join(' ')}`);
}
await browser.close();
server.close();

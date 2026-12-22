#!/usr/bin/env node
// Our category router against Milo's, as live adobe.com builds it today, at the design's four
// widths. Milo is read from src/blocks/category-router/fixtures/milo-layout.json and its
// screenshots (scripts/read-milo-category-router.mjs, headed Chrome); ours is the Milo test page
// (harness/milo/category-router.html) with adobe.com's own posters, shot the same way: from the
// page panel's top edge to the bottom of the cards, resting and with card 2 hovered.
//
// Positions are from the panel's top edge, so the panel's padding counts. Within 1px is a match.
// Differences we chose are named (KNOWN), so what's left is what nobody decided.
// Writes test-assets/screenshots/category-router/ours-panel-<width>[-hover].png and
// milo-overlay.json (gitignored).
//   node scripts/overlay-category-router-milo.mjs
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';
import { useRealPosters } from './category-router-posters.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const milo = JSON.parse(readFileSync(`${PKG}src/blocks/category-router/fixtures/milo-layout.json`, 'utf8'));
const SHOTS = `${PKG}test-assets/screenshots/category-router/`;
const PORT = 6073;

// Differences decided on purpose, with where each is recorded.
const KNOWN = [
  [/^card \d hover x$/, 'hover: the design grows a middle card from its center; Milo pins the row left (d-cr-row-anchor)'],
  [/^card \d( hover)? (media|h|copy)$/, 'phones: the design\'s 279 picture, not Milo\'s 394 (d-cc-phone-media)', (w) => w < 768],
  [/^(heading|body) y$/, 'phones: the panel\'s top padding is the design\'s 80 (s2c/layout/sm); Milo\'s section spacing gives 40', (w) => w < 768],
  [/^card \d( hover)? y$/, "Milo pads its row 2 px top and bottom from 768 up (.elastic-carousel padding: 2px 0); ours dropped it (WORKLOG 9): the row's clip keeps the focus ring visible", (w) => w >= 768, 2.5],
  [/^card \d x$/, "the whole row 2.3 px over, widths and gaps the same: Milo's row slides in on a view timeline that ends only as the row leaves the screen, so where it rests depends on the scroll it was read at (likely; ours is read with motion off)", (w) => w >= 1280, 3],
  // Gone 2026-12-15: 'the design puts the cards 64 below the intro; Milo 32'. Since C2-6 (2026-12-07) the
  // heading is in its own section and Milo's section spacing sets that gap for both (d-cr-section-layout).
  [/^card \d( hover)? (h|copy)$/, 'the design\'s card is 576 tall (copy 110); Milo stretches the copy to 157', (w) => w >= 1280],
  [/^card \d( hover)? (x|w|h|media|copy)$/, '768-1279: the design\'s tablet card (243 wide, picture 325); Milo keeps the desktop card', (w) => w >= 768 && w < 1280],
];
const known = (key, width, off = 0) => KNOWN.find(([re, , when, max]) => re.test(key) && (!when || when(width)) && (max == null || Math.abs(off) <= max))?.[1] ?? null;

const server = await start(PORT);
const browser = await chromium.launch();
const report = { milo: milo.read, widths: {} };
for (const width of [1920, 1440, 1024, 375]) {
  const phone = width < 768;
  const page = await browser.newPage({ viewport: { width, height: 1400 }, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  await page.goto(`http://localhost:${PORT}/category-router.html`);
  await page.locator('.acom-cr-card').first().waitFor();
  await useRealPosters(page);
  await page.mouse.move(1, 1);
  const measure = () => page.evaluate(() => {
    const panel = document.querySelector('.section.rounded-corners-top');
    const top = panel.getBoundingClientRect().top + scrollY;
    const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY - top, w: r.width, h: r.height }; };
    return {
      heading: box(document.querySelector('.acom-rc-heading')),
      body: box(document.querySelector('.acom-rc-body')),
      cards: [...document.querySelectorAll('.acom-cr-card')].map((c) => ({ ...box(c), head: box(c.querySelector('.acom-cr-lockup')).h, media: box(c.querySelector('.acom-cr-media')).h })),
    };
  });
  const shot = async (name) => {
    const clip = await page.evaluate(() => { const a = document.querySelector('.section.rounded-corners-top').getBoundingClientRect(); const b = document.querySelector('.acom-cr-list').getBoundingClientRect(); return { x: 0, y: a.top + scrollY, width: innerWidth, height: b.bottom - a.top }; });
    await page.screenshot({ path: `${SHOTS}${name}.png`, fullPage: true, clip });
  };
  const runs = {};
  runs.rest = await measure(); await shot(`ours-panel-${width}`);
  if (!phone) { await page.locator('.acom-cr-card').nth(1).hover(); await page.waitForTimeout(600); runs.hover = await measure(); await shot(`ours-panel-${width}-hover`); }
  await page.close();

  const rows = [];
  for (const [state, ours] of Object.entries(runs)) {
    const theirs = milo.widths[width][state];
    if (!theirs) continue;
    const cmp = (piece, k, m, o) => { const key = `${piece}${state === 'hover' ? ' hover' : ''} ${k}`; const off = +(o - m).toFixed(1); rows.push({ key, milo: +m.toFixed(1), ours: +o.toFixed(1), off, ok: Math.abs(off) <= 1, known: Math.abs(off) <= 1 ? null : known(key, width, off) }); };
    for (const p of ['heading', 'body']) { cmp(p, 'y', theirs[p].y, ours[p].y); cmp(p, 'h', theirs[p].h, ours[p].h); cmp(p, 'cx', theirs[p].x + theirs[p].w / 2, ours[p].x + ours[p].w / 2); }
    theirs.cards.slice(0, 5).forEach((m, i) => {
      const o = ours.cards[i]; const c = m.card;
      // Phones stack: Milo's are measured after its stack settles, so only sizes compare there.
      if (!phone) { cmp(`card ${i + 1}`, 'x', c.x, o.x); cmp(`card ${i + 1}`, 'y', c.y, o.y); cmp(`card ${i + 1}`, 'w', c.w, o.w); }
      cmp(`card ${i + 1}`, 'h', c.h, o.h); cmp(`card ${i + 1}`, 'head', m.header.h, o.head); cmp(`card ${i + 1}`, 'media', m.media.h, o.media);
      cmp(`card ${i + 1}`, 'copy', c.h - m.header.h - m.media.h, o.h - o.head - o.media);
    });
  }
  report.widths[width] = rows;
  const off = rows.filter((r) => !r.ok);
  console.log(`\n${width}: ${rows.length - off.length} of ${rows.length} within 1px of Milo; ${off.filter((r) => r.known).length} more differ on purpose`);
  const why = [...new Set(off.filter((x) => x.known).map((x) => x.known))];
  for (const w of why) console.log(`  on purpose: ${w}`);
  for (const r of off.filter((x) => !x.known)) console.log(`  ${r.key.padEnd(18)} Milo ${String(r.milo).padStart(7)}  ours ${String(r.ours).padStart(7)}  (${r.off > 0 ? '+' : ''}${r.off})`);
}
await browser.close();
server.close();
writeFileSync(`${SHOTS}milo-overlay.json`, `${JSON.stringify(report, null, 2)}\n`);

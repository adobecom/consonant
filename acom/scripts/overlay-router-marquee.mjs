#!/usr/bin/env node
// Where each piece of our router marquee sits, against the final design, at the design's four
// widths. The design is read from contracts/acom/router-marquee/router-marquee.figma.evidence.json
// (node scripts/read-figma-block.mjs --slug=router-marquee); ours is the Milo test page
// (harness/milo/ours.html), motion off, the window as tall as the design's hero.
//
// Anchors, so one open decision doesn't move every number: the copy is measured from the eyebrow's
// top and left, the card row from the hero's bottom, the pause control from the card row. The
// padding itself (d-padding) is three rows of its own: eyebrow x, eyebrow y, pause right.
// Within 1px counts as a match. A named difference is pinned to its size (overlay-pins.mjs).
// Also writes ours-<width>.png to test-assets/screenshots/router-marquee/ (gitignored).
//   node scripts/overlay-router-marquee.mjs          exit 1 on a difference nobody named
//   node scripts/overlay-router-marquee.mjs --pin    re-record the named differences' sizes
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';
import { pins } from './overlay-pins.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const evidence = JSON.parse(readFileSync(`${PKG}contracts/acom/router-marquee/router-marquee.figma.evidence.json`, 'utf8')).widths;
const SHOTS = `${PKG}test-assets/screenshots/router-marquee/`;
mkdirSync(SHOTS, { recursive: true });
const PORT = 6076;
const pin = pins('router-marquee');

// Differences decided or recorded on purpose (the contract's drift). [key, when, why].
const KNOWN = [
  [/^(eyebrow x|row x|pause right)$/, (w) => w >= 768, "side padding: the design's 64, Milo's one twelfth of the width (d-padding, Will)"],
  [/^eyebrow y$/, (w) => w >= 768, "top padding: the design's 160; Milo's 64 + 80 from 1280, 64 + 24 below (d-padding, Will)"],
  [/^(body gap|title gap|body w)$/, (w) => w >= 768, "copy spacing and body width as Milo's, not the design's (d-hero-copy-spacing, Will)"],
  [/^row below$/, (w) => w < 768, "80 under the phone card row as Milo, the design's 40 (d-hero-copy-spacing, Will)"],
  [/^card (h|w|gap)$/, (w) => w >= 768 && w < 1280, "1024: the phone tile (inline, 46 tall, gap 4) as Milo, not the design's stacked tile (d-tile-tablet-layout, Will; recommend the design)"],
  [/^(title|body) h$/, () => true, "copy: the design draws an older Acrobat slide; the test page has the live first slide"],
  [/^row x$/, (w) => w < 768, "the design draws the phone deck scrolled to its third card, the active one; ours rests on the first"],
];
const knownFor = (key, width) => KNOWN.find(([k, when]) => k.test(key) && when(width))?.[2] ?? null;

const kids = (n) => n.children ?? [];
const all = (n, test, out = []) => { if (n.hidden) return out; if (test(n)) out.push(n); kids(n).forEach((c) => all(c, test, out)); return out; };
const text = (sec, role) => all(sec, (n) => n.type === 'TEXT' && n.text?.style === `s2a/typography/${role}`)[0];
const box = (n) => ({ x: n.x, y: n.y, w: n.w, h: n.h, right: n.x + n.w, bottom: n.y + n.h });

/** The design's pieces at one width. */
export function designPieces(width) {
  const sec = evidence[width].section;
  // The phone row ends in the reset button, drawn as a 46 x 46 card (d-reset-button).
  const cards = all(sec, (n) => n.type === 'FRAME' && /^Card \d$/.test(n.name)).filter((c) => !(c.w === c.h && width < 768)).sort((a, b) => a.x - b.x).map(box);
  return {
    w: sec.w, h: sec.h,
    eyebrow: box(text(sec, 'eyebrow')),
    title: box(text(sec, 'heading-1')),
    body: box(text(sec, 'body-lg')),
    cta: box(all(sec, (n) => /^CTA - /.test(n.name))[0]),
    cards,
    icon: box(all(sec, (n) => n.type === 'INSTANCE' && /^B_app_/.test(n.name))[0]),
    pause: box(all(sec, (n) => /^Play ?[+/] ?Pause$/.test(n.name))[0]),
  };
}

function rowsFor(width, d, o) {
  const rows = [];
  const cmp = (key, dv, ov) => {
    const off = +(ov - dv).toFixed(1);
    const ok = Math.abs(off) <= 1;
    rows.push({ key, design: +dv.toFixed(1), ours: +ov.toFixed(1), off, ok, known: ok ? null : pin.keep(width, key, off, knownFor(key, width)) });
  };
  // The copy: the padding, then everything from the eyebrow.
  cmp('eyebrow x', d.eyebrow.x, o.eyebrow.x);
  // Phones: the design's content frame starts under its nav (and the phone's status bar), ours
  // leaves the nav's room inside the hero, so both are measured from below the nav.
  cmp('eyebrow y', d.eyebrow.y, o.eyebrow.y - (width < 768 ? o.navClearance : 0));
  cmp('eyebrow h', d.eyebrow.h, o.eyebrow.h);
  cmp('title gap', d.title.y - d.eyebrow.bottom, o.title.y - o.eyebrow.bottom);
  cmp('title x', d.title.x - d.eyebrow.x, o.title.x - o.eyebrow.x);
  cmp('title h', d.title.h, o.title.h);
  cmp('body gap', d.body.y - d.title.bottom, o.body.y - o.title.bottom);
  cmp('body w', d.body.w, o.body.w);
  cmp('body h', d.body.h, o.body.h);
  cmp('cta gap', d.cta.y - d.body.bottom, o.cta.y - o.body.bottom);
  cmp('cta h', d.cta.h, o.cta.h);
  // The card row, from the hero's bottom.
  const [dc, oc] = [d.cards, o.cards];
  const dRow = { x: dc[0].x, y: Math.min(...dc.map((c) => c.y)), bottom: Math.max(...dc.map((c) => c.bottom)), right: dc.at(-1).right };
  const oRow = { x: oc[0].x, y: Math.min(...oc.map((c) => c.y)), bottom: Math.max(...oc.map((c) => c.bottom)), right: oc.at(-1).right };
  cmp('cards', dc.length, oc.length);
  cmp('row x', dRow.x, oRow.x);
  cmp('row below', d.h - dRow.bottom, o.h - oRow.bottom);
  cmp('card h', dc[0].h, oc[0].h);
  // Phone cards hug their labels, and the labels differ (the design's older copy): width compares from 768 up.
  if (width >= 768) cmp('card w', dc[0].w, oc[0].w);
  cmp('card gap', dc[1].x - dc[0].right, oc[1].x - oc[0].right);
  cmp('icon size', d.icon.w, o.icon.w);
  // The pause control: beside the row (the design at 1280 and up) or above it.
  cmp('pause w', d.pause.w, o.pause.w);
  cmp('pause h', d.pause.h, o.pause.h);
  const above = (p, row) => p.bottom <= row.y + 1;
  cmp('pause above row', +above(d.pause, dRow), +above(o.pause, oRow));
  if (above(d.pause, dRow) && above(o.pause, oRow)) {
    cmp('pause gap', dRow.y - d.pause.bottom, oRow.y - o.pause.bottom);
    // Which end of the row it lines up with: the design's 1024 puts it at the row's end, 375 at its start.
    const end = (p, row, w) => (Math.abs(p.right - Math.min(row.right, w)) < Math.abs(p.x - row.x) ? 1 : 0);
    cmp('pause at row end', end(d.pause, dRow, d.w), end(o.pause, oRow, o.w));
  } else if (!above(d.pause, dRow) && !above(o.pause, oRow)) {
    cmp('pause middle', (d.pause.y + d.pause.h / 2) - (dRow.y + dRow.bottom) / 2, (o.pause.y + o.pause.h / 2) - (oRow.y + oRow.bottom) / 2);
    cmp('pause right', d.w - d.pause.right, o.w - o.pause.right);
  }
  return rows;
}

const server = await start(PORT);
const browser = await chromium.launch();
const report = {};
let unnamed = 0;
for (const width of [1920, 1440, 1024, 375]) {
  const d = designPieces(width);
  const page = await browser.newPage({ viewport: { width, height: d.h }, reducedMotion: 'reduce', isMobile: width < 768, hasTouch: width < 768 });
  await page.goto(`http://localhost:${PORT}/ours.html`);
  await page.waitForSelector('.acom-rm-viewport');
  await page.waitForTimeout(1500);
  const o = await page.evaluate(() => {
    const root = document.querySelector('.acom-router-marquee');
    const t = root.getBoundingClientRect();
    const slide = document.querySelector('.acom-rm-slide.is-active') ?? document.querySelector('.acom-rm-slide');
    const box = (el) => { const b = el.getBoundingClientRect(); return { x: b.x - t.x, y: b.y - t.y, w: b.width, h: b.height, right: b.right - t.x, bottom: b.bottom - t.y }; };
    const one = (sel) => box(slide.querySelector(sel) ?? root.querySelector(sel));
    return {
      w: t.width, h: t.height,
      navClearance: parseFloat(getComputedStyle(root.querySelector('.acom-rm-content-wrapper') ?? root).getPropertyValue('--acom-marquee-nav-clearance')) || 0,
      eyebrow: one('.acom-rm-eyebrow'), title: one('.acom-rm-title'), body: one('.acom-rm-body'),
      // The first button: the design draws one (Free trial); the live slides have one or two.
      cta: one('.acom-rm-ctas a'),
      cards: [...root.querySelectorAll('.acom-rm-card')].map(box).sort((a, b) => a.x - b.x),
      icon: box(root.querySelector('.acom-rm-card-icon')),
      pause: box(root.querySelector('.acom-rm-pause-play')),
    };
  });
  await page.screenshot({ path: `${SHOTS}ours-${width}.png` });
  await page.close();
  const rows = rowsFor(width, d, o);
  report[width] = rows;
  const off = rows.filter((r) => !r.ok);
  const open = off.filter((r) => !r.known);
  unnamed += open.length;
  console.log(`\n${width}: ${rows.length - off.length} of ${rows.length} within 1px; ${off.length - open.length} known; ${open.length} open`);
  for (const r of off) console.log(`  ${r.known ? 'KNOWN' : 'OPEN '} ${r.key.padEnd(17)} design ${String(r.design).padStart(7)}  ours ${String(r.ours).padStart(7)}  (${r.off > 0 ? '+' : ''}${r.off})${r.known ? `  ${r.known}` : ''}`);
}
await browser.close();
server.close();
writeFileSync(`${SHOTS}overlay.json`, `${JSON.stringify(report, null, 2)}\n`);
pin.done();
if (unnamed) { console.log(`\n${unnamed} difference(s) nobody decided.`); process.exit(1); }
console.log('\nEvery piece matches the design within 1 px or is named KNOWN.');

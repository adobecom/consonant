#!/usr/bin/env node
// Our What's New against Milo's, as live adobe.com builds it today, at the design's four widths.
// Milo is read from src/blocks/whats-new/fixtures/milo-layout.json (scripts/read-milo-block.mjs
// --slug=whats-new, headed Chrome, every scroll animation finished); ours is the Milo test page
// (harness/milo/whats-new.html) with the same content, media and section metadata.
//
// Positions are from the top of the block's first section, so the section spacing counts. Inside a
// card, each part is measured from the one before it, so one chosen difference (the design's card
// padding) doesn't hide another. Type is compared too. Within 1px (or 0.5 for type) is a match;
// differences chosen on purpose are named (KNOWN), so what's left is what nobody decided.
// Writes test-assets/screenshots/whats-new/ours-block-<width>[-hover-2].png and milo-overlay.json
// (gitignored).
//   node scripts/overlay-whats-new-milo.mjs
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const milo = JSON.parse(readFileSync(`${PKG}src/blocks/whats-new/fixtures/milo-layout.json`, 'utf8'));
const SHOTS = `${PKG}test-assets/screenshots/whats-new/`;
const PORT = 6077;

// Differences decided on purpose, with where each is recorded. [pattern, reason, applies at width]
// Each was checked against the design first (scripts/overlay-whats-new.mjs: within 1px there).
const KNOWN = [
  [/^(block h|card \d (x|w|h|media h))$/, 'the design\'s widths: content 1480 at 1920, 1192 at 1440, 848 at 1024 (Milo 1600, 1200, 853); card heights follow from them and from the design\'s copy spacing'],
  [/^card 1 media ratio$/, 'the design\'s featured shape, 1480x670 (Milo 2.233:1)'],
  [/^card \d (icon inset|icon top|title inset|link inset)$/, 'the design pads the card\'s icon and copy 24 at 1280 and up (Milo 16)', (w) => w >= 1280],
  [/^card \d (title|body|link) gap$/, 'the design\'s copy spacing: 24 above the title, 8 between title and description, 24 above the link\'s capitals (Milo 16, 4, 16 to its line box)'],
  [/^card 1 gap above$/, 'the design\'s gap under the heading: 64 at 1280 and up, 40 from 768, 32 on phones (Milo\'s section spacing: 32, 24, 24)'],
  [/^card [234] gap above$/, 'the design puts the row 64 under the featured card (40 from 768) and phone cards 40 apart; Milo\'s sections touch, its cards end in padding instead', (w) => w >= 768],
  [/^card [234] gap above$/, 'phones: the design puts the cards 40 apart; Milo\'s touch, ending in padding instead', (w) => w < 768],
  [/^card \d bottom pad$/, 'the design\'s copy ends at the link (Milo: 4 below it, and the featured card keeps a minimum height)'],
  [/^card 1 link (right|y)$/, 'the design\'s featured link: 24 in from the right at 1280 and up (16 below), its capitals on the title\'s baseline (Milo: 28 in, its line box 3 below the title\'s top)'],
  [/^card 1 pause size$/, 'one pause control across the site: the hero\'s, 40px (d-wn-pause); Milo 48 at 1440 and up, 32 below'],
  [/^body y$/, 'phones: the design sets the paragraph 4 under the heading (Milo 8)', (w) => w < 768],
];
const known = (key, width) => KNOWN.find(([re, , when]) => re.test(key) && (!when || when(width)))?.[1] ?? null;

/** In the page: our pieces, y from the top of the block's section. */
const MEASURE = () => {
  // The block spans Milo's sections, from the heading's (rich-content) to the last card's (C2-6).
  const first = document.querySelector('.acom-rc').closest('.section');
  const last = [...document.querySelectorAll('.acom-wn-card')].at(-1).closest('.section');
  const top = first.getBoundingClientRect().top + scrollY;
  const section = { getBoundingClientRect: () => { const a = first.getBoundingClientRect(), b = last.getBoundingClientRect(); return { x: a.x, y: a.y, top: a.top, width: a.width, height: b.bottom - a.top, bottom: b.bottom }; } };
  const pads = [getComputedStyle(first).paddingTop, getComputedStyle(last).paddingBottom];
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY - top, w: r.width, h: r.height }; };
  const type = (el) => { const s = getComputedStyle(el); return { size: parseFloat(s.fontSize), line: parseFloat(s.lineHeight), tracking: parseFloat(s.letterSpacing) || 0, weight: +s.fontWeight }; };
  const q = (s, root = document) => root.querySelector(s);
  const piece = (el) => ({ ...box(el), type: type(el) });
  return {
    section: { ...box(section), padTop: parseFloat(pads[0]), padBottom: parseFloat(pads[1]) },
    eyebrow: piece(q('.acom-rc-eyebrow')), heading: piece(q('.acom-rc-heading')), body: piece(q('.acom-rc-body')),
    cards: [...document.querySelectorAll('.acom-wn-card')].map((c) => {
      const img = [...c.querySelectorAll('.acom-wn-frame img, .acom-wn-frame video')].find((m) => m.checkVisibility());
      return {
        ...box(c), media: box(q('.acom-wn-media', c)), picture: box(img), icon: box(q('.acom-wn-icon', c)), play: box(q('.acom-wn-pause', c)),
        // The link's own line box (Milo's link is not trimmed): the label, not its trimmed text.
        title: piece(q('.acom-wn-title', c)), body: piece(q('.acom-wn-description', c)), link: { ...box(q('.acom-wn-link', c)), type: type(q('.acom-wn-link', c)) },
      };
    }),
  };
};

/** Milo's pieces in the same shape. */
function miloPieces(r) {
  const [s0, ...rest] = r.sections;
  const last = rest.at(-1) ?? s0;
  const t = (p) => ({ size: parseFloat(p['font-size']), line: parseFloat(p['line-height']), tracking: parseFloat(p['letter-spacing']) || 0, weight: +p['font-weight'] });
  const piece = (p) => p && ({ x: p.x, y: p.y, w: p.w, h: p.h, type: t(p) });
  return {
    section: { y: 0, h: last.y + last.h, padTop: parseFloat(s0['padding-top']), padBottom: parseFloat(last['padding-bottom']) },
    eyebrow: piece(r.intro[0]), heading: piece(r.heading), body: piece(r.intro[1]),
    cards: r.cards.map((c) => ({ x: c.x, y: c.y, w: c.w, h: c.h, media: c.parts.media, picture: c.parts.picture, icon: c.parts.icon, play: c.parts.play, title: piece(c.parts.title), body: piece(c.parts.body), link: piece(c.parts.link) })),
  };
}

/** In the page: every scroll-driven animation at its end (as the Milo reader does). */
const SETTLE = () => document.getAnimations().filter((a) => a.timeline && a.timeline !== document.timeline)
  .forEach((a) => { a.timeline = document.timeline; a.finish(); });

const server = await start(PORT);
const browser = await chromium.launch();
const report = { milo: milo.read, widths: {} };
for (const width of [1920, 1440, 1024, 375]) {
  const phone = width < 768;
  const open = async (reducedMotion) => {
    const page = await browser.newPage({ viewport: { width, height: phone ? 844 : 900 }, reducedMotion, isMobile: phone, hasTouch: phone });
    await page.goto(`http://localhost:${PORT}/whats-new.html`);
    await page.locator('.acom-wn-card').first().waitFor();
    await page.mouse.move(1, 1);
    await page.evaluate(async () => { for (const c of document.querySelectorAll('.acom-wn-card')) { c.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 200)); } });
    await page.evaluate(() => Promise.all([...document.querySelectorAll('.acom-wn-card img')].filter((i) => i.checkVisibility()).map((i) => i.decode().catch(() => {}))));
    await page.evaluate(SETTLE);
    return page;
  };
  const shot = (page, name) => page.evaluate(() => { const a = document.querySelector('.acom-rc').closest('.section').getBoundingClientRect(); const b = [...document.querySelectorAll('.acom-wn-card')].at(-1).closest('.section').getBoundingClientRect(); return { x: 0, y: a.top + scrollY, width: innerWidth, height: b.bottom - a.top }; })
    .then((clip) => page.screenshot({ path: `${SHOTS}${name}.png`, fullPage: true, clip }));

  // Rest: motion settled (the scroll motion's end is the resting layout, as Milo's is read).
  let page = await open('no-preference');
  const ours = { rest: await page.evaluate(MEASURE) };
  await shot(page, `ours-block-${width}`);
  // Hover, 768 and up: the second card, as Milo's hover-2.
  if (!phone) {
    await page.locator('.acom-wn-card').nth(1).scrollIntoViewIfNeeded();
    await page.evaluate(SETTLE);
    await page.locator('.acom-wn-card').nth(1).hover();
    await page.waitForTimeout(1200);
    ours.hover = await page.evaluate(MEASURE);
    await shot(page, `ours-block-${width}-hover-2`);
  }
  await page.close();

  const rows = [];
  const cmp = (key, m, o, tol = 1) => {
    if (m == null || o == null || Number.isNaN(m) || Number.isNaN(o)) { rows.push({ key, milo: m ?? null, ours: o ?? null, off: null, ok: m == null && o == null, known: known(key, width) }); return; }
    const off = +(o - m).toFixed(1);
    rows.push({ key, milo: +m.toFixed(1), ours: +o.toFixed(1), off, ok: Math.abs(off) <= tol, known: Math.abs(off) <= tol ? null : known(key, width) });
  };
  const typeCmp = (name, m, o) => { for (const k of ['size', 'line', 'tracking', 'weight']) cmp(`${name} ${k}`, m.type[k], o.type[k], 0.5); };
  const M = miloPieces(milo.widths[width].rest);
  const O = ours.rest;
  cmp('block h', M.section.h, O.section.h);
  cmp('section pad top', M.section.padTop, O.section.padTop);
  cmp('section pad bottom', M.section.padBottom, O.section.padBottom);
  for (const p of ['eyebrow', 'heading', 'body']) {
    cmp(`${p} y`, M[p].y, O[p].y); cmp(`${p} h`, M[p].h, O[p].h); cmp(`${p} cx`, M[p].x + M[p].w / 2, O[p].x + O[p].w / 2);
    typeCmp(p, M[p], O[p]);
  }
  M.cards.forEach((m, i) => {
    const o = O.cards[i]; const n = `card ${i + 1}`;
    if (i === 0) cmp(`${n} gap above`, m.y - (M.body.y + M.body.h), o.y - (O.body.y + O.body.h));
    else if (phone) cmp(`${n} gap above`, m.y - (M.cards[i - 1].y + M.cards[i - 1].h), o.y - (O.cards[i - 1].y + O.cards[i - 1].h));
    else cmp(`${n} gap above`, m.y - (M.cards[0].y + M.cards[0].h), o.y - (O.cards[0].y + O.cards[0].h));
    for (const k of ['x', 'w']) cmp(`${n} ${k}`, m[k], o[k]);
    cmp(`${n} h`, m.h, o.h);
    cmp(`${n} media h`, m.media.h, o.media.h);
    cmp(`${n} media ratio`, m.media.w / m.media.h * 100, o.media.w / o.media.h * 100);
    cmp(`${n} icon inset`, m.icon.x - m.media.x, o.icon.x - o.media.x);
    cmp(`${n} icon top`, m.icon.y - m.media.y, o.icon.y - o.media.y);
    cmp(`${n} pause right`, m.play && m.media.x + m.media.w - (m.play.x + m.play.w), o.play && o.media.x + o.media.w - (o.play.x + o.play.w));
    cmp(`${n} pause bottom`, m.play && m.media.y + m.media.h - (m.play.y + m.play.h), o.play && o.media.y + o.media.h - (o.play.y + o.play.h));
    cmp(`${n} pause size`, m.play?.w, o.play?.w);
    cmp(`${n} title inset`, m.title.x - m.x, o.title.x - o.x);
    cmp(`${n} title gap`, m.title.y - (m.media.y + m.media.h), o.title.y - (o.media.y + o.media.h));
    cmp(`${n} body gap`, m.body.y - (m.title.y + m.title.h), o.body.y - (o.title.y + o.title.h));
    if (i === 0 && !phone) {
      cmp(`${n} link right`, m.x + m.w - (m.link.x + m.link.w), o.x + o.w - (o.link.x + o.link.w));
      cmp(`${n} link y`, m.link.y - m.title.y, o.link.y - o.title.y);
    } else {
      cmp(`${n} link inset`, m.link.x - m.x, o.link.x - o.x);
      cmp(`${n} link gap`, m.link.y - (m.body.y + m.body.h), o.link.y - (o.body.y + o.body.h));
    }
    cmp(`${n} bottom pad`, m.y + m.h - (m.link.y + m.link.h), o.y + o.h - (o.link.y + o.link.h));
    for (const p of ['title', 'body', 'link']) typeCmp(`${n} ${p}`, m[p], o[p]);
  });
  // Hover: how far the hovered card's picture zooms, and that nothing else moves.
  const mh = milo.widths[width].hover?.[1];
  if (mh && ours.hover) {
    const zoom = (c) => c.picture.w / c.media.w * 100;
    const Mh = miloPieces(mh); const Oh = ours.hover;
    cmp('hover card 2 zoom', zoom(Mh.cards[1]), zoom(Oh.cards[1]));
    cmp('hover card 2 y', Mh.cards[1].y - M.cards[1].y, Oh.cards[1].y - O.cards[1].y);
    cmp('hover card 1 zoom', zoom(Mh.cards[0]), zoom(Oh.cards[0]));
  }
  report.widths[width] = rows;
  const off = rows.filter((r) => !r.ok);
  console.log(`\n${width}: ${rows.length - off.length} of ${rows.length} within 1px of Milo; ${off.filter((r) => r.known).length} more differ on purpose`);
  for (const w of new Set(off.filter((x) => x.known).map((x) => x.known))) console.log(`  on purpose: ${w}`);
  for (const r of off.filter((x) => !x.known)) console.log(`  ${r.key.padEnd(24)} Milo ${String(r.milo).padStart(7)}  ours ${String(r.ours).padStart(7)}  (${r.off == null ? 'missing' : `${r.off > 0 ? '+' : ''}${r.off}`})`);
}
await browser.close();
server.close();
writeFileSync(`${SHOTS}milo-overlay.json`, `${JSON.stringify(report, null, 2)}\n`);

#!/usr/bin/env node
// Where each piece of our category router sits, against the final design, at the design's four
// widths. The design is read from contracts/acom/category-router/category-router.figma.evidence.json
// (scripts/read-figma-category-router.mjs); ours is the Milo test page (harness/milo/category-router.html),
// motion off, card 2 hovered, because the design draws card 2 active.
//
// Positions are measured from the heading's top, so the panel's top padding (Milo's section
// spacing, recorded separately) doesn't shift every number. Within 1px counts as a match.
// Also writes our section, cropped to the design section's size, to
// test-assets/screenshots/category-router/ours-<width>.png for the Figma overlay (gitignored).
//   node scripts/overlay-category-router.mjs
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const evidence = JSON.parse(readFileSync(`${PKG}contracts/acom/category-router/category-router.figma.evidence.json`, 'utf8')).widths;
const SHOTS = `${PKG}test-assets/screenshots/category-router/`;
mkdirSync(SHOTS, { recursive: true });
const PORT = 6071;

// The real pictures, so the overlay compares like with like: the test page carries flat
// placeholder posters. They are adobe.com's own, saved by scripts/fetch-category-router-posters.mjs
// (adobe.com refuses scripted downloads), and handed to the page from disk.
const POSTERS = `${PKG}test-assets/category-router/posters/`;
if (!existsSync(`${POSTERS}1.png`)) throw new Error('no posters: run node scripts/fetch-category-router-posters.mjs first');

/** Puts the real posters on the page's cards and waits until every one has loaded. */
export async function useRealPosters(page) {
  await page.route('**/__acom-posters/*', (route) => route.fulfill({ contentType: 'image/png', body: readFileSync(`${POSTERS}${route.request().url().split('/').pop()}`) }));
  await page.evaluate(async () => {
    const cards = [...document.querySelectorAll('.acom-cr-card')];
    await Promise.all(cards.map((card, i) => {
      const url = `/__acom-posters/${i + 1}.png`;
      const video = card.querySelector('video'), img = card.querySelector('img.acom-cr-poster');
      if (video) video.poster = url; if (img) img.src = url;
      return new Promise((done) => { const probe = new Image(); probe.onload = probe.onerror = done; probe.src = url; });
    }));
  });
  await page.waitForTimeout(500);
}

const kids = (n) => n.children ?? [];
// Hidden layers are skipped: the 1024 frame keeps a hidden older copy of the carousel.
const find = (n, test) => (n.hidden ? null : test(n) ? n : kids(n).map((c) => find(c, test)).find(Boolean));

/** The design's pieces at one width, from the evidence tree. y from the heading's top. */
export function designPieces(width) {
  const sec = evidence[width].section;
  const heading = find(sec, (n) => n.type === 'TEXT' && n.text?.style === 's2a/typography/heading-2');
  const body = find(sec, (n) => n.type === 'TEXT' && n.text?.style === 's2a/typography/body-lg');
  const top = heading.y;
  const out = {
    section: { h: sec.h },
    // Centers, not edges: the design draws fixed text boxes, ours fit the text. Both center it.
    heading: { cx: heading.x + heading.w / 2, y: 0, h: heading.h },
    body: { cx: body.x + body.w / 2, y: body.y - top, h: body.h },
    rowFits: null,
  };
  const row = find(sec, (n) => /Routing Carousel/.test(n.name));
  if (!row) return out; // 375: a deck, compared by hand (d-cr-phone)
  out.cards = kids(row).filter((c) => !c.hidden).map((c) => {
    const [head, media, copy] = kids(c);
    return { x: c.x, y: c.y - top, w: c.w, h: c.h, head: head.h, media: media.h, copy: copy.h };
  });
  // Where the open row fits the screen it stays centered, so x compares as is. Where it doesn't,
  // ours (and Milo's) line up with the start to keep the open card whole, while the design draws
  // it centered and clipped (d-cr-row-anchor): x then compares from the first card.
  const open = out.cards.reduce((a, c) => a + c.w, 0) + (out.cards.length - 1) * (row.layout?.gap ?? 8);
  out.rowFits = open <= width;
  return out;
}

const server = await start(PORT);
const browser = await chromium.launch();
const report = {};
for (const width of [1920, 1440, 1024, 375]) {
  const design = designPieces(width);
  const page = await browser.newPage({ viewport: { width, height: 1400 }, reducedMotion: 'reduce', isMobile: width < 768, hasTouch: width < 768 });
  await page.goto(`http://localhost:${PORT}/category-router.html`);
  await page.locator('.acom-cr-card').first().waitFor();
  await useRealPosters(page);
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector('.acom-cr-heading').scrollIntoView({ block: 'start' }));
  if (width >= 768) {
    // Card 2 open, as the design draws it: hovered (no focus ring). It grows from its center, so
    // it stays under the pointer.
    await page.locator('.acom-cr-card').nth(1).hover();
    await page.waitForTimeout(600);
  }
  const ours = await page.evaluate(() => {
    const r = (el) => el.getBoundingClientRect();
    const top = r(document.querySelector('.acom-cr-heading')).top;
    const box = (el) => { const b = r(el); return { x: b.x, cx: b.x + b.width / 2, y: b.y - top, w: b.width, h: b.height }; };
    return {
      heading: box(document.querySelector('.acom-cr-heading')),
      body: box(document.querySelector('.acom-cr-intro-body')),
      cards: [...document.querySelectorAll('.acom-cr-card')].map((c) => ({
        ...box(c),
        head: r(c.querySelector('.acom-cr-lockup')).height,
        media: r(c.querySelector('.acom-cr-media')).height,
        copy: r(c.querySelector('.acom-cr-copy')).height,
      })),
      top,
    };
  });
  // The viewport, not fullPage: a full-page capture moves the phone's sticky cards. The heading
  // is scrolled to the top, and the viewport (1400) is taller than every design section.
  await page.screenshot({ path: `${SHOTS}ours-${width}.png`, clip: { x: 0, y: ours.top, width, height: design.section.h } });
  await page.close();

  const rows = [];
  const cmp = (piece, key, d, o) => rows.push({ piece, key, design: +d.toFixed(1), ours: +o.toFixed(1), off: +(o - d).toFixed(1), ok: Math.abs(o - d) <= 1 });
  for (const p of ['heading', 'body']) for (const k of ['cx', 'y', 'h']) cmp(p, k, design[p][k], ours[p][k]);
  // Absolute x at every width: since 2026-12-04 ours keeps the row centered while a middle card
  // is open, as the design draws it (d-cr-row-anchor).
  const x0 = () => 0;
  (design.cards ?? []).forEach((d, i) => {
    cmp(`card ${i + 1}`, 'x', d.x - x0(design.cards), ours.cards[i].x - x0(ours.cards));
    for (const k of ['y', 'w', 'h', 'head', 'media', 'copy']) cmp(`card ${i + 1}`, k, d[k], ours.cards[i][k]);
  });
  report[width] = rows;
  const off = rows.filter((r) => !r.ok);
  console.log(`\n${width}: ${rows.length - off.length} of ${rows.length} within 1px${design.cards ? '' : ' (cards: the phone deck, compared by hand)'}`);
  for (const r of off) console.log(`  ${r.piece.padEnd(8)} ${r.key.padEnd(6)} design ${String(r.design).padStart(7)}  ours ${String(r.ours).padStart(7)}  (${r.off > 0 ? '+' : ''}${r.off})`);
}
await browser.close();
server.close();
writeFileSync(`${SHOTS}overlay.json`, `${JSON.stringify(report, null, 2)}\n`);

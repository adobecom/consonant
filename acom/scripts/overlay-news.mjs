#!/usr/bin/env node
// News against the final design, piece by piece, at 1920, 1440, 1024 and 375: the icon, the
// eyebrow, each item, its title, body and link text, from the block's top and the page's left
// edge. Ours is the test page (harness/milo/news.html, Milo's loader, motion finished); the
// design is contracts/acom/news/news.figma.evidence.json (scripts/read-figma-block.mjs). Text
// heights differ where the copy differs (the design's stories are older): those are named KNOWN,
// as are the differences the contract names. Writes generated/overlays/news.json and prints a
// line per width.
//   node scripts/overlay-news.mjs [--shots]   (--shots: a picture per width in test-assets/screenshots/news/)
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';
import { pins } from './overlay-pins.mjs';
const pin = pins('news');

const PKG = fileURLToPath(new URL('../', import.meta.url));
const ev = JSON.parse(readFileSync(`${PKG}contracts/acom/news/news.figma.evidence.json`, 'utf8'));
const WIDTHS = [1920, 1440, 1024, 375];
const SHOTS = process.argv.includes('--shots');

/** The design's pieces at a width: [x, y, w, h], y from the section's top. */
function design(width) {
  const s = ev.widths[width].section;
  const all = [];
  const walk = (n) => { all.push(n); (n.children ?? []).forEach(walk); };
  walk(s);
  const box = (n) => [n.x, n.y, n.w, n.h].map((v) => Math.round(v));
  const icon = all.find((n) => n.type === 'INSTANCE' && /^B_app/.test(n.name));
  const eyebrow = all.find((n) => n.type === 'TEXT' && n.text?.characters === 'Adobe News');
  const items = width === 375
    ? s.children.slice(1)
    : all.find((n) => n.name === 'News List').children;
  const texts = (it, name) => { const out = []; const w = (n) => { if (n.type === 'TEXT' && n.name === name) out.push(n); (n.children ?? []).forEach(w); }; w(it); return out[0]; };
  return {
    icon: box(icon), eyebrow: box(eyebrow),
    items: items.map((it) => ({ item: box(it), title: box(texts(it, 'Headline')), body: box(texts(it, 'Sub Headline')), link: box(texts(it, 'Call to Action')) })),
  };
}

const MEASURE = () => {
  const n = document.querySelector('.acom-news');
  const top = n.getBoundingClientRect().top;
  const box = (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y - top, r.width, r.height].map((v) => Math.round(v)); };
  return {
    icon: box(n.querySelector('.acom-news-icon')), eyebrow: box(n.querySelector('.acom-news-eyebrow')),
    items: [...n.querySelectorAll('.acom-news-item')].map((it) => ({ item: box(it), title: box(it.querySelector('.acom-news-title')), body: box(it.querySelector('.acom-news-body')), link: box(it.querySelector('.acom-news-link-text')) })),
  };
};

// Differences the contract or the copy explains. key: "<piece>.<axis>" (piece: icon, eyebrow, item, title, body, link).
const KNOWN = {
  'title.h': 'the copy: the design\'s stories are older, so titles wrap differently',
  'body.h': 'the copy wraps differently (and the design\'s text box is 63 for three 20 px lines)',
  'body.y': 'follows the title\'s height (the copy)',
  'link.y': 'the link sits at the item\'s foot, under the tallest item\'s copy (Milo: margin-top auto)',
  'item.h': 'the row is as tall as its tallest item (the copy)',
  'link.w': 'the word\'s own width',
};

const srv = await start(6482);
const browser = await chromium.launch();
const report = { read: new Date().toISOString().slice(0, 10), widths: {} };
try {
  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto('http://localhost:6482/news.html', { waitUntil: 'networkidle' });
    await page.locator('.acom-news').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.querySelectorAll('.acom-news img')].every((i) => i.complete && i.naturalWidth));
    await page.evaluate(() => document.getAnimations().forEach((a) => { if (a.timeline !== document.timeline) { a.timeline = document.timeline; a.finish(); } }));
    const ours = await page.evaluate(MEASURE);
    if (SHOTS) {
      mkdirSync(`${PKG}test-assets/screenshots/news`, { recursive: true });
      await page.locator('.acom-news').screenshot({ path: `${PKG}test-assets/screenshots/news/ours-${width}.png` });
    }
    await page.close();
    const d = design(width);
    const rows = [];
    const cmp = (piece, a, b, i = '') => ['x', 'y', 'w', 'h'].forEach((axis, k) => {
      const diff = a[k] - b[k];
      if (Math.abs(diff) <= 1) return rows.push({ piece: `${piece}${i}.${axis}`, ok: true });
      const known = KNOWN[`${piece}.${axis}`]
        ?? (width === 375 && piece === 'eyebrow' && axis !== 'x' ? 'the design sets the phone eyebrow in label (14/18), ours in eyebrow (16/20) as every other width: d-news-phone-eyebrow' : undefined);
      rows.push({ piece: `${piece}${i}.${axis}`, ok: false, ours: a[k], design: b[k], known: pin.keep(width, `${piece}${i}.${axis}`, diff, known) });
    });
    cmp('icon', ours.icon, d.icon);
    cmp('eyebrow', ours.eyebrow, d.eyebrow);
    d.items.forEach((it, i) => ['item', 'title', 'body', 'link'].forEach((p) => cmp(p, ours.items[i][p], it[p], `#${i + 1}`)));
    // A row's links line up (768 and up): the same top for every item's link.
    if (width >= 768) {
      const tops = ours.items.map((it) => it.link[1]);
      rows.push({ piece: 'links in a row', ok: Math.max(...tops) - Math.min(...tops) <= 1, ours: tops.join('/'), design: 'one line', known: null });
    }
    const same = rows.filter((r) => r.ok).length;
    const known = rows.filter((r) => !r.ok && r.known);
    const open = rows.filter((r) => !r.ok && !r.known);
    report.widths[width] = { same, total: rows.length, known, open, ours, design: d };
    console.log(`${width}: ${same} of ${rows.length} within 1px; ${known.length} known; ${open.length} open${open.length ? `\n  ${open.map((r) => `${r.piece} ours ${r.ours} design ${r.design}`).join('\n  ')}` : ''}`);
  }
} finally { await browser.close(); srv.close?.(); }
mkdirSync(`${PKG}generated/overlays`, { recursive: true });
writeFileSync(`${PKG}generated/overlays/news.json`, `${JSON.stringify(report, null, 2)}\n`);
pin.done();
process.exit(Object.values(report.widths).some((w) => w.open.length) ? 1 : 0);

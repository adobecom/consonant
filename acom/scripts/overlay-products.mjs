#!/usr/bin/env node
// Products against the final design, piece by piece, at 1920, 1440, 1024 and 375: the hero's
// heading, line and button, then every card and its icon, title and line, all from the hero
// section's top and the page's left edge (so the grid's place under the hero counts). Ours is the
// test page (harness/milo/products.html, Milo's loader, motion off); the design is
// contracts/acom/products/products.figma.evidence.json, its current hero frame ('Desktop Wide' /
// 'Tablet'; the phone's 'Hero'), not the older 'Hero' beside it (d-pc-hero-frame). The design's
// text boxes span the frame (centered text), so the hero's heading and line compare top and height
// only. Differences the contract or the copy explains are named KNOWN. Writes
// generated/overlays/products.json and prints a line per width.
//   node scripts/overlay-products.mjs [--shots]   (--shots: a picture per width in test-assets/screenshots/products/)
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';
import { pins } from './overlay-pins.mjs';
const pin = pins('products');

const PKG = fileURLToPath(new URL('../', import.meta.url));
const ev = JSON.parse(readFileSync(`${PKG}contracts/acom/products/products.figma.evidence.json`, 'utf8'));
const WIDTHS = [1920, 1440, 1024, 375];
const SHOTS = process.argv.includes('--shots');
const HERO = { 1920: 'Desktop Wide', 1440: 'Desktop Wide', 1024: 'Tablet', 375: 'Hero' };

/** The design's pieces at a width: [x, y, w, h], y from the section's top. */
function design(width) {
  const s = ev.widths[width].section;
  const box = (n) => [n.x, n.y, n.w, n.h].map((v) => Math.round(v));
  const find = (root, test) => { const out = []; const w = (n) => { if (test(n)) out.push(n); (n.children ?? []).forEach(w); }; w(root); return out; };
  const hero = s.children.find((n) => n.name === HERO[width]);
  const text = (name) => find(hero, (n) => n.type === 'TEXT' && n.name === name)[0];
  const button = find(hero, (n) => /^(Action 5|CTA - Secondary)$/.test(n.name)).at(-1);
  const cards = find(s, (n) => n.name === 'Card').sort((a, b) => a.y - b.y || a.x - b.x);
  return {
    hero: box(hero), heading: box(text('Headline')), line: box(text('Sub Headline') ?? text('Body')), button: box(button),
    cards: cards.map((c) => {
      // The copy is the frame holding the title; the icon the first box of 32 or less, at any depth
      // (one 1920 card wraps its icon in a frame with a small label beside it, which live has not).
      const copy = c.children.find((n) => (n.children ?? []).some((t) => t.type === 'TEXT' && /Headline/.test(t.name) && t.h >= 18));
      const icon = find(c, (n) => n.type !== 'TEXT' && n.w > 0 && n.w <= 32 && n.h <= 32)[0];
      const [title, body] = copy.children;
      return { card: box(c), icon: box(icon), title: box(title), body: box(body) };
    }),
  };
}

const MEASURE = () => {
  const hero = document.querySelector('.section:has(> .acom-rc-hero)');
  const top = hero.getBoundingClientRect().top;
  const box = (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y - top, r.width, r.height].map((v) => Math.round(v)); };
  return {
    hero: box(hero), heading: box(hero.querySelector('.acom-rc-heading')), line: box(hero.querySelector('.acom-rc-body')), button: box(hero.querySelector('.acom-rc-cta a')),
    cards: [...document.querySelectorAll('.acom-product-card')].map((c) => ({ card: box(c), icon: box(c.querySelector('.acom-product-card-icon')), title: box(c.querySelector('.acom-product-card-title')), body: box(c.querySelector('.acom-product-card-body')) })),
  };
};

// Differences the contract or the copy explains. key: "<piece>.<axis>".
const KNOWN = {
  'title.h': "the copy: the design's cards are older (Experience Cloud, Experience Platform), so a title may wrap differently",
  'body.h': 'the copy wraps differently (the design\'s cards are older)',
  'title.y': 'the copy sits at the card\'s foot: a line that wraps differently moves the title',
  'body.y': 'follows the title (the copy)',
};

const srv = await start(6483);
const browser = await chromium.launch();
const report = { read: new Date().toISOString().slice(0, 10), widths: {} };
try {
  for (const width of WIDTHS) {
    // Motion off: the garage door's copy drift has no resting point, and the design is a still.
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto('http://localhost:6483/products.html', { waitUntil: 'networkidle' });
    await page.waitForSelector('.acom-product-card');
    await page.locator('.section:has(> .acom-product-card)').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.querySelectorAll('.acom-product-card-icon')].every((i) => i.complete && i.naturalWidth));
    const ours = await page.evaluate(MEASURE);
    if (SHOTS) {
      mkdirSync(`${PKG}test-assets/screenshots/products`, { recursive: true });
      const h = ours.cards.at(-1).card[1] + ours.cards.at(-1).card[3];
      const y = await page.evaluate(() => document.querySelector('.section:has(> .acom-rc-hero)').getBoundingClientRect().top + scrollY);
      await page.screenshot({ path: `${PKG}test-assets/screenshots/products/ours-${width}.png`, fullPage: true, clip: { x: 0, y, width, height: h } });
    }
    await page.close();
    const d = design(width);
    const rows = [];
    const cmp = (piece, a, b, i = '', axes = ['x', 'y', 'w', 'h']) => ['x', 'y', 'w', 'h'].forEach((axis, k) => {
      if (!axes.includes(axis)) return;
      const diff = a[k] - b[k];
      if (Math.abs(diff) <= 1) return rows.push({ piece: `${piece}${i}.${axis}`, ok: true });
      const known = (width === 1920 && axis === 'y' && Math.abs(diff) <= 2 && ['title', 'body'].includes(piece) ? "the design's 1920 cards are 255 tall, 1 more than at 1440; ours are 254 at both, so the third row's copy (at the card's foot) is 2 higher" : undefined)
        ?? KNOWN[`${piece}.${axis}`]
        ?? (width === 375 && axis === 'w' && [367, 335].includes(b[k]) ? 'one phone card is 367 wide in the design, the others 359 (a slip)' : undefined)
        ?? (piece === 'icon' && b[k] === 24 ? "the All products arrow: the design draws it at 24, Milo and ours at the app icons' 32 (d-pc-arrow-icon, design)" : undefined);
      rows.push({ piece: `${piece}${i}.${axis}`, ok: false, ours: a[k], design: b[k], known: pin.keep(width, `${piece}${i}.${axis}`, diff, known) });
    });
    cmp('hero', ours.hero, d.hero);
    cmp('heading', ours.heading, d.heading, '', ['y', 'h']);
    cmp('line', ours.line, d.line, '', ['y', 'h']);
    cmp('button', ours.button, d.button);
    d.cards.forEach((c, i) => ['card', 'icon', 'title', 'body'].forEach((p) => cmp(p, ours.cards[i][p], c[p], `#${i + 1}`)));
    const same = rows.filter((r) => r.ok).length;
    const known = rows.filter((r) => !r.ok && r.known);
    const open = rows.filter((r) => !r.ok && !r.known);
    report.widths[width] = { same, total: rows.length, known, open, ours, design: d };
    console.log(`${width}: ${same} of ${rows.length} within 1px; ${known.length} known; ${open.length} open${open.length ? `\n  ${open.map((r) => `${r.piece} ours ${r.ours} design ${r.design}`).join('\n  ')}` : ''}`);
  }
} finally { await browser.close(); srv.close?.(); }
mkdirSync(`${PKG}generated/overlays`, { recursive: true });
writeFileSync(`${PKG}generated/overlays/products.json`, `${JSON.stringify(report, null, 2)}\n`);
pin.done();
process.exit(Object.values(report.widths).some((w) => w.open.length) ? 1 : 0);

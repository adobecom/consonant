#!/usr/bin/env node
// The merch card against the design, piece by piece: the Photoshop card ("Plans — A.com", December
// 2026 Updates, Merch Cards, Individuals; contracts/acom/merch-card/merch-card.figma.evidence.json) at
// 375, 768, 1024, 1280 and 2560, against ours (harness/merch-card/plain.html, the live content, the
// real icons) with the page's container set to the design's (the container is the page's, not the
// card's). Each piece: x and width from the card's left, height, and the gap above it (from the piece
// before it), so one piece that differs does not move every piece under it. Within 1 px is a match;
// a difference the contract names is KNOWN, with its reason. Both outputs draw the same DOM; --arm=lit
// checks the Lit one.
//   node scripts/overlay-merch-card.mjs [--arm=plain|lit] [--shots]
// Writes generated/overlays/merch-card.json; --shots: test-assets/merch-card/overlay-<width>.png (ours)
// and design-<width>.png (the design, from Figma's REST API, FIGMA_ACCESS_TOKEN in the repo .env).
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pins } from './overlay-pins.mjs';
const pin = pins('merch-card');

const PKG = fileURLToPath(new URL('../', import.meta.url));
const ev = JSON.parse(readFileSync(join(PKG, 'contracts/acom/merch-card/merch-card.figma.evidence.json'), 'utf8'));
const ARM = process.argv.find((a) => a.startsWith('--arm='))?.slice(6) ?? 'plain';
const SHOTS = process.argv.includes('--shots');
// The design's card container per width (Card Container's width): the page's, set on ours.
const CONTAINER = { 375: 327, 768: 720, 1024: 852, 1280: 1068, 2560: 1920 };

// [name, design layer, our selector, what to compare]. Text layers compare x and width only where
// Figma trims the line box (the label: 9 tall on an 18 line).
const PIECES = [
  ['card', 'Photoshop-Card', '.acom-merch-card-item', 'xwh'],
  ['top card', 'Top of Card', '.acom-merch-card-top', 'xwhg'],
  ['app icon', 'B_app_Photoshop', '.acom-product-lockup-icon', 'xywh'],
  ['label', 'H3 - Headline', '.acom-product-lockup-label', 'x'],
  ['name', 'Photoshop', '.acom-merch-card-name', 'xwhg'],
  ['description', /^Create gorgeous/, '.acom-merch-card-description', 'xwhg'],
  ['price', 'Frame 2147230324', '.acom-price-group', 'xwhg'],
  ['add-on', 'Default Checkbox', '.s2a-checkbox', 'xwhg'],
  ['add-on words', 'Add a free trial of Adobe Stock.', '.s2a-checkbox .label', 'xw'],
  ['buttons', 'CTAs', '.acom-merch-card-ctas', 'xwhg'],
  ['free trial', /Accent \/ Solid/, '.acom-merch-card-ctas > a:first-child', 'xwh'],
  ['buy now', /Primary \/ Outlined/, '.acom-merch-card-ctas > a:last-child', 'xwh'],
  ['secure line', 'Secure Transaction', '.acom-merch-card-secure', 'xwhg'],
  ['lock', 'S2_Icon_Lock_20_N', '.acom-merch-card-secure svg', 'xwh'],
  ['accordion', 'Accordion Button', '.acom-merch-card-included-toggle', 'xwhg'],
  ['chevron', 'S2_Icon_ChevronDown_20_N', '.acom-merch-card-included-toggle svg', 'xwh'],
];

// Differences the contract or the content explains. Each: when it applies, and why.
const KNOWN = [
  { piece: 'description', field: 'h', at: [768, 1024, 1280, 2560], why: 'content: the design\'s copy ends in blank lines (line separators) at 768, 1024, 1280 and 2560; at 375 it is the sentence alone and matches' },
  { piece: 'card', field: 'h', at: [768, 1024, 1280, 2560], why: 'follows the description\'s blank lines, and the price group below' },
  { piece: 'top card', field: 'h', at: [768, 1024, 1280, 2560], why: 'follows the description\'s blank lines, and the price group below' },
  { piece: 'price', field: 'g', at: [768, 1024, 1280, 2560], why: 'cards in a row share a height and their prices line up, as on the live page (merch-card.milo.evidence.json: every card in a row at one price y); the design\'s row has the same copy in each card, so it shows no gap' },
  { piece: 'price', field: 'h', at: [1280, 2560], why: 'content: the design\'s price block at 1280 and 2560 is 57 tall (a third line); the live price is two lines' },
  { piece: 'add-on', field: 'h', at: [1280], why: 'Figma trims the text box: two bold lines (36) drawn 27 tall; ours is the full line box' },
  { piece: 'add-on', field: 'g', at: [1280, 2560], why: 'follows the price group\'s third line' },
  // Looks the overlay pictures show and the box check does not (no box differs):
  //   buttons: S2 Button size l carries 16 px text and a gray outline; the retired buttons drew 14 px and a black outline (d-mc-buttons).
  //   accordion: "See what's included" is M@S's own placeholder text (whatsIncludedToggleLabel), without the design's colon.
  { piece: 'secure line', field: 'g', at: [1280, 2560], why: 'follows the add-on (the trimmed text box at 1280)' },
];

const design = (width) => {
  const card = ev.widths[width].card;
  const all = [];
  const walk = (n) => { if (n.hidden) return; all.push(n); (n.children ?? []).forEach(walk); };
  walk(card);
  return all;
};

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  const file = join(PKG, normalize(decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(PKG) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, r));
const url = `http://localhost:${server.address().port}/harness/merch-card/${ARM}.html`;
const browser = await chromium.launch();
const out = { arm: ARM, read: new Date().toISOString(), widths: {} };
const PICS = join(PKG, 'test-assets/merch-card');
mkdirSync(PICS, { recursive: true });
let unnamed = 0;

for (const width of Object.keys(CONTAINER).map(Number)) {
  const page = await browser.newPage({ viewport: { width, height: 1200 } });
  // The live icons, from local copies (test-assets/merch-card/icons/, gitignored; urls.txt says where each came from).
  await page.route(/^https:\/\/www\.adobe\.com\/.*\.svg$/, (r) => {
    const f = join(PICS, 'icons', r.request().url().split('/').pop());
    return existsSync(f) ? r.fulfill({ contentType: 'image/svg+xml', body: readFileSync(f) }) : r.abort();
  });
  await page.goto(url);
  await page.addStyleTag({ content: `main { max-inline-size: ${CONTAINER[width]}px !important; } body { padding-inline: 0 !important; }` });
  await page.waitForFunction(() => document.querySelectorAll('.acom-merch-card-item .acom-price-group .price').length === 4);
  // Lazy icons below the fold never load on their own: load them all, then wait (5 s at most).
  await page.evaluate(() => Promise.race([
    Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }); })),
    new Promise((r) => { setTimeout(r, 5000); }),
  ]));
  await page.evaluate(() => document.fonts.ready);
  const ours = await page.evaluate((pieces) => {
    const card = [...document.querySelectorAll('.acom-merch-card-item')].find((c) => c.querySelector('h3')?.textContent === 'Photoshop');
    const o = card.getBoundingClientRect();
    return Object.fromEntries(pieces.map(([name, , sel]) => {
      const el = sel === '.acom-merch-card-item' ? card : card.querySelector(sel);
      if (!el) return [name, null];
      const b = el.getBoundingClientRect();
      return [name, [b.x - o.x, b.y - o.y, b.width, b.height].map((v) => Math.round(v * 10) / 10)];
    }));
  }, PIECES.map(([n, , s]) => [n, null, s]));
  const layers = design(width);
  const rows = [];
  let prevD = null, prevO = null;
  for (const [name, layer, , fields] of PIECES) {
    const d = layers.find((n) => (layer instanceof RegExp ? layer.test(n.name) : n.name === layer))?.box;
    const o = ours[name];
    if (!d || !o) { rows.push({ name, missing: !d ? 'design' : 'ours' }); continue; }
    const diff = {};
    if (fields.includes('x')) diff.x = o[0] - d[0];
    if (fields.includes('y')) diff.y = o[1] - d[1];
    if (fields.includes('w')) diff.w = o[2] - d[2];
    if (fields.includes('h')) diff.h = o[3] - d[3];
    if (fields.includes('g') && prevD && prevO) diff.g = (o[1] - (prevO[1] + prevO[3])) - (d[1] - (prevD[1] + prevD[3]));
    const off = Object.entries(diff).filter(([, v]) => Math.abs(v) > 1);
    const known = off.map(([k, v]) => pin.keep(width, `${name} ${k}`, v, KNOWN.find((x) => x.piece === name && (!x.field || x.field === k) && (!x.at || x.at.includes(width))))).filter(Boolean);
    const status = !off.length ? 'match' : known.length === off.length ? 'KNOWN' : 'OFF';
    if (status === 'OFF') unnamed++;
    rows.push({ name, design: d, ours: o, diff, status, why: [...new Set(known.map((k) => k.why))] });
    // The gap is measured from the last piece in the card's vertical flow (not from a button or an icon inside it).
    if (fields.includes('g') || name === 'app icon') { prevD = d; prevO = o; }
  }
  out.widths[width] = rows;
  const m = rows.filter((r) => r.status === 'match').length;
  console.log(`\n${width}: ${m} of ${rows.length} pieces within 1 px`);
  for (const r of rows.filter((x) => x.status !== 'match')) console.log(`  ${r.status ?? 'MISSING'} ${r.name}${r.missing ? ` (no ${r.missing} piece)` : `: ${Object.entries(r.diff).filter(([, v]) => Math.abs(v) > 1).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}`).join(', ')}  design ${JSON.stringify(r.design)} ours ${JSON.stringify(r.ours)}`}${r.why?.length ? `\n      ${r.why.join('; ')}` : ''}`);
  if (SHOTS) {
    const el = page.locator('.acom-merch-card-item').filter({ hasText: 'Photoshop' }).first();
    await el.screenshot({ path: join(PICS, `overlay-${width}.png`) });
  }
  await page.close();
}
await browser.close();
server.close();
mkdirSync(join(PKG, 'generated/overlays'), { recursive: true });
writeFileSync(join(PKG, 'generated/overlays/merch-card.json'), `${JSON.stringify(out, null, 1)}\n`);
console.log(unnamed ? `\n${unnamed} difference(s) nobody has named.` : '\nEvery piece matches the design within 1 px or is named KNOWN.');
pin.done();
process.exit(unnamed ? 1 : 0);

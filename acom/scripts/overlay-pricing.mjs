#!/usr/bin/env node
// The Pricing filter bar against the design, piece by piece: "Plans — A.com", section "Pricing"
// (contracts/acom/pricing/pricing.figma.evidence.json, kept local, not in git) at its frame widths
// 375, 1024, 1280 and 2560, against ours (generated/blocks/pricing, built with buildBar()) given the
// design's own words: the pills and the trigger label as the design draws them, so a width compares
// boxes, not copy. The page around the bar is adobe.com's (the collection's container: 5/6 of the
// page, at most 1600, 24 px sides on phones). Every piece is measured from the bar's top-left (the
// design's "Frame 2147230287" content box), so the container's padding, measured elsewhere, doesn't
// move every number. Within 1 px is a match; a difference the contract names is KNOWN, with its reason.
//   node scripts/overlay-pricing.mjs [--shots]
// Writes generated/overlays/pricing.json; --shots: test-assets/pricing/overlay-<width>.png (ours, the
// bar's section at the design frame's width).
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pins } from './overlay-pins.mjs';
const pin = pins('pricing');

const PKG = fileURLToPath(new URL('../', import.meta.url));
const EVIDENCE = join(PKG, 'contracts/acom/pricing/pricing.figma.evidence.json');
if (!existsSync(EVIDENCE)) {
  // Kept local, not in git (the design shows labels not yet live): a fresh copy skips this check.
  console.log('skip: no design evidence here. To read it: node scripts/read-figma-block.mjs --slug=pricing (FIGMA_ACCESS_TOKEN in the repo .env).');
  process.exit(0);
}
const ev = JSON.parse(readFileSync(EVIDENCE, 'utf8'));
const SHOTS = process.argv.includes('--shots');
// Evidence key → the design frame's width (blocks.mjs: the lg frame is 1280, the xl frame 2560).
const FRAMES = { 375: 375, 1024: 1024, 1440: 1280, 1920: 2560 };

// [piece, find it in the design, find it in ours, fields]. x and y from the bar's top-left; g is the
// gap from the piece before it in the row (pills: Figma rounds each pill's width to a whole pixel, so
// x alone would add the roundings up along the row); c is the center (the row is centered when stacked).
const PIECES = [
  ['pill row', (d) => d.row, 'row', 'cyw'],
  ['trigger', (d) => d.trigger, '.acom-filter-pill-trigger', 'xywh'],
  ['trigger icon', (d) => d.triggerIcon, '.acom-filter-pill-trigger .acom-pricing-icon', 'yw'],
  ['pill 1', (d) => d.pills[0], 'pill:0', 'gywh'],
  ['pill 2', (d) => d.pills[1], 'pill:1', 'gywh'],
  ['pill 3', (d) => d.pills[2], 'pill:2', 'gywh'],
  ['pill 4', (d) => d.pills[3], 'pill:3', 'gywh'],
  ['search', (d) => d.search, '.acom-search-field', 'xywh'],
  ['search icon', (d) => d.searchIcon, '.acom-search-field .acom-pricing-icon', 'ryw'],
  // Phones only (the row overflows there): the end edge's fade and its chevron.
  ['edge fade', (d) => d.fade, 'fade', 'xw'],
  ['edge chevron', (d) => d.chevron, 'chevron', 'xyw'],
];

// Differences the contract or the content explains. Each: where it applies, and why.
const KNOWN = [
  { piece: 'trigger', field: 'x', at: [1024], why: 'follows the pill row, which is centered at 1024 and matches the design\'s center within 1 px (see "pill row"); the row is 2.5 px narrower than Figma\'s whole-pixel pills.' },
  { piece: 'pill row', field: 'w', at: [375, 1024, 1280, 2560], why: 'Figma rounds: each pill hugs its label to a whole pixel (101, not 100.6), so the five add up to 2.6 px. Each pill matches its own width and gap within 1 px.' },
  { piece: 'pill row', field: 'c', at: [375, 1280, 2560], why: 'half of the rounding above: the row starts where the design\'s does and ends 2.6 px sooner.' },
  { piece: 'edge fade', field: 'x', at: [375], why: 'the design\'s fade hangs 2 px past its 375 frame (309 + 68 = 377); ours ends at the screen\'s edge.' },
  { piece: 'edge chevron', field: 'x', at: [375], why: 'follows the fade: 24 in from its outer edge in both.' },
  { piece: 'search', field: 'x', at: [2560], why: 'd-pb-1920-frame (open, Plans designer): the 2560 frame lays content 1920 wide; adobe.com caps the collection at 1600, so the bar is 1600 and the search, at its right edge, starts 240 px sooner. Recommend: no-go, keep 1600.' },
  { piece: 'search', field: 'w', at: [2560], why: 'd-pb-1920-frame: the search is one card wide; a card is a quarter of 1600, not of 1920 (394, not 474).' },
  { piece: 'search', field: 'w', at: [1280], why: 'd-pb-1280-columns (open, Plans designer): the design draws four cards at 1280, so the search is 261; adobe.com shows three there (Milo switches to four at 1440 on purpose), so ours is a third: 350. Recommend: no-go, keep three.' },
  { piece: 'search', field: 'x', at: [1280], why: 'd-pb-1280-columns: follows the search width (the search ends at the bar\'s right edge in both).' },
];

// The look of each kind of piece: the design's values (pricing.figma.evidence.json, lg frame) against
// our computed style. Colors are compared as drawn on white; a difference the defs name is KNOWN.
const LOOKS = [
  ['trigger', '.acom-filter-pill-trigger', { bg: '#000000', color: '#ffffff', border: '1px #000000', font: '700 14px/18px', round: true }],
  ['selected pill', 'pill:0', { bg: '#000000', color: '#ffffff', border: '1px #000000', font: '700 14px/18px', round: true }],
  ['unselected pill', 'pill:2', { bg: '#f5f5f5', color: '#000000', font: '700 14px/18px', round: true }],
  ['search', '.acom-search-field', { bg: '#f8f8f8', border: '1px #dadada', round: true }],
  // Type on the input: Chrome's own stylesheet fixes ::placeholder's line height, whatever ours says.
  ['search text', '.acom-search-field-input', { font: '400 14px/18px' }],
  ['placeholder', '.acom-search-field-input::placeholder', { color: '#5c5c5c' }],
];
const LOOK_KNOWN = {
  'unselected pill bg': 'd-pb-unselected: Spectrum gray-75 (#f3f3f3) for the design\'s 4% black (#f5f5f5 on white); 2 steps of 255, one Spectrum token instead of a transparent literal.',
  'placeholder color': 'd-pb-placeholder: Spectrum\'s subdued content (gray-700) for the design\'s 64% black.',
};

// The design's pieces, from the frame that holds the bar.
const designPieces = (key) => {
  const sec = ev.widths[key].section;
  const all = [];
  const walk = (n) => { if (n.hidden) return; all.push(n); (n.children ?? []).forEach(walk); };
  walk(sec);
  const barFrame = all.find((n) => n.name === 'Frame 2147230287');
  const [pt, , , pl] = barFrame.layout.padding;
  const origin = [barFrame.x + pl, barFrame.y + pt];
  const list = all.find((n) => n.name === 'Filter List');
  const trigger = list.children.find((n) => n.name === 'Nav Filter' && !n.hidden);
  const pillsFrame = list.children.find((n) => n.name === 'Frame 2087328058');
  const pills = pillsFrame.children.filter((n) => n.name === 'Nav Filter' && !n.hidden);
  const search = barFrame.children.find((n) => n.name === 'Nav Filter' && !n.hidden);
  const text = (n) => (n.children ?? []).map((c) => (typeof c.text === 'string' ? c.text : c.text?.characters ?? '')).join('');
  const box = (n) => n && [n.x - origin[0], n.y - origin[1], n.w, n.h];
  const last = pills[pills.length - 1];
  const fade = all.find((n) => n.name === 'Frame 2087327800');
  return {
    fade: box(fade),
    chevron: box(fade?.children.find((c) => /Chevron/.test(c.name))),
    row: [trigger.x - origin[0], trigger.y - origin[1], last.x + last.w - trigger.x, trigger.h],
    words: { trigger: text(trigger), pills: pills.map(text) },
    trigger: box(trigger),
    triggerIcon: box(trigger.children.find((c) => /Icon/.test(c.name))),
    pills: pills.map(box),
    search: box(search),
    searchIcon: box(search.children.find((c) => /Icon/.test(c.name))),
    selected: pills.map((p) => /knockout/.test(p.fills?.[0]?.variable ?? '')),
  };
};

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.otf': 'font/otf' };
const server = createServer((req, res) => {
  const path = decodeURIComponent(req.url.split('?')[0]);
  if (path === '/overlay.html') {
    res.writeHead(200, { 'content-type': 'text/html' }).end(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<link rel="stylesheet" href="/milo/tokens.css"><link rel="stylesheet" href="/milo/styles/acom-shared.css">
<link rel="stylesheet" href="/generated/blocks/pricing/pricing.tokens.css"><link rel="stylesheet" href="/generated/blocks/pricing/pricing.css">
<style>body{margin:0}.pricing-section{padding:0 max(8.333%, (100% - 1600px) / 2)}@media (max-width:599px){.pricing-section{padding-inline:24px}}</style>
</head><body><main><div class="pricing-section"></div></main></body></html>`);
    return;
  }
  const file = join(PKG, normalize(path));
  if (!file.startsWith(PKG) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => { server.listen(0, r); });
const base = `http://localhost:${server.address().port}`;
const browser = await chromium.launch();
const out = { read: new Date().toISOString(), widths: {} };
const PICS = join(PKG, 'test-assets/pricing');
mkdirSync(PICS, { recursive: true });
let unnamed = 0;

for (const [key, width] of Object.entries(FRAMES)) {
  const d = designPieces(key);
  const page = await browser.newPage({ viewport: { width, height: 600 } });
  await page.goto(`${base}/overlay.html`);
  // The design's words: one category pill (Featured, as the page shows with category-off-for) and
  // the customer types, the first of each selected as drawn.
  const groups = [
    { title: 'Category', deeplink: 'filter', category: true, options: [{ value: 'featured', label: d.words.pills[0] }] },
    { title: 'Customer Type', deeplink: 'pricing', options: d.words.pills.slice(1).map((label, i) => ({ value: `t${i}`, label })) },
  ];
  await page.evaluate(async ({ groups, trigger }) => {
    const { buildBar } = await import('/generated/blocks/pricing/pricing.js');
    const bar = buildBar(groups, { searchText: 'Search', allFilters: trigger });
    document.querySelector('.pricing-section').append(bar.root);
    for (const g of bar.root.querySelectorAll('[role=radiogroup]')) g.querySelector('input').checked = true;
  }, { groups, trigger: d.words.trigger || 'All Filters (2)' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300); // the edge fades turn on from a ResizeObserver, a frame later
  const ours = await page.evaluate((pieces) => {
    const bar = document.querySelector('.acom-pricing-bar');
    const o = bar.getBoundingClientRect();
    const pills = [...bar.querySelectorAll('label.acom-filter-pill')].filter((l) => l.offsetWidth);
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [b.x - o.x, b.y - o.y, b.width, b.height].map((v) => Math.round(v * 10) / 10); };
    const all = Object.fromEntries(pieces.map(([name, sel]) => [name, ['row', 'fade', 'chevron'].includes(sel) ? null : r(sel.startsWith('pill:') ? pills[+sel.slice(5)] : bar.querySelector(sel))]));
    // The end edge is the start edge's button mirrored; its chevron is the ::after, 20 wide, placed
    // from the button's outer edge.
    const next = bar.querySelector('.acom-pricing-edge-next[data-active]');
    if (next) {
      const f = r(next); const after = getComputedStyle(next, '::after');
      all['edge fade'] = f;
      all['edge chevron'] = [f[0] + f[2] - parseFloat(after.insetInlineStart) - 20, f[1] + (f[3] - 20) / 2, 20, 20];
    }
    const t = all.trigger; const l = r(pills[pills.length - 1]);
    all['pill row'] = [t[0], t[1], Math.round((l[0] + l[2] - t[0]) * 10) / 10, t[3]];
    return all;
  }, PIECES.map(([n, , s]) => [n, s]));
  const look = await page.evaluate((list) => {
    const bar = document.querySelector('.acom-pricing-bar');
    const pills = [...bar.querySelectorAll('label.acom-filter-pill')].filter((l) => l.offsetWidth);
    const hex = (c) => { const m = c.match(/[\d.]+/g).map(Number); const a = m[3] ?? 1; return `#${m.slice(0, 3).map((v) => Math.round(v * a + 255 * (1 - a)).toString(16).padStart(2, '0')).join('')}`; };
    return Object.fromEntries(list.map(([name, sel]) => {
      const [q, pe] = sel.split('::');
      const el = q.startsWith('pill:') ? pills[+q.slice(5)] : bar.querySelector(q);
      const c = getComputedStyle(el, pe ? `::${pe}` : null);
      return [name, { bg: hex(c.backgroundColor), color: hex(c.color), border: `${c.borderTopWidth} ${hex(c.borderTopColor)}`, font: `${c.fontWeight} ${c.fontSize}/${c.lineHeight}`, round: parseFloat(c.borderTopLeftRadius) >= el.offsetHeight / 2, clearBorder: c.borderTopStyle === 'solid' && /rgba\(0, 0, 0, 0\)/.test(c.borderTopColor) ? c.borderTopWidth : null }];
    }));
  }, LOOKS.map(([n, sel]) => [n, sel]));
  const looks = [];
  for (const [name, , want] of LOOKS) {
    for (const [k, v] of Object.entries(want)) {
      const got = look[name][k];
      if (got === v) continue;
      // The stroke as ours draws it: a transparent border of the design's width, which shows the fill
      // under it (so it reads as a stroke the fill's color) and is the pill's edge with forced colors.
      if (k === 'border' && look[name].clearBorder === v.split(' ')[0] && look[name].bg === v.split(' ')[1]) continue;
      const why = pin.keep(width, `look ${name} ${k}`, String(got), LOOK_KNOWN[`${name} ${k}`]);
      if (!why) unnamed++;
      looks.push({ name, field: k, design: v, ours: got, status: why ? 'KNOWN' : 'OFF', why });
    }
  }
  const rows = [];
  let prevD = null, prevO = null;
  for (const [name, pick, , fields] of PIECES) {
    const db = pick(d);
    const o = ours[name];
    if (!db && !o) continue; // drawn by neither at this width (the edge fades: phones only)
    if (!db || !o) { rows.push({ name, missing: !db ? 'design' : 'ours' }); unnamed++; continue; }
    const diff = {};
    const round = (v) => Math.round(v * 10) / 10;
    [...'xywh'].forEach((f, i) => { if (fields.includes(f)) diff[f] = round(o[i] - db[i]); });
    if (fields.includes('c')) diff.c = round((o[0] + o[2] / 2) - (db[0] + db[2] / 2));
    // r: the inset from the parent's right edge (the search icon sits at the field's end).
    if (fields.includes('r')) diff.r = round((ours.search[0] + ours.search[2] - o[0] - o[2]) - (d.search[0] + d.search[2] - db[0] - db[2]));
    if (fields.includes('g')) {
      const [pd, po] = name === 'pill 1' ? [d.trigger, ours.trigger] : [prevD, prevO];
      diff.g = round((o[0] - po[0] - po[2]) - (db[0] - pd[0] - pd[2]));
      prevD = db; prevO = o;
    }
    const off = Object.entries(diff).filter(([, v]) => Math.abs(v) > 1);
    const match = (p) => (p instanceof RegExp ? p.test(name) : p === name);
    const known = off.map(([k, v]) => pin.keep(width, `${name} ${k}`, v, KNOWN.find((x) => match(x.piece) && x.field === k && x.at.includes(width)))).filter(Boolean);
    const status = !off.length ? 'match' : known.length === off.length ? 'KNOWN' : 'OFF';
    if (status === 'OFF') unnamed++;
    rows.push({ name, design: db.map((v) => Math.round(v * 10) / 10), ours: o, diff, status, why: [...new Set(known.map((k) => k.why))] });
  }
  out.widths[width] = { boxes: rows, looks };
  const m = rows.filter((x) => x.status === 'match').length;
  console.log(`\n${width}: ${m} of ${rows.length} pieces within 1 px; looks: ${LOOKS.length} pieces, ${looks.length ? looks.map((l) => `${l.status} ${l.name} ${l.field} (design ${l.design}, ours ${l.ours})`).join('; ') : 'all as drawn'}`);
  for (const l of looks.filter((x) => x.why)) console.log(`      ${l.why}`);
  for (const x of rows.filter((y) => y.status !== 'match')) console.log(`  ${x.status ?? 'MISSING'} ${x.name}${x.missing ? ` (no ${x.missing} piece)` : `: ${Object.entries(x.diff).filter(([, v]) => Math.abs(v) > 1).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(', ')}  design ${JSON.stringify(x.design)} ours ${JSON.stringify(x.ours)}`}${x.why?.length ? `\n      ${x.why.join('\n      ')}` : ''}`);
  if (SHOTS) await page.locator('.pricing-section').screenshot({ path: join(PICS, `overlay-${width}.png`) });
  await page.close();
}
await browser.close();
server.close();
mkdirSync(join(PKG, 'generated/overlays'), { recursive: true });
writeFileSync(join(PKG, 'generated/overlays/pricing.json'), `${JSON.stringify(out, null, 1)}\n`);
console.log(unnamed ? `\n${unnamed} difference(s) nobody has named.` : '\nEvery piece matches the design within 1 px or is named KNOWN.');
pin.done();
process.exit(unnamed ? 1 : 0);

#!/usr/bin/env node
// CC Pro plans' tabs (C2-22) against the design and against Milo's own tabs, at 1920, 1440, 1024, 375.
// Design: contracts/acom/tabs/tabs.figma.evidence.json (Plans — A.com, ↳ December 2026 Updates;
// the design draws Design selected, so both arms open with ?filter=design).
// Ours: harness/milo/tabs.html (tabs swapped). Milo: tabs-milo.html.
// Measured: each tab's words (center from the screen's center, width, size, line, tone), the gap
// from the tabs to the set below, and that set: the radio pill (center, size, corners, where its label,
// circles and option words start inside it) or, below 768, the picker field (left, size, corners,
// where its label starts). Within 1px; tone within 8 (one gray, color and opacity together).
// The panels hold a paragraph where the live page has merch cards: nothing here sits below them.
//   node scripts/overlay-tabs.mjs [--pin]
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';
import { pins } from './overlay-pins.mjs';

const pin = pins('tabs');
const PKG = fileURLToPath(new URL('../', import.meta.url));
const PORT = 6081;
const WIDTHS = [1920, 1440, 1024, 375];
const EVIDENCE = JSON.parse(readFileSync(`${PKG}contracts/acom/tabs/tabs.figma.evidence.json`, 'utf8'));

// Differences decided on purpose, with where each is recorded.
const KNOWN = [
  [/^(Photo|Design|Video) (cx|w) vs design$/, "Figma sizes a text box to whole pixels around the words; the words render 1-2px narrower, ours and Milo's alike (the same words as Milo's within 1px)", () => true],
  [/^radio pill w vs design$/, "the page's copy is 'Businesses', the design's 'Business' (about 10 wider); the author's copy wins", () => true],
  [/^(circle [23] x|option [23] words x) vs design$/, "follow the option words before them: Figma's text boxes are whole-pixel boxes 1-2px wider than the words", () => true],
  [/^(Photo|Design|Video) cx vs Milo$/, "phones: the design centers the tabs (CPro Plans 375); Milo starts them at the left", (w) => w < 768],
  [/^dark .+ w vs design$/, "Figma sizes a text box to whole pixels around the words; the words render 1-2px narrower", () => true],
  [/^dark .+ cx vs design$/, "follow the widths before them (whole-pixel text boxes)", (w) => w >= 768],
  [/^dark .+ cx vs design$/, "phones: the row is 354 in a 327 column; the design starts it at the column's edge and runs 3px off screen, ours centers it on screen (d-tabs-dark-phone, ask)", (w) => w < 768],
  [/^dark tabs below the heading vs design$/, "the heading section's spacing (rich-content spacing-xs-bottom), as Milo's: 24 at 1024 and on phones, the design 32 and 16 (d-tabs-dark-phone, ask)", (w) => w < 1280],
  [/^picker h vs Milo$/, "the design's field is 40 tall (Segmentation-Tab-Dropdown); Milo's 36", (w) => w < 768],
];
const known = (key, width) => KNOWN.find(([re, , when]) => re.test(key) && when(width))?.[1] ?? null;

const tone = ([r, g, b], a) => { const v = (r + g + b) / 3; const ground = v > 127 ? 0 : 255; return Math.round(ground + (v - ground) * a); };

function design(width) {
  const w = EVIDENCE.widths[width];
  const c = w.control;
  const out = {
    tabs: w.labels.map((l) => ({ cx: l.cx, w: l.w, size: l.size, line: l.line, tone: tone(l.rgb, l.opacity) })),
    gap: c.gapAbove,
    control: { kind: c.kind, w: c.w, h: c.h, radius: c.radius === 999 ? 'pill' : c.radius },
  };
  if (c.kind === 'radio') {
    out.control.cx = c.cx;
    out.control.label = c.texts[0].dx;
    out.control.circles = c.circles.map((x) => x.dx);
    out.control.circleY = c.circles[0].dy;
    out.control.words = c.texts.slice(1).map((t) => t.dx);
    out.control.labelTone = tone(c.texts[0].rgb, c.texts[0].opacity);
  } else {
    out.control.left = c.x;
    out.control.label = c.texts[0].dx;
    out.control.labelTone = tone(c.texts[0].rgb, c.texts[0].opacity);
  }
  return out;
}

async function measure(browser, page, width) {
  const phone = width < 768;
  const p = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  await p.goto(`http://localhost:${PORT}/${page}?filter=design`);
  await p.locator('#tabs-segment-design[data-block-status="loaded"]').waitFor({ state: 'attached' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  const r = await p.evaluate((phone) => {
    const textBox = (el) => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect(); };
    const seen = (el) => {
      const cs = getComputedStyle(el);
      let a = 1; for (let e = el; e; e = e.parentElement) a *= Number(getComputedStyle(e).opacity);
      const [r, g, b, ca = 1] = cs.color.match(/[\d.]+/g).map(Number);
      return { rgb: [r, g, b], alpha: a * ca, size: parseFloat(cs.fontSize), line: parseFloat(cs.lineHeight) };
    };
    const outer = document.querySelector('#tabs-filter');
    const tabs = [...outer.querySelectorAll('[role=tab]')].filter((t) => t.closest('.tabs') === outer);
    const words = tabs.map((t) => t.querySelector('span') ?? t);
    const list = outer.querySelector('[role=tablist]').getBoundingClientRect();
    const set = document.querySelector('#tabs-segment-design');
    const pill = phone
      ? set.querySelector('.s2a-picker, .tab-dropdown-trigger')
      : set.querySelector('.s2a-radio-group, [role=radiogroup] .tab-list-container');
    const pb = pill.getBoundingClientRect();
    const pcs = getComputedStyle(pill);
    const radius = parseFloat(pcs.borderTopLeftRadius) >= pb.height / 2 ? 'pill' : parseFloat(pcs.borderTopLeftRadius);
    const control = { w: pb.width, h: pb.height, radius };
    const label = set.querySelector(phone ? '.s2a-picker-label, .tab-dropdown-prefix' : '.s2a-radio-group-label, .tab-list-label');
    const lab = seen(label);
    if (phone) {
      Object.assign(control, { left: pb.x, label: textBox(label).x - pb.x });
    } else {
      const circles = [...set.querySelectorAll('input[type=radio]')].filter((i) => i.closest('.tabs') === set);
      const optionWords = [...set.querySelectorAll('.s2a-radio-label, label.tab-button-label')].filter((i) => i.closest('.tabs') === set);
      Object.assign(control, {
        cx: pb.x + pb.width / 2 - innerWidth / 2,
        label: textBox(label).x - pb.x,
        // The circle's 20px control area (the design draws S2's 20px icon): ours is a 16px input with 2 around it.
        circles: circles.map((c) => { const b = c.getBoundingClientRect(); return b.x - pb.x - (20 - b.width) / 2; }),
        circleY: (() => { const b = circles[0].getBoundingClientRect(); return b.y - pb.y - (20 - b.height) / 2; })(),
        words: optionWords.map((w) => textBox(w).x - pb.x),
      });
    }
    return {
      tabs: words.map((w) => { const t = textBox(w); return { cx: t.x + t.width / 2 - innerWidth / 2, w: t.width, ...seen(w) }; }),
      gap: pb.y - list.bottom,
      control: { ...control, labelRgb: lab.rgb, labelAlpha: lab.alpha },
    };
  }, phone);
  for (const t of r.tabs) t.tone = tone(t.rgb, t.alpha);
  r.control.labelTone = tone(r.control.labelRgb, r.control.labelAlpha);
  if (page === 'tabs.html') {
    mkdirSync(`${PKG}test-assets/screenshots`, { recursive: true });
    await p.screenshot({ path: `${PKG}test-assets/screenshots/tabs-cc-pro-${width}.png`, clip: { x: 0, y: 250, width, height: 400 } });
  }
  await p.close();
  return r;
}

const server = await start(PORT);
const browser = await chromium.launch();
const report = {};
let fails = 0, knowns = 0, passes = 0;
for (const width of WIDTHS) {
  const d = design(width);
  const ours = await measure(browser, 'tabs.html', width);
  const milo = await measure(browser, 'tabs-milo.html', width);
  const rows = [];
  const row = (key, against, dv, ov, tol) => {
    if (dv == null && ov == null) return;
    if (dv == null || ov == null) { rows.push({ key: `${key} (vs ${against})`, [against]: dv ?? 'missing', ours: ov ?? 'missing', verdict: 'FAIL' }); return; }
    const same = typeof dv === 'string' || typeof ov === 'string' ? dv === ov : Math.abs(dv - ov) <= tol;
    const off = typeof dv === 'number' && typeof ov === 'number' ? ov - dv : String(ov);
    const why = same ? null : pin.keep(String(width), `${key} vs ${against}`, off, known(`${key} vs ${against}`, width));
    rows.push({ key: `${key} (vs ${against})`, [against]: typeof dv === 'number' ? +dv.toFixed(1) : dv, ours: typeof ov === 'number' ? +ov.toFixed(1) : ov, verdict: same ? 'ok' : why ? 'KNOWN' : 'FAIL', why });
  };
  for (const [against, ref] of [['design', d], ['Milo', milo]]) {
    ref.tabs.forEach((t, i) => {
      const o = ours.tabs[i];
      const name = ['Photo', 'Design', 'Video'][i];
      for (const k of ['cx', 'w', 'size', 'line']) row(`${name} ${k}`, against, t[k], o?.[k], 1);
      row(`${name} tone`, against, t.tone, o?.tone, 8);
    });
    row('gap below the tabs', against, ref.gap, ours.gap, 1);
    const c = ref.control, o = ours.control;
    for (const k of ['cx', 'left', 'w', 'h', 'label', 'circleY']) row(`${width < 768 ? 'picker' : 'radio pill'} ${k}`, against, c[k], o[k], 1);
    row(`${width < 768 ? 'picker' : 'radio pill'} corners`, against, c.radius, o.radius, 1);
    row(`${width < 768 ? 'picker' : 'radio pill'} label tone`, against, c.labelTone, o.labelTone, 8);
    (c.circles ?? []).forEach((x, i) => row(`circle ${i + 1} x`, against, x, o.circles?.[i], 1));
    (c.words ?? []).forEach((x, i) => row(`option ${i + 1} words x`, against, x, o.words?.[i], 1));
  }
  for (const r of rows) r.verdict === 'ok' ? passes++ : r.verdict === 'KNOWN' ? knowns++ : fails++;
  report[width] = rows;
  const bad = rows.filter((r) => r.verdict !== 'ok');
  console.log(`${width}: ${rows.length - bad.length}/${rows.length} match`);
  for (const r of bad) console.log(`   ${r.verdict.padEnd(5)} ${r.key}: ${r.design != null ? `design ${r.design}` : `Milo ${r.Milo}`}, ours ${r.ours}${r.why ? ` (${r.why})` : ''}`);
}
// The product pages' dark set (Photoshop's "Choose a plan."): our text tabs on black against the design
// (pdp-tabs.figma.evidence.json). Milo draws live's pill there, so against Milo only the set's place
// under the heading is held.
const DARK = JSON.parse(readFileSync(`${PKG}contracts/acom/tabs/pdp-tabs.figma.evidence.json`, 'utf8'));
async function measureDark(page, width) {
  const phone = width < 768;
  const p = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  await p.goto(`http://localhost:${PORT}/${page}`);
  await p.locator('.tabs[data-block-status="loaded"]').waitFor({ state: 'attached' });
  await p.locator('.rich-content[data-block-status="loaded"]').waitFor({ state: 'attached' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const textBox = (el) => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect(); };
    const h = document.querySelector('#choose-a-plan').getBoundingClientRect();
    const set = document.querySelector('.tabs');
    const list = set.querySelector('.acom-tabs-control [role=tablist], .tab-list-container, [role=tablist]').getBoundingClientRect();
    const tabs = [...set.querySelectorAll('.acom-tabs-control [role=tab]')].map((t) => {
      const w = t.querySelector('.s2a-tabs-label'); const b = t.getBoundingClientRect(); const tb = textBox(w);
      const cs = getComputedStyle(t); const [r, g, bl, ca = 1] = cs.color.match(/[\d.]+/g).map(Number);
      return { cx: tb.x + tb.width / 2 - innerWidth / 2, w: tb.width, left: b.left, right: b.right, top: b.top, size: parseFloat(cs.fontSize), line: parseFloat(cs.lineHeight), rgb: [r, g, bl], alpha: ca * Number(getComputedStyle(w).opacity), indicator: t.getAttribute('aria-selected') === 'true' ? cs.borderBottomColor : null };
    });
    // What shows behind the tabs: the first painted background under the gap between the first two
    // (Milo paints a section's color on a layer of its own, not on an ancestor).
    const gx = tabs.length > 1 ? (tabs[0].right + tabs[1].left) / 2 : list.left - 4;
    const gy = (tabs[0]?.top ?? list.top) + 10;
    const under = document.elementsFromPoint(gx, gy).find((e) => getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)');
    const ground = under ? getComputedStyle(under).backgroundColor : 'none';
    // Behind the heading too: Milo's page styles fill every .dark block with #131313.
    // The heading's own blocks first (a fill there covers the section), then the section's layer.
    const painted = (e) => getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)';
    let hUnder = null;
    for (let e = document.querySelector('#choose-a-plan'); e && !e.classList.contains('section'); e = e.parentElement) if (painted(e)) { hUnder = e; break; }
    hUnder ??= document.elementsFromPoint(h.left - 8, h.top + h.height / 2).find(painted);
    const headingGround = hUnder ? getComputedStyle(hUnder).backgroundColor : 'none';
    return { below: (tabs[0]?.top ?? list.top) - h.bottom, ground, headingGround, tabs };
  });
  // The open panel's first card is what paints at its center (a section's background layer once
  // covered the cards in ours).
  const card = p.locator('[role=tabpanel]:not([hidden]) merch-card').first();
  await card.scrollIntoViewIfNeeded();
  r.cardShows = await card.evaluate((c) => { const b = c.getBoundingClientRect(); const top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !!top && c.contains(top); });
  for (const t of r.tabs) t.tone = tone(t.rgb, t.alpha);
  if (page === 'tabs-dark.html') await p.screenshot({ path: `${PKG}test-assets/screenshots/tabs-pdp-${width}.png`, clip: { x: 0, y: 0, width, height: 600 } });
  await p.close();
  return r;
}
for (const width of WIDTHS) {
  const dw = DARK.widths[width];
  const ours = await measureDark('tabs-dark.html', width);
  const milo = await measureDark('tabs-dark-milo.html', width);
  const rows = [];
  const row = (key, against, dv, ov, tol) => {
    if (dv == null || ov == null) { rows.push({ key: `${key} (vs ${against})`, [against]: dv ?? 'missing', ours: ov ?? 'missing', verdict: 'FAIL' }); return; }
    const same = typeof dv !== 'number' ? dv === ov : Math.abs(dv - ov) <= tol;
    const why = same ? null : pin.keep(`dark ${width}`, `${key} vs ${against}`, typeof dv === 'number' ? ov - dv : String(ov), known(`dark ${key} vs ${against}`, width));
    rows.push({ key: `${key} (vs ${against})`, [against]: typeof dv === 'number' ? +dv.toFixed(1) : dv, ours: typeof ov === 'number' ? +ov.toFixed(1) : ov, verdict: same ? 'ok' : why ? 'KNOWN' : 'FAIL', why });
  };
  dw.tabs.forEach((t, i) => {
    const o = ours.tabs[i]; const name = t.text;
    row(`${name} cx`, 'design', t.words.cx, o?.cx, 1);
    row(`${name} w`, 'design', t.words.w, o?.w, 1);
    row(`${name} size`, 'design', t.size, o?.size, 0.5);
    row(`${name} line`, 'design', t.line, o?.line, 0.5);
    row(`${name} tone`, 'design', tone(t.rgb, t.opacity), o?.tone, 8);
    if (t.indicator) row(`${name} underline`, 'design', `rgb(${t.indicator.rgb.join(', ')})`, o?.indicator, 0);
    if (i) { const p = dw.tabs[i - 1]; row(`gap before ${name}`, 'design', (t.cx - t.w / 2) - (p.cx + p.w / 2), o && ours.tabs[i - 1] ? o.left - ours.tabs[i - 1].right : null, 1); }
  });
  row('ground behind the tabs', 'design', `rgb(${dw.frame.background.rgb.join(', ')})`, ours.ground, 0);
  row('ground behind the heading', 'design', `rgb(${dw.frame.background.rgb.join(', ')})`, ours.headingGround, 0);
  row('the open panel\'s first card shows', 'Milo', milo.cardShows, ours.cardShows, 0);
  row('tabs below the heading', 'design', dw.group.gapBelowHeading, ours.below, 1);
  row('tabs below the heading', 'Milo', milo.below, ours.below, 1);
  for (const r of rows) r.verdict === 'ok' ? passes++ : r.verdict === 'KNOWN' ? knowns++ : fails++;
  report[`dark ${width}`] = rows;
  const bad = rows.filter((r) => r.verdict !== 'ok');
  console.log(`dark ${width}: ${rows.length - bad.length}/${rows.length} match`);
  for (const r of bad) console.log(`   ${r.verdict.padEnd(5)} ${r.key}: ${r.design != null ? `design ${r.design}` : `Milo ${r.Milo}`}, ours ${r.ours}${r.why ? ` (${r.why})` : ''}`);
}
await browser.close(); server.close();
mkdirSync(`${PKG}generated/blocks/tabs`, { recursive: true });
writeFileSync(`${PKG}generated/blocks/tabs/tabs.overlay.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(`\n${passes} match, ${knowns} known, ${fails} fail`);
pin.done();
process.exitCode = fails ? 1 : 0;

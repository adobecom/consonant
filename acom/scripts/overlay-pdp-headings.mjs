#!/usr/bin/env node
// The product pages' section headings (rich-content written per screen size, dark, narrow; C2-22)
// against the design and against Milo's own rich-content, at the design's four widths.
// Design: contracts/acom/rich-content/pdp-headings.figma.evidence.json (Photoshop's four headings).
// Ours: harness/milo/pdp-headings.html (rich-content swapped). Milo: pdp-headings-milo.html.
// Positions are from each heading's first line (eyebrow, else heading), x as the center relative
// to the screen's. Tone is the text's color as seen on its section (color and opacity together, one
// gray 0-255), within 8. Sizes within 1px. The design's 1024 is drawn scaled (sizes x0.98), so 1024
// is held against Milo only. Widths are held against Milo only: the design's text boxes are fixed
// boxes, not the line the text makes.
//   node scripts/overlay-pdp-headings.mjs [--pin]
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';
import { pins } from './overlay-pins.mjs';

const pin = pins('rich-content', { name: 'overlay-pins-pdp' });
const PKG = fileURLToPath(new URL('../', import.meta.url));
const PORT = 6077;
const WIDTHS = [1920, 1440, 1024, 375];
const EVIDENCE = JSON.parse(readFileSync(`${PKG}contracts/acom/rich-content/pdp-headings.figma.evidence.json`, 'utf8'));
const IDS = { core: 'transform-images-with-the-app-that-sets-the-standard', firefly: 'the-smartest-photoshop-ever', features: 'explore-whats-new-in-photoshop', plan: 'choose-a-plan' };

// Differences decided on purpose, with where each is recorded.
const KNOWN = [
  [/^firefly eyebrow tone vs design$/, "dark eyebrow: white at 48% as Milo and the design's phones; the design's desktop draws it white (d-rc-dark-eyebrow, ask)", (w) => w >= 1280],
  [/^features eyebrow tone vs design$/, "dark eyebrow: white at 48% as Milo; the design draws this one at 64% (d-rc-dark-eyebrow, ask)", () => true],
  [/^firefly body tone vs design$/, "dark paragraph: white as Milo and the design's desktop; the design's phone draws it at 64% (d-rc-dark-eyebrow, ask)", (w) => w < 768],
  [/^core eyebrow tone vs design$/, "light eyebrow: black at 64% (92), the homepage's and the design's phones; the design's desktop draws #505050 (80) (d-rc-light-tones, ask)", (w) => w >= 1280],
  [/^core body tone vs (design|Milo)$/, "light paragraph: gray-900 (19), the homepage's and the design's 1440 (copy source of truth); Milo and the design's 375 and 1920 draw black (d-rc-light-tones, ask)", () => true],
  [/^(core|firefly) body y vs design$/, "phones: the design puts the paragraph 4 under the heading; ours and Milo 8 (d-rc-phone-gap, ask)", (w) => w < 768],
];
const known = (key, width) => KNOWN.find(([re, , when]) => re.test(key) && when(width))?.[1] ?? null;

// One gray for a color seen on its ground: light text is seen on black, dark text on white.
const tone = ([r, g, b], a) => { const v = (r + g + b) / 3; const ground = v > 127 ? 0 : 255; return Math.round(ground + (v - ground) * a); };

function design(width) {
  const w = EVIDENCE.widths[width];
  const out = {};
  for (const [k, h] of Object.entries(w.headings)) {
    out[k] = {};
    for (const part of ['eyebrow', 'heading', 'body']) {
      const p = h[part];
      out[k][part] = p && { cx: p.align === 'LEFT' && width < 768 ? p.cx - p.w / 2 : p.cx, y: p.y, size: p.size, line: p.line, tone: tone(p.color, p.opacity), left: p.align === 'LEFT' && width < 768 };
    }
  }
  return out;
}

async function measure(browser, page, width) {
  const phone = width < 768;
  const p = await browser.newPage({ viewport: { width, height: 1200 }, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  await p.goto(`http://localhost:${PORT}/${page}`);
  await p.locator('.rich-content[data-block-status="loaded"]').nth(3).waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  const r = await p.evaluate((ids) => {
    const out = {};
    for (const [k, id] of Object.entries(ids)) {
      const heading = document.getElementById(id);
      const rc = heading.closest('.rich-content');
      const ps = [...rc.querySelectorAll('p')].filter((x) => x.textContent.trim());
      const eyebrow = ps.find((x) => x.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING) ?? null;
      const body = ps.find((x) => heading.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING) ?? null;
      const top = (eyebrow ?? heading).getBoundingClientRect().top;
      const sec = rc.closest('.section').getBoundingClientRect();
      const box = (el) => {
        if (!el) return null;
        const b = el.getBoundingClientRect(); const cs = getComputedStyle(el);
        const range = document.createRange(); range.selectNodeContents(el); const t = range.getBoundingClientRect();
        const [r, g, bl, a = 1] = cs.color.match(/[\d.]+/g).map(Number);
        return { cx: t.x + t.width / 2 - innerWidth / 2, left: t.x, y: b.y - top, w: t.width, size: parseFloat(cs.fontSize), line: parseFloat(cs.lineHeight), rgb: [r, g, bl], alpha: a * Number(cs.opacity) };
      };
      out[k] = { eyebrow: box(eyebrow), heading: box(heading), body: box(body), above: top - sec.top };
    }
    return out;
  }, IDS);
  for (const h of Object.values(r)) for (const part of ['eyebrow', 'heading', 'body']) if (h[part]) h[part].tone = tone(h[part].rgb, h[part].alpha);
  if (page === 'pdp-headings.html') {
    mkdirSync(`${PKG}test-assets/screenshots`, { recursive: true });
    await p.screenshot({ path: `${PKG}test-assets/screenshots/rich-content-pdp-headings-${width}.png`, fullPage: true });
  }
  await p.close();
  return r;
}

const server = await start(PORT);
const browser = await chromium.launch();
const report = {};
let fails = 0, knowns = 0, passes = 0;
for (const width of WIDTHS) {
  const d = width === 1024 ? null : design(width);
  const ours = await measure(browser, 'pdp-headings.html', width);
  const milo = await measure(browser, 'pdp-headings-milo.html', width);
  for (const k of Object.keys(IDS)) {
    const rows = [];
    const row = (key, against, dv, ov, tol) => {
      if (dv == null && ov == null) return;
      if (dv == null || ov == null) { rows.push({ key: `${key} (vs ${against})`, [against]: dv ?? 'missing', ours: ov ?? 'missing', verdict: 'FAIL' }); return; }
      const ok = Math.abs(dv - ov) <= tol;
      const why = ok ? null : pin.keep(`${k} ${width}`, `${key} vs ${against}`, ov - dv, known(`${k} ${key} vs ${against}`, width));
      rows.push({ key: `${key} (vs ${against})`, [against]: +dv.toFixed(1), ours: +ov.toFixed(1), verdict: ok ? 'ok' : why ? 'KNOWN' : 'FAIL', why });
    };
    for (const part of ['eyebrow', 'heading', 'body']) {
      const o = ours[k][part], m = milo[k][part];
      // Against the design: on phones the text starts at the column's left edge; above, it is centered.
      if (d) {
        const dp = d[k][part];
        if (dp || o) {
          row(`${part} ${dp?.left ? 'left' : 'cx'}`, 'design', dp ? (dp.left ? dp.cx + width / 2 : dp.cx) : null, o ? (dp?.left ? o.left : o.cx) : null, 1);
          for (const key of ['y', 'size', 'line']) row(`${part} ${key}`, 'design', dp?.[key], o?.[key], 1);
          row(`${part} tone`, 'design', dp?.tone, o?.tone, 8);
        }
      }
      for (const key of ['cx', 'y', 'w', 'size', 'line']) row(`${part} ${key}`, 'Milo', m?.[key], o?.[key], 1);
      row(`${part} tone`, 'Milo', m?.tone, o?.tone, 8);
    }
    row('section above', 'Milo', milo[k].above, ours[k].above, 1);
    for (const r of rows) r.verdict === 'ok' ? passes++ : r.verdict === 'KNOWN' ? knowns++ : fails++;
    report[`${k} ${width}`] = rows;
    const bad = rows.filter((r) => r.verdict !== 'ok');
    console.log(`${k} ${width}: ${rows.length - bad.length}/${rows.length} match`);
    for (const r of bad) console.log(`   ${r.verdict.padEnd(5)} ${r.key}: ${r.design != null ? `design ${r.design}` : `Milo ${r.Milo}`}, ours ${r.ours}${r.why ? ` (${r.why})` : ''}`);
  }
}
await browser.close(); server.close();
writeFileSync(`${PKG}generated/blocks/rich-content/rich-content.pdp-overlay.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(`\n${passes} match, ${knowns} known, ${fails} fail`);
pin.done();
process.exitCode = fails ? 1 : 0;

#!/usr/bin/env node
// Our rich-content section heading against the final design and against Milo's own rich-content,
// at the design's four widths, for both homepage headings (category router, What's New).
// Design: contracts/acom/<slug>/<slug>.figma.evidence.json (the section's first text nodes).
// Ours: harness/milo/<slug>.html (Milo's page, rich-content swapped). Milo: <slug>-milo.html.
// Positions are from the first line's top (eyebrow, else heading), so Milo's section spacing
// doesn't shift every number; that spacing is compared with Milo's directly (same section styles).
// Within 1px is a match. Text that wraps differently is compared by where it starts, not its height.
//   node scripts/overlay-rich-content.mjs
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';
import { pins } from './overlay-pins.mjs';
const pin = pins('rich-content');

const PKG = fileURLToPath(new URL('../', import.meta.url));
const PORT = 6076;
const SLUGS = ['category-router', 'whats-new'];
const WIDTHS = [1920, 1440, 1024, 375];

// Differences decided on purpose, with where each is recorded.
const KNOWN = [
  [/body w|body h|body cx/, "paragraph limit 680, Milo's, for now; the design draws 791 / 736 (d-rc-body-width, C2-9)", () => true],
  [/heading w/, "no heading limit, as Milo; the line breaks where the copy ends, not at the design's 984 box", () => true],
  [/^category-router (heading h|body y)$/, 'at 1024 the design wraps the heading to two lines in a 776 box; ours and Milo fit it on one (774 wide), so the paragraph sits 48 higher', (w) => w >= 768 && w < 1280],
  [/^whats-new body y$/, "phones: the design puts What's New's paragraph 4 under the heading, the category router's 8; ours and Milo use 8 (d-rc-phone-gap, ask)", (w) => w < 768],
  [/eyebrow w/, "the design's eyebrow box fills the column; the text is centered in it (compared by its center)", () => true],
  [/^category-router section above/, "the page panel's top padding, the design's (80 below 1280, shared sheet --acom-panel-padding); Milo's page has no panel rule", () => true],
  [/^whats-new body h$/, 'phones: the design paragraph is older, longer copy ("…and news from Adobe.")', (w) => w < 768],
];
const known = (key, width, slug, d, o) => KNOWN.find(([re, , when]) => re.test(`${slug} ${key}`) && when(width, slug, d, o))?.[1] ?? null;

function design(slug, width) {
  const sec = JSON.parse(readFileSync(`${PKG}contracts/acom/${slug}/${slug}.figma.evidence.json`, 'utf8')).widths[width].section;
  const texts = [];
  const walk = (n) => { if (n.hidden) return; if (n.type === 'TEXT') texts.push(n); (n.children ?? []).forEach(walk); };
  walk(sec);
  const hi = texts.findIndex((t) => t.text.size >= 32);
  const eyebrow = hi > 0 ? texts[hi - 1] : null;
  const [heading, body] = [texts[hi], texts[hi + 1]];
  const top = (eyebrow ?? heading).y;
  // REST reports a style's base size; what each width renders is in <slug>.figma.type.json
  // (two shapes: What's New lists rendered styles, the category router names its parts).
  const typeFile = JSON.parse(readFileSync(`${PKG}contracts/acom/${slug}/${slug}.figma.type.json`, 'utf8'));
  let type;
  if (typeFile.rendered) {
    const rendered = Object.keys(typeFile.rendered[width])
      .map((k) => { const m = /^(.*) ([\d.]+)\/([\d.]+) /.exec(k); return { role: m[1], size: +m[2], line: +m[3] }; });
    type = {
      heading: rendered.find((r) => r.size >= 32 && !/heading-5/.test(r.role)),
      body: rendered.find((r) => /body-lg/.test(r.role)),
      eyebrow: rendered.find((r) => /eyebrow/.test(r.role)),
    };
  } else type = { heading: typeFile[width].heading, body: typeFile[width].body };
  const box = (n, part) => n && ({ cx: n.x + n.w / 2 - sec.w / 2, y: n.y - top, w: n.w, h: n.h, size: type[part]?.size ?? n.text.size, line: type[part]?.line ?? n.text.line, weight: n.text.weight });
  return { eyebrow: box(eyebrow, 'eyebrow'), heading: box(heading, 'heading'), body: box(body, 'body') };
}

async function measure(browser, page, width, ours) {
  const phone = width < 768;
  const p = await browser.newPage({ viewport: { width, height: 1200 }, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  await p.goto(`http://localhost:${PORT}/${page}`);
  await p.locator('.rich-content[data-block-status="loaded"]').first().waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const rc = document.querySelector('.rich-content');
    const heading = rc.querySelector('h1, h2, h3');
    const ps = [...rc.querySelectorAll('p')].filter((x) => x.textContent.trim());
    const eyebrow = ps.find((x) => x.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING) ?? null;
    const body = ps.find((x) => heading.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING);
    const top = (eyebrow ?? heading).getBoundingClientRect().top;
    const sec = rc.closest('.section').getBoundingClientRect();
    const box = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      // Width of the text itself (a line box), not the element's.
      const range = document.createRange(); range.selectNodeContents(el); const t = range.getBoundingClientRect();
      return { cx: t.x + t.width / 2 - innerWidth / 2, y: b.y - top, w: t.width, h: b.height, size: parseFloat(cs.fontSize), line: parseFloat(cs.lineHeight), weight: +cs.fontWeight, color: cs.color, opacity: cs.opacity }; };
    return { eyebrow: box(eyebrow), heading: box(heading), body: box(body), above: top - sec.top, below: sec.bottom - body.getBoundingClientRect().bottom };
  });
  if (ours) await p.screenshot({ path: `${PKG}test-assets/screenshots/rich-content-${page.replace('.html', '')}-${width}.png` });
  await p.close();
  return r;
}

const server = await start(PORT);
const browser = await chromium.launch();
const report = {};
let fails = 0, knowns = 0, passes = 0;
for (const slug of SLUGS) for (const width of WIDTHS) {
  const d = design(slug, width);
  const ours = await measure(browser, `${slug}.html`, width, true);
  const milo = await measure(browser, `${slug}-milo.html`, width, false);
  const rows = [];
  for (const part of ['eyebrow', 'heading', 'body']) {
    if (!d[part] && !ours[part]) continue;
    for (const k of ['cx', 'y', 'w', 'h', 'size', 'line', 'weight']) {
      const dv = d[part]?.[k], ov = ours[part]?.[k];
      if (dv == null || ov == null) { rows.push({ key: `${part} ${k}`, design: dv ?? 'missing', ours: ov ?? 'missing', verdict: 'FAIL' }); continue; }
      const ok = Math.abs(dv - ov) <= 1;
      const why = ok ? null : pin.keep(`${slug} ${width}`, `${part} ${k}`, ov - dv, known(`${part} ${k}`, width, slug, dv, ov));
      rows.push({ key: `${part} ${k}`, design: +dv.toFixed(1), ours: +ov.toFixed(1), milo: milo[part]?.[k] != null ? +milo[part][k].toFixed(1) : null, verdict: ok ? 'ok' : why ? 'KNOWN' : 'FAIL', why });
    }
  }
  // Same section styles as Milo's: the space above and below must match Milo's.
  for (const k of ['above', 'below']) {
    const ok = Math.abs(ours[k] - milo[k]) <= 1;
    const why = ok ? null : pin.keep(`${slug} ${width}`, `section ${k}`, ours[k] - milo[k], known(`section ${k}`, width, slug));
    rows.push({ key: `section ${k} (vs Milo)`, ours: +ours[k].toFixed(1), milo: +milo[k].toFixed(1), verdict: ok ? 'ok' : why ? 'KNOWN' : 'FAIL', why });
  }
  for (const r of rows) r.verdict === 'ok' ? passes++ : r.verdict === 'KNOWN' ? knowns++ : fails++;
  report[`${slug} ${width}`] = rows;
  const bad = rows.filter((r) => r.verdict !== 'ok');
  console.log(`${slug} ${width}: ${rows.length - bad.length}/${rows.length} match`);
  for (const r of bad) console.log(`   ${r.verdict.padEnd(5)} ${r.key}: design ${r.design ?? '-'}, ours ${r.ours}, Milo ${r.milo ?? '-'}${r.why ? ` (${r.why})` : ''}`);
}
await browser.close(); server.close();
writeFileSync(`${PKG}generated/blocks/rich-content/rich-content.overlay.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(`\n${passes} match, ${knowns} known, ${fails} fail`);
pin.done();
process.exitCode = fails ? 1 : 0;

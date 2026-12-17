#!/usr/bin/env node
// Where each piece of our Social Proof sits, against the final design and against Milo's own
// carousel-c2, at the design's four widths.
// The design is read from contracts/acom/social-proof/social-proof.figma.evidence.json
// (scripts/read-figma-block.mjs --slug=social-proof). Ours is harness/milo/social-proof.html and
// Milo's is social-proof-milo.html: the same live content and pictures, motion off, pointer away.
//
// Positions are from the active slide's top-left inside the section, so the page's section spacing
// doesn't shift every number. Within 1px is a match. The quote is compared by where it starts and
// how wide it may run, never by its height (the design's copy can wrap differently); the copy below
// it by the gap above each piece; the copy block by its middle (768 and up: centered in the slide)
// or its bottom (phones: at the slide's foot).
// Also writes each arm's block, cropped to the design section's size, to
// test-assets/screenshots/social-proof/{ours,milo}-<width>.png for the Figma overlay (gitignored).
//   node scripts/overlay-social-proof.mjs
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';
import { pins } from './overlay-pins.mjs';
const pin = pins('social-proof');

const PKG = fileURLToPath(new URL('../', import.meta.url));
const evidence = JSON.parse(readFileSync(`${PKG}contracts/acom/social-proof/social-proof.figma.evidence.json`, 'utf8')).widths;
const SHOTS = `${PKG}test-assets/screenshots/social-proof/`;
mkdirSync(SHOTS, { recursive: true });
const PORT = 6076;
const WIDTHS = [1920, 1440, 1024, 375];

// Differences decided on purpose, with where each is recorded (social-proof defs, decisions/drift).
const KNOWN_DESIGN = [
  [/^copy bottom$/, "phones: the design's slide frame carries 2 px of padding top and bottom (padding [2, 0, 2, 0]), so its button sits 26 above the slide's foot; ours and Milo's 24, the copy's own padding", (w) => w < 768],
  [/^arrow (prev|next) x$/, 'the design puts the arrows 88 outside the slide at 1920 and 68 at 1440 and 1024; ours is 68 everywhere (d-sp-arrow-1920, design)', (w) => w >= 1920],
  [/^(quote|name|title) w$/, 'the design\'s copy column is 532 at 1920, 510 at 1440; ours 510 from 1280 up (d-sp-copy-1920, design)', (w) => w >= 1920],
];
const KNOWN_MILO = [
  [/^slide (x|w|h)$/, "the slide follows the design's margins (124 / 88 / 24, capped at 1480), not Milo's 8.333% (capped at 1600) (d-sp-width, Will)", (w) => w >= 768],
  [/^arrow (prev|next) x$/, "the arrows sit 68 outside the slide, as the design draws them; Milo's sit 32 (40 from 1280) from the page edge", (w) => w >= 768],
  [/^(arrow (prev|next) y|dots [xy])$/, 'the arrows and dots follow the slide (centered on it), whose size differs (d-sp-width)', (w) => w >= 768],
  [/^(quote|name|title|cta) x$/, "the copy starts 80 inside the slide, as the design; Milo's 64 below 1280, and its slide starts elsewhere (d-sp-width)", (w) => w >= 768],
  [/^(quote|name|title) w$/, "the copy column is the design's (510 / 340); Milo's is half the slide less 160, at least 512 (360 tablet)", (w) => w >= 768],
  [/^copy middle$/, 'the copy is centered in the slide, as both are; the slides differ in height (d-sp-width)', (w) => w >= 768],
  [/^cta padding$/, "the button is Spectrum 2's (size l: 24 padding, 14 bold label), Milo's con-button pads 28", () => true],
  [/^name gap$/, 'the design puts the name 8 under the quote (16 on phones); Milo puts it at 8 / 24 from its rich-content spacing', () => true],
  [/^cta gap$/, 'the design puts the button 24 under the title; Milo 36 (its rich-content button spacing)', () => true],
];
const known = (list, key, width) => list.find(([re, , when]) => re.test(key) && when(width))?.[1] ?? null;

const kids = (n) => n.children ?? [];
const all = (n, test, out = []) => { if (n.hidden) return out; if (test(n)) out.push(n); kids(n).forEach((c) => all(c, test, out)); return out; };

/** The design's pieces at one width, from the active slide's top-left. */
export function designPieces(width) {
  const sec = evidence[width].section;
  // The active slide holding the copy (the 1440 frame has a second, empty one named the same).
  const slide = all(sec, (n) => n.type === 'FRAME' && n.name === 'Active Slide' && all(n, (x) => x.type === 'TEXT').length)[0];
  const [quote, name, title, label] = all(slide, (n) => n.type === 'TEXT');
  const cta = all(slide, (n) => n.name === 'CTA')[0] ?? null;
  const box = (n) => n && { x: n.x - slide.x, y: n.y - slide.y, w: n.w, h: n.h, bottom: n.y - slide.y + n.h, right: n.x - slide.x + n.w };
  const arrows = all(sec, (n) => n.type === 'INSTANCE' && n.name === 'Global / Carousel').sort((a, b) => a.x - b.x);
  const dots = all(sec, (n) => n.type === 'ELLIPSE').sort((a, b) => a.x - b.x);
  // Phones: the CTA frame isn't drawn; its label sits 15.5 inside a 40 pill, 24 in (as at the other widths).
  const ctaBox = cta ? box(cta) : { x: label.x - slide.x - 24, y: label.y - slide.y - 15.5, w: label.w + 48, h: 40, bottom: label.y - slide.y + 24.5 };
  return {
    section: { w: sec.w, h: sec.h },
    slide: { x: slide.x, y: slide.y, w: slide.w, h: slide.h },
    quote: box(quote), name: box(name), title: box(title), cta: { ...ctaBox, label: label.w },
    arrows: arrows.map(box), dots: dots.map(box),
  };
}

/** Ours or Milo's, measured in the page: the same pieces by each implementation's classes. */
async function measure(page, arm) {
  return page.evaluate((arm) => {
    const block = document.querySelector('.carousel-c2');
    const r = (el) => el.getBoundingClientRect();
    const slide = arm === 'ours'
      ? block.querySelector('.acom-sp-track').children[1]
      : [...block.querySelectorAll('.carousel-slide')].find((s) => s.classList.contains('active')) ?? block.querySelector('.carousel-slide');
    const s = r(slide);
    const box = (el) => { if (!el) return null; const b = r(el); if (!b.width) return null; return { x: b.x - s.x, y: b.y - s.y, w: b.width, h: b.height, bottom: b.bottom - s.y, right: b.right - s.x }; };
    const quote = slide.querySelector('blockquote :is(h1, h2, h3, h4, h5, h6, p)');
    const strong = slide.querySelector('.acom-sp-name') ?? slide.querySelector('p > strong')?.closest('p');
    const ps = [...slide.querySelectorAll('.rich-content p, .acom-sp-copy p')];
    const title = slide.querySelector('.acom-sp-title') ?? ps.find((p) => !p.querySelector('strong, a') && p.textContent.trim() && !quote.contains(p));
    const cta = slide.querySelector('.acom-sp-cta a') ?? slide.querySelector('a.con-button, .rich-content a');
    const range = document.createRange(); range.selectNodeContents(cta);
    const label = range.getBoundingClientRect().width;
    const arrows = (arm === 'ours' ? [...block.querySelectorAll('.acom-sp-arrow')] : [...block.querySelectorAll('button')].filter((b) => /prev|next/i.test(`${b.className} ${b.getAttribute('aria-label')}`)))
      .map(box).filter(Boolean).sort((a, b) => a.x - b.x);
    const dots = (arm === 'ours' ? [...block.querySelectorAll('.acom-dot-pagination-dot')] : [...block.querySelectorAll('li.slide-indicator')]).map(box).filter(Boolean);
    return { slide: { x: s.x, y: s.y + scrollY, w: s.width, h: s.height }, quote: box(quote), name: box(strong), title: box(title), cta: { ...box(cta), label }, arrows, dots };
  }, arm);
}

const server = await start(PORT);
const browser = await chromium.launch();
const report = {};
let unnamed = 0;
for (const width of WIDTHS) {
  const design = designPieces(width);
  const phone = width < 768;
  const arms = {};
  for (const arm of ['ours', 'milo']) {
    const page = await browser.newPage({ viewport: { width, height: 1200 }, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
    await page.goto(`http://localhost:${PORT}/${arm === 'ours' ? 'social-proof' : 'social-proof-milo'}.html`);
    await page.locator(arm === 'ours' ? '.acom-sp-track' : '.carousel-slide').first().waitFor({ state: 'attached' });
    await page.mouse.move(1, 1);
    await page.evaluate(() => document.querySelector('.carousel-c2').scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(800);
    await page.evaluate(() => Promise.all([...document.querySelectorAll('.carousel-c2 img, .section-background img')].filter((i) => i.checkVisibility()).map((i) => i.decode().catch(() => {}))));
    await page.waitForTimeout(300);
    arms[arm] = await measure(page, arm);
    const top = arms[arm].slide.y; // the section is the row of slides: its top is the slide's
    await page.screenshot({ path: `${SHOTS}${arm}-${width}.png`, fullPage: true, clip: { x: 0, y: top, width, height: Math.round(design.section.h) } });
    await page.close();
  }

  const lines = [];
  for (const [against, ref, list] of [['design', design, KNOWN_DESIGN], ['milo', arms.milo, KNOWN_MILO]]) {
    const o = arms.ours;
    const rows = [];
    const cmp = (key, d, v) => { if (d == null || v == null) return; const off = +(v - d).toFixed(1); rows.push({ key, [against]: +d.toFixed(1), ours: +v.toFixed(1), off, ok: Math.abs(off) <= 1, known: Math.abs(off) <= 1 ? null : pin.keep(width, `${against} ${key}`, off, known(list, key, width)) }); };
    // The slide in the page: x from the page edge, size.
    cmp('slide x', ref.slide.x, o.slide.x);
    cmp('slide w', ref.slide.w, o.slide.w);
    cmp('slide h', ref.slide.h, o.slide.h);
    // The copy, inside the slide.
    for (const p of ['quote', 'name', 'title', 'cta']) cmp(`${p} x`, ref[p]?.x, o[p]?.x);
    cmp('quote w', ref.quote.w, o.quote.w);
    cmp('name gap', ref.name.y - ref.quote.bottom, o.name.y - o.quote.bottom);
    cmp('title gap', ref.title.y - ref.name.bottom, o.title.y - o.name.bottom);
    cmp('cta gap', ref.cta.y - ref.title.bottom, o.cta.y - o.title.bottom);
    cmp('cta h', ref.cta.h, o.cta.h);
    // Copy differs between the design's slides and the live ones: the padding around the label.
    cmp('cta padding', ref.cta.w - ref.cta.label, o.cta.w - o.cta.label);
    if (phone) cmp('copy bottom', ref.slide.h - ref.cta.bottom, o.slide.h - o.cta.bottom);
    else cmp('copy middle', (ref.quote.y + ref.cta.bottom) / 2 - ref.slide.h / 2, (o.quote.y + o.cta.bottom) / 2 - o.slide.h / 2);
    // Arrows and dots, 768 and up; from the slide's top-left (the arrows' x from the page edge).
    if (!phone) {
      ['prev', 'next'].forEach((n, i) => {
        cmp(`arrow ${n} x`, ref.arrows[i] && ref.arrows[i].x + ref.slide.x, o.arrows[i] && o.arrows[i].x + o.slide.x);
        cmp(`arrow ${n} y`, ref.arrows[i]?.y, o.arrows[i]?.y);
      });
      cmp('dots x', ref.dots[0]?.x, o.dots[0]?.x);
      cmp('dots y', ref.dots[0]?.y, o.dots[0]?.y);
      cmp('dot size', ref.dots[0]?.w, o.dots[0]?.w);
      cmp('dot gap', ref.dots[1] && ref.dots[1].x - ref.dots[0].right, o.dots[1] && o.dots[1].x - o.dots[0].right);
    } else {
      cmp('arrows shown', ref.arrows.length, o.arrows.length);
      cmp('dots shown', ref.dots.length, o.dots.length);
    }
    (report[width] ??= {})[against] = rows;
    const off = rows.filter((r) => !r.ok);
    unnamed += off.filter((r) => !r.known).length;
    lines.push(`  ${against.padEnd(6)} ${rows.length - off.length} of ${rows.length} within 1px; ${off.filter((r) => r.known).length} more differ on purpose`);
    for (const w of new Set(off.filter((x) => x.known).map((x) => x.known))) lines.push(`         on purpose: ${w}`);
    for (const r of off.filter((x) => !x.known)) lines.push(`         ${r.key.padEnd(16)} ${against} ${String(r[against]).padStart(7)}  ours ${String(r.ours).padStart(7)}  (${r.off > 0 ? '+' : ''}${r.off})`);
  }
  console.log(`\n${width}:\n${lines.join('\n')}`);
}
await browser.close();
server.close();
writeFileSync(`${SHOTS}overlay.json`, `${JSON.stringify(report, null, 2)}\n`);
console.log(`\n${unnamed ? `${unnamed} difference(s) nobody named` : 'Every difference is within 1px or named.'}`);
pin.done();
process.exitCode = unnamed ? 1 : 0;

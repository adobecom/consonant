#!/usr/bin/env node
// Where each piece of our What's New sits, against the final design, at the design's four widths.
// The design is read from contracts/acom/whats-new/whats-new.figma.evidence.json
// (scripts/read-figma-block.mjs --slug=whats-new); ours is the Milo test page
// (harness/milo/whats-new.html, the live content and media), motion off, pointer away.
//
// Positions are from the eyebrow's top, so the section's top padding (Milo's section spacing)
// doesn't shift every number. Within 1px is a match. The design's cards carry older copy than the
// live page (Acrobat, not Premiere), so text that wraps differently is compared by where it starts
// and by the gap above it, never by its height.
// Also writes our block, cropped to the design section's size, to
// test-assets/screenshots/whats-new/ours-<width>.png for the Figma overlay (gitignored).
//   node scripts/overlay-whats-new.mjs          refuses (exit 1) a difference no rule names, or a named
//                                               one that changed size (more than 1px from its pin)
//   node scripts/overlay-whats-new.mjs --pin    re-record the named differences' sizes, after a
//                                               change made on purpose (src/blocks/whats-new/fixtures/overlay-pins.json)
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const evidence = JSON.parse(readFileSync(`${PKG}contracts/acom/whats-new/whats-new.figma.evidence.json`, 'utf8')).widths;
const SHOTS = `${PKG}test-assets/screenshots/whats-new/`;
mkdirSync(SHOTS, { recursive: true });
const PORT = 6075;
// A named difference is pinned to the size it had when it was named: a rule that excuses a gap
// must not excuse any gap (prove-checks.mjs moved every card 6px and this passed, 2026-12-16).
const PINS_FILE = `${PKG}src/blocks/whats-new/fixtures/overlay-pins.json`;
const PIN = process.argv.includes('--pin');
const pins = PIN ? {} : JSON.parse(readFileSync(PINS_FILE, 'utf8'));
let failed = 0;

// Differences decided on purpose, with where each is recorded.
const KNOWN = [
  [/^body y$/, "phones: the heading is our rich-content now, 8 above the paragraph as Milo and the category router's design; this design draws 4 (d-rc-phone-gap, Will)", (w) => w < 768],
  // The drop-in (C2-6): Milo's sections lay the cards out now, not our block. Open: d-wn-section-layout.
  [/^card \d (media|title|description|link) (x|w|h|right)$/, "Milo's container lays the cards out (1600 / 1200 / 853 wide; the design 1480 / 1192 / 848), so cards sit up to 4 px off at 1440 (d-wn-section-layout: Milo's, owner)", (w) => w >= 768],
  [/^card \d (gap above|media y)$/, "Milo's section spacing sets the gaps between the heading, the featured card and the three cards, not the design's (d-wn-section-layout: Milo's, owner)", () => true],
  [/^card 1 description w$/, 'the design\'s featured description is 567 wide at 1920 and 468 at 1440 and 1024; where it changes is a question for design (d-wn-description-1920)', (w) => w >= 1920],
  [/^card 1 link y$/, 'ours puts the link\'s capitals on the title\'s baseline, as the design does at 1920 and 1440; at 1024 the design\'s link sits 1.2 lower (its CTA padding is a round 8)', (w) => w >= 768 && w < 1280],
  [/^body h$/, 'phones: the design\'s paragraph is older, longer copy ("…features and news from Adobe.") and wraps to two lines', (w) => w < 768],
];
const known = (key, width) => KNOWN.find(([re, , when]) => re.test(key) && (!when || when(width)))?.[1] ?? null;

const kids = (n) => n.children ?? [];
const all = (n, test, out = []) => { if (n.hidden) return out; if (test(n)) out.push(n); kids(n).forEach((c) => all(c, test, out)); return out; };

/** The design's pieces at one width: y from the eyebrow's top. */
export function designPieces(width) {
  const sec = evidence[width].section;
  const texts = (n) => all(n, (x) => x.type === 'TEXT');
  const [eyebrow, heading, body] = texts(sec);
  const top = eyebrow.y;
  const box = (n) => ({ x: n.x, cx: n.x + n.w / 2, y: n.y - top, w: n.w, h: n.h, bottom: n.y - top + n.h });
  // A card: the product icon's frame is the media; its parent holds the media and the copy.
  const parentOf = (target, n = sec, p = null) => (n === target ? p : kids(n).map((c) => parentOf(target, c, n)).find(Boolean));
  const cards = all(sec, (n) => n.type === 'INSTANCE' && /^B_app_/.test(n.name)).map((icon) => {
    const media = parentOf(icon);
    const [title, description, link] = texts(parentOf(media));
    return { media: box(media), icon: box(icon), title: box(title), description: box(description), link: box(link) };
  });
  return { section: { h: sec.h }, eyebrow: box(eyebrow), heading: box(heading), body: box(body), cards };
}

const server = await start(PORT);
const browser = await chromium.launch();
const report = {};
for (const width of [1920, 1440, 1024, 375]) {
  const design = designPieces(width);
  const phone = width < 768;
  const page = await browser.newPage({ viewport: { width, height: 1400 }, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  await page.goto(`http://localhost:${PORT}/whats-new.html`);
  await page.locator('.acom-wn-card').first().waitFor();
  await page.mouse.move(1, 1);
  // Bring every picture in (they load lazily), then park at the eyebrow.
  await page.evaluate(async () => { for (const c of document.querySelectorAll('.acom-wn-card')) { c.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 200)); } });
  // Pictures, and the posters of videos that wait (motion off): shots must show the media.
  await page.evaluate(() => Promise.all([
    ...[...document.querySelectorAll('.acom-wn-card img')].filter((i) => i.checkVisibility()).map((i) => i.decode().catch(() => {})),
    ...[...document.querySelectorAll('.acom-wn-card video')].filter((v) => v.checkVisibility() && v.poster).map((v) => Object.assign(new Image(), { src: v.poster }).decode().catch(() => {})),
  ]));
  await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('.acom-rc-eyebrow').scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(500);
  const ours = await page.evaluate(() => {
    const r = (el) => el.getBoundingClientRect();
    const top = r(document.querySelector('.acom-rc-eyebrow')).top;
    const box = (el) => { const b = r(el); return { x: b.x, cx: b.x + b.width / 2, y: b.y - top, w: b.width, h: b.height, bottom: b.bottom - top }; };
    const q = (s) => document.querySelector(s);
    return {
      eyebrow: box(q('.acom-rc-eyebrow')), heading: box(q('.acom-rc-heading')), body: box(q('.acom-rc-body')),
      cards: [...document.querySelectorAll('.acom-wn-card')].map((c) => ({
        media: box(c.querySelector('.acom-wn-media')), icon: box(c.querySelector('.acom-wn-icon')),
        title: box(c.querySelector('.acom-wn-title')), description: box(c.querySelector('.acom-wn-description')),
        // The link's text, not the chevron after it: the design's CTA text box. Its box is trimmed
        // to the capitals, as the design's is.
        link: box(c.querySelector('.acom-wn-link-text')),
      })),
      top: top + scrollY,
    };
  });
  await page.screenshot({ path: `${SHOTS}ours-${width}.png`, fullPage: true, clip: { x: 0, y: ours.top, width, height: design.section.h } });
  await page.close();

  const rows = [];
  const cmp = (key, d, o) => { const off = +(o - d).toFixed(1); rows.push({ key, design: +d.toFixed(1), ours: +o.toFixed(1), off, ok: Math.abs(off) <= 1, known: Math.abs(off) <= 1 ? null : known(key, width) }); };
  // The intro's text boxes are fixed in the design and fit the text in ours: both center it.
  for (const p of ['eyebrow', 'heading', 'body']) for (const k of ['cx', 'y', 'h']) cmp(`${p} ${k}`, design[p][k], ours[p][k]);
  // Each part from the one before it, so copy that wraps differently in the design (older text)
  // moves nothing after it. The first card from the paragraph above it; the row's cards at 768 and up from the top.
  design.cards.forEach((d, i) => {
    const o = ours.cards[i]; const n = `card ${i + 1}`;
    if (i === 0) cmp(`${n} gap above`, d.media.y - design.body.bottom, o.media.y - ours.body.bottom);
    else if (!phone) cmp(`${n} media y`, d.media.y, o.media.y);
    else cmp(`${n} gap above`, d.media.y - design.cards[i - 1].link.bottom, o.media.y - ours.cards[i - 1].link.bottom);
    for (const k of ['x', 'w', 'h']) cmp(`${n} media ${k}`, d.media[k], o.media[k]);
    cmp(`${n} icon x`, d.icon.x - d.media.x, o.icon.x - o.media.x);
    cmp(`${n} icon y`, d.icon.y - d.media.y, o.icon.y - o.media.y);
    cmp(`${n} title x`, d.title.x, o.title.x);
    cmp(`${n} title gap`, d.title.y - d.media.bottom, o.title.y - o.media.bottom);
    if (i > 0 || phone) cmp(`${n} title w`, d.title.w, o.title.w);
    cmp(`${n} description x`, d.description.x, o.description.x);
    cmp(`${n} description gap`, d.description.y - d.title.bottom, o.description.y - o.title.bottom);
    if (i === 0 && !phone) {
      // Featured, 768 and up: the link at the right, on the title's baseline.
      cmp(`${n} description w`, d.description.w, o.description.w);
      cmp(`${n} link right`, d.link.x + d.link.w, o.link.x + o.link.w);
      cmp(`${n} link y`, d.link.y - d.title.y, o.link.y - o.title.y);
    } else {
      cmp(`${n} link x`, d.link.x, o.link.x);
      cmp(`${n} link gap`, d.link.y - d.description.bottom, o.link.y - o.description.bottom);
    }
  });
  report[width] = rows;
  for (const r of rows.filter((x) => !x.ok && x.known)) {
    if (PIN) { (pins[width] ??= {})[r.key] = r.off; continue; }
    const pinned = pins[width]?.[r.key];
    if (pinned === undefined || Math.abs(r.off - pinned) > 1) { r.known = null; r.unpinned = pinned ?? 'none'; }
  }
  const off = rows.filter((r) => !r.ok);
  failed += off.filter((r) => !r.known).length;
  console.log(`\n${width}: ${rows.length - off.length} of ${rows.length} within 1px of the design; ${off.filter((r) => r.known).length} more differ on purpose`);
  for (const w of new Set(off.filter((x) => x.known).map((x) => x.known))) console.log(`  on purpose: ${w}`);
  for (const r of off.filter((x) => !x.known)) console.log(`  ${r.key.padEnd(24)} design ${String(r.design).padStart(7)}  ours ${String(r.ours).padStart(7)}  (${r.off > 0 ? '+' : ''}${r.off})${r.unpinned !== undefined ? `  named, but pinned at ${r.unpinned}` : ''}`);
}
await browser.close();
server.close();
writeFileSync(`${SHOTS}overlay.json`, `${JSON.stringify(report, null, 2)}\n`);
if (PIN) {
  writeFileSync(PINS_FILE, `${JSON.stringify(pins, null, 2)}\n`);
  console.log(`\nPinned ${Object.values(pins).reduce((n, w) => n + Object.keys(w).length, 0)} named differences to their sizes (${PINS_FILE.slice(PKG.length)}).`);
} else {
  console.log(failed ? `\n${failed} difference(s) no rule names, or named ones that changed size.` : '\nEvery difference is within 1px, or named and the size it was pinned at.');
  process.exitCode = failed ? 1 : 0;
}

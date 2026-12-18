#!/usr/bin/env node
// Pictures for the product-page headings' overlays in Figma (board 15.3): Photoshop's four section
// headings ("Core capabilities", "Firefly creative AI", "Features and releases", "Choose a plan.")
// at 1920, 1440, 1024 and 375, the design, ours and Milo cropped to the same window and lined up on
// the heading's first line (its eyebrow, or the heading itself).
// Reads test-assets/figma/pdp-headings/design-<width>.png (REST image export of the frames in
// pdp-headings.figma.evidence.json, read only) and design-places.json (each heading's top in that
// frame, read from the same frames by REST). The design's 1024 frame is drawn scaled: shot for
// the record, held against Milo only (as overlay-pdp-headings.mjs).
// Writes test-assets/figma/pdp-headings/{design,ours,milo}-<heading>-<width>.crop.png (gitignored).
//   node scripts/shoot-pdp-headings-overlay.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { start } from './serve-milo.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const OUT = `${PKG}test-assets/figma/pdp-headings`;
const PORT = 6093;
const WIDTHS = [1920, 1440, 1024, 375];
const EVIDENCE = JSON.parse(readFileSync(`${PKG}contracts/acom/rich-content/pdp-headings.figma.evidence.json`, 'utf8'));
const PLACES = JSON.parse(readFileSync(`${OUT}/design-places.json`, 'utf8'));
const ABOVE = 40, BELOW = 80;
const first = (h) => (h.eyebrow ?? h.heading).text.trim();

function cropDesign(key, width, top, height) {
  execFileSync('python3', ['-c', `
import sys
from PIL import Image
src, out, top, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
im = Image.open(src).convert('RGB')
im.crop((0, top, im.width, top + H)).save(out)
`, `${OUT}/design-${width}.png`, `${OUT}/design-${key}-${width}.crop.png`, String(Math.round(top)), String(height)]);
}

async function shoot(browser, page, which, width, windows) {
  const phone = width < 768;
  const p = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  await p.goto(`http://localhost:${PORT}/${page}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  // Room before the first heading (a light section) and after the last (a dark one), so every crop
  // is the full window.
  await p.evaluate(() => {
    const main = document.querySelector('main');
    main.prepend(Object.assign(document.createElement('div'), { className: 'section', style: 'display:block;height:400px;background:#fff' }));
    main.append(Object.assign(document.createElement('div'), { className: 'section', style: 'display:block;height:600px;background:#000' }));
  });
  for (const [key, text, height] of windows) {
    // The heading's first line: the element whose own text is the eyebrow (or the heading), case aside.
    const top = await p.evaluate((text) => {
      const want = text.toLowerCase();
      const el = [...document.querySelectorAll('main p, main h2, main h3, main strong')].find((e) => e.textContent.trim().toLowerCase() === want);
      // Its box, not its glyphs: Figma's text box is the line box too.
      return el.getBoundingClientRect().top + scrollY;
    }, text);
    await p.screenshot({ path: `${OUT}/${which}-${key}-${width}.crop.png`, clip: { x: 0, y: Math.round(top - ABOVE), width, height }, fullPage: true });
  }
  await p.close();
}

const server = await start(PORT);
const browser = await chromium.launch();
for (const width of WIDTHS) {
  const windows = [];
  for (const [key, h] of Object.entries(EVIDENCE.widths[width].headings)) {
    const place = PLACES[width][key];
    const height = Math.round(place.height) + ABOVE + BELOW;
    cropDesign(key, width, place.top - ABOVE, height);
    windows.push([key, first(h), height]);
  }
  await shoot(browser, 'pdp-headings.html', 'ours', width, windows);
  await shoot(browser, 'pdp-headings-milo.html', 'milo', width, windows);
  console.log(`${width}: ${windows.map(([k]) => k).join(', ')}: design, ours and Milo`);
}
await browser.close(); server.close();

#!/usr/bin/env node
// Pictures for the tabs chapter's overlays in Figma (board 14.3): at 1920, 1440, 1024 and 375, the
// design, ours and Milo, each cropped to the same window and lined up on the top of the tab row, so
// ours at 50% over the design shows every miss. Two sets: CC Pro plans (tabs.html?filter=design, the
// design draws Design selected) and Photoshop's "Choose a plan." set (tabs-dark.html).
// Design pictures come from the REST image export of the frames in tabs.figma.evidence.json and
// pdp-tabs.figma.evidence.json, saved as test-assets/figma/tabs/design-<set>-<width>.png (read only).
// A design frame drawn narrower or wider than the width (CC Pro's 1280 and 2560, Photoshop's 852 at
// 1024) is centered on a canvas of the width, as the page centers it.
// Writes test-assets/figma/tabs/{design,ours,milo}-<set>-<width>.crop.png (gitignored).
//   node scripts/shoot-tabs-overlay.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { start } from './serve-milo.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const OUT = `${PKG}test-assets/figma/tabs`;
const PORT = 6089;
const WIDTHS = [1920, 1440, 1024, 375];
const CCPRO = JSON.parse(readFileSync(`${PKG}contracts/acom/tabs/tabs.figma.evidence.json`, 'utf8'));
const PS = JSON.parse(readFileSync(`${PKG}contracts/acom/tabs/pdp-tabs.figma.evidence.json`, 'utf8'));
const SETS = {
  ccpro: { ours: 'tabs.html?filter=design', milo: 'tabs-milo.html?filter=design', tab: '#tabs-filter', above: 60, below: 170, anchor: (w) => CCPRO.widths[w].group.y, frameWidth: (w) => CCPRO.widths[w].frame.width, ground: '#fff' },
  ps: { ours: 'tabs-dark.html', milo: 'tabs-dark-milo.html', tab: '.tabs', above: 170, below: 100, anchor: (w) => PS.widths[w].group.y, frameWidth: null, ground: '#000' },
};

// The design's picture, centered on a canvas of the width, cropped around its tab row (PIL; python3).
function cropDesign(set, width, top, height) {
  const src = `${OUT}/design-${set}-${width}.png`;
  execFileSync('python3', ['-c', `
import sys
from PIL import Image
src, out, W, top, H, bg = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
im = Image.open(src).convert('RGB')
canvas = Image.new('RGB', (W, H), (0, 0, 0) if bg == 'dark' else (255, 255, 255))
x = (W - im.width) // 2
canvas.paste(im.crop((0, top, im.width, top + H)), (x, 0))
canvas.save(out)
`, src, `${OUT}/design-${set}-${width}.crop.png`, String(width), String(top), String(height), set === 'ps' ? 'dark' : 'light']);
}

async function shoot(browser, page, set, width, which) {
  const phone = width < 768;
  const p = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
  await p.goto(`http://localhost:${PORT}/${page}`);
  await p.locator('.tabs[data-block-status="loaded"]').first().waitFor({ state: 'attached' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  // Room above and below short pages, in the section's own ground, so every crop is the full window.
  await p.evaluate((ground) => { Object.assign(document.body.style, { paddingTop: '400px', paddingBottom: '600px', backgroundColor: ground }); }, SETS[set].ground);
  const top = await p.evaluate((sel) => {
    const set = document.querySelector(sel);
    const tab = set.querySelector('[role=tab]') ?? set.querySelector('[role=tablist], .tab-list-container');
    return tab.getBoundingClientRect().top + scrollY;
  }, SETS[set].tab);
  const s = SETS[set];
  await p.screenshot({ path: `${OUT}/${which}-${set}-${width}.crop.png`, clip: { x: 0, y: Math.round(top - s.above), width, height: s.above + s.below }, fullPage: true });
  await p.close();
}

const server = await start(PORT);
const browser = await chromium.launch();
for (const set of Object.keys(SETS)) {
  const s = SETS[set];
  for (const width of WIDTHS) {
    cropDesign(set, width, s.anchor(width) - s.above, s.above + s.below);
    await shoot(browser, s.ours, set, width, 'ours');
    await shoot(browser, s.milo, set, width, 'milo');
    console.log(`${set} ${width}: design, ours and Milo, ${width}×${s.above + s.below}`);
  }
}
await browser.close(); server.close();

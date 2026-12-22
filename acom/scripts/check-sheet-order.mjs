#!/usr/bin/env node
// The shared sheet (acom-shared.css: the atoms every block uses) can load after a block's own sheet:
// on adobe.com when a page has no block that carries it and the guard adds it late, and in Storybook
// when another story loaded it first. A block rule with the same weight as the atom's then loses.
// Found 2026-12-15: the router marquee's timer lost position: absolute and the card's lockup drew
// 0px wide (icon and label gone); the category card's lockup gap went from 16 to 12.
//
// For every adobe.com story: read every element's styles, append the shared sheet again at the end
// of the page (the late load), read them again. Anything that changed depends on load order.
// Needs Storybook on 6006.
//   node scripts/check-sheet-order.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const BASE = 'http://localhost:6006';
const SHARED = readFileSync(new URL('../milo/styles/acom-shared.css', import.meta.url), 'utf8');
const PROPS = ['display', 'position', 'inset', 'flex', 'flex-direction', 'gap', 'padding', 'margin', 'inline-size', 'block-size', 'color', 'background-color', 'font-size', 'font-weight', 'border-radius', 'opacity', 'visibility', 'align-items', 'justify-content'];

function read(props) {
  return [...document.querySelectorAll('#storybook-root *')].map((e) => {
    const s = getComputedStyle(e);
    return [`${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).trim().split(/\s+/).slice(0, 2).join('.')}`, props.map((p) => s.getPropertyValue(p))];
  });
}

const index = await fetch(`${BASE}/index.json`).then((r) => r.json()).catch(() => null);
if (!index) { console.error('Storybook is not on 6006 (npm run storybook at the repo root).'); process.exit(1); }
const stories = Object.values(index.entries).filter((e) => e.type === 'story' && e.importPath.includes('/stories/dotcom/'));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
let bad = 0;
for (const story of stories) {
  await page.goto(`${BASE}/iframe.html?id=${story.id}&viewMode=story`);
  await page.waitForTimeout(2500);
  const before = await page.evaluate(read, PROPS);
  // The shared sheet as Milo loads it (milo/styles/acom-shared.css), appended last.
  await page.evaluate((css) => document.head.append(Object.assign(document.createElement('style'), { textContent: css })), SHARED);
  await page.waitForTimeout(300);
  const after = await page.evaluate(read, PROPS);
  const moved = [];
  before.forEach(([el, vals], i) => {
    if (after[i]?.[0] !== el) return;
    const d = PROPS.filter((p, j) => vals[j] !== after[i][1][j]).map((p) => `${p} ${vals[PROPS.indexOf(p)]} -> ${after[i][1][PROPS.indexOf(p)]}`);
    if (d.length) moved.push(`${el}: ${d.join('; ')}`);
  });
  const uniq = [...new Set(moved.map((m) => m))];
  if (uniq.length) { bad++; console.log(`REFUSED ${story.title} / ${story.name}\n${uniq.slice(0, 8).map((m) => `  - ${m}`).join('\n')}`); }
  else console.log(`ok      ${story.title} / ${story.name}`);
}
await browser.close();
if (bad) { console.error(`\n${bad} stories change when the shared sheet loads last. Give the block's rule two classes (the block's and the atom's).`); process.exit(1); }
console.log(`\nAll ${stories.length} adobe.com stories hold when the shared sheet loads last.`);

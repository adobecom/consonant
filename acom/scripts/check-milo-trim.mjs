#!/usr/bin/env node
import { gzipSync } from 'node:zlib';
// Proves the trimmed stylesheet in the Milo folder cut nothing the block uses. Loads the Milo
// harness page twice per setting, once with the shipped (trimmed) CSS and once with the untrimmed
// CSS swapped in, and compares the computed style of every element in the block, with its
// ::before and ::after: at rest, and with a button, the pause control and a card hovered,
// focused from the keyboard, and pressed. 1440 and 390 wide, light and dark. Exit 1 on any difference.
import { chromium } from 'playwright';
import { build } from './build-blocks.mjs';
import { start } from './serve-milo.mjs';

const PORT = 6022;
const r = build().find((x) => x.slug === 'router-marquee');
if (r.refused.length) { console.log(`Build refused: ${r.refused.join('; ')}`); process.exit(1); }

const SNAP = (sel) => {
  const out = {};
  const root = document.querySelector(sel);
  const all = [root, ...root.querySelectorAll('*')];
  all.forEach((el, i) => {
    for (const pseudo of [null, '::before', '::after']) {
      const cs = getComputedStyle(el, pseudo);
      if (pseudo && cs.content === 'none') continue;
      const o = {};
      // Custom properties are skipped: dropping the ones nothing reads is the point.
      for (const p of cs) if (!p.startsWith('--')) o[p] = cs.getPropertyValue(p);
      out[`${i} ${el.tagName.toLowerCase()}.${String(el.className.baseVal ?? el.className).split(' ').slice(0, 3).join('.')}${pseudo ?? ''}`] = o;
    }
  });
  return out;
};

async function states(browser, viewport, colorScheme, full) {
  const ctx = await browser.newContext({ viewport, colorScheme });
  const p = await ctx.newPage();
  // Untrimmed: everything in the block's file, and the shared sheet emptied (its rules are all in miloFull).
  if (full) {
    await p.route(`**/${r.miloName}.css`, (route) => route.fulfill({ contentType: 'text/css', body: r.miloFull }));
    await p.route('**/styles/acom-shared.css', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
  }
  await p.goto(`http://localhost:${PORT}/ours.html`);
  const sel = `.${r.miloName}`;
  const vis = (s) => p.locator(`${sel} ${s} >> visible=true`).first();
  await vis('.acom-rm-pause-play').waitFor({ timeout: 20000 });
  await vis('.acom-rm-pause-play').click();
  await p.mouse.move(2, 2);
  await p.waitForTimeout(1600);
  // Every snapshot waits for running transitions and animations to end, so timing is not compared.
  const snap = async () => { await p.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})))); return p.evaluate(SNAP, sel); };
  const snaps = { rest: await snap() };
  // The keyframes' own tokens only show while they run: read the copy's animations on a slide change.
  await vis('.acom-rm-card[aria-selected="false"]').click();
  snaps['slide change, keyframes'] = { anim: Object.fromEntries((await p.evaluate((s) => document.querySelector(s).getAnimations({ subtree: true }).map((a, i) => [`${i} ${a.animationName}`, JSON.stringify([a.effect.getComputedTiming().duration, a.effect.getComputedTiming().delay, a.effect.getKeyframes().map((k) => [k.transform, k.opacity, k.easing])])]), sel)).map(([k, v]) => [k, { keyframes: v }])) };
  snaps['slide change, keyframes'] = snaps['slide change, keyframes'].anim;
  await p.waitForTimeout(1600);
  for (const [name, target] of [['primary button', '.acom-rm-slide.is-active .acom-rm-cta-primary'], ['secondary button', '.acom-rm-slide.is-active .acom-rm-cta-secondary'], ['pause control', '.acom-rm-pause-play'], ['card', '.acom-rm-card[aria-selected="true"]']]) {
    const el = vis(target);
    await el.hover(); await p.waitForTimeout(350);
    snaps[`${name}, hovered`] = await snap();
    await p.mouse.down(); await p.waitForTimeout(350);
    snaps[`${name}, pressed`] = await snap();
    await p.mouse.move(2, 2); await p.mouse.up();
    await el.focus(); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); await p.waitForTimeout(350);
    snaps[`${name}, keyboard focus`] = await snap();
  }
  await ctx.close();
  return snaps;
}

const server = await start(PORT);
const browser = await chromium.launch();
const diffs = [];
let compared = 0;
for (const [vp, viewport] of [['1440', { width: 1440, height: 900 }], ['390', { width: 390, height: 844 }]]) for (const scheme of ['light', 'dark']) {
  const [a, b] = [await states(browser, viewport, scheme, false), await states(browser, viewport, scheme, true)];
  for (const state of Object.keys(b)) {
    const keys = new Set([...Object.keys(a[state]), ...Object.keys(b[state])]);
    for (const k of keys) {
      compared++;
      const [x, y] = [a[state][k], b[state][k]];
      if (!x || !y) { diffs.push(`${vp} ${scheme}, ${state}: ${k} exists only ${x ? 'trimmed' : 'untrimmed'}`); continue; }
      for (const prop of Object.keys(y)) if (x[prop] !== y[prop]) diffs.push(`${vp} ${scheme}, ${state}: ${k} ${prop}: trimmed "${x[prop]}", untrimmed "${y[prop]}"`);
    }
  }
}
await browser.close(); server.close();
const kinds = new Map();
for (const d of diffs) { const k = d.replace(/^\S+ \S+, [^:]+: \d+ /, ''); kinds.set(k, (kinds.get(k) ?? 0) + 1); }
for (const [k, n] of [...kinds].slice(0, 40)) console.log(`  DIFFERENT (${n} times) ${k.slice(0, 240)}`);
const m = r.report.milo;
console.log(diffs.length ? `\nTrim: ${diffs.length} differences.` : `Trim: no difference across ${compared} element snapshots (rest, a slide change, and hover, press and keyboard focus on four controls; 2 widths; light and dark). CSS ${m['css-gzip-bytes-untrimmed']} B untrimmed to ${m['css-gzip-bytes']} B (the block's file) + ${gzipSync(r.sharedCss).length} B (its part of the shared sheet), gzip gzip.`);
process.exit(diffs.length ? 1 : 0);

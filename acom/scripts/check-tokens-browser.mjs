#!/usr/bin/env node
// Loads out/tokens.css alone in Chromium (it must stand on its own on a Milo page) and checks that the theme
// resolves in light and dark, and that every motion recipe runs, then stops under reduced motion.
// Run build-tokens.mjs first.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const ours = readFileSync(join(PKG, 'milo/tokens.css'), 'utf8');
const motion = JSON.parse(readFileSync(join(PKG, 'tokens/motion.json'), 'utf8'));

const probes = [
  ['neutral-background-color-default', 'background-color'],
  ['neutral-background-color-hover', 'background-color'],
  ['accent-background-color-default', 'background-color'],
  ['focus-indicator-color', 'color'],
  ['default-font-family', 'font-family'],
];
const recipeEls = motion.recipes.map((r) => r.appliesTo === 'children'
  ? `<div class="acom-${r.name}" data-recipe="${r.name}"><div></div><div></div></div>`
  : `<div class="acom-${r.name}" data-recipe="${r.name}">x</div>`).join('');
const html = (scheme) => `<!doctype html><html style="color-scheme:${scheme}"><head><style>${ours}</style></head><body>
<div style="height:150vh"></div>
${probes.map(([t, p]) => `<div data-probe="${t}" style="${p}: var(--s2-${t})">probe</div>`).join('')}
${recipeEls}
<div style="height:150vh"></div></body></html>`;

const browser = await chromium.launch();
const problems = [];
const resolved = {};
for (const scheme of ['light', 'dark']) {
  for (const reduced of ['no-preference', 'reduce']) {
    const page = await browser.newPage({ reducedMotion: reduced });
    await page.setContent(html(scheme));
    if (reduced === 'no-preference') {
      resolved[scheme] = await page.$$eval('[data-probe]', (els) => Object.fromEntries(els.map((e) => {
        const prop = e.getAttribute('style').split(':')[0];
        return [e.dataset.probe, getComputedStyle(e).getPropertyValue(prop)];
      })));
    }
    const running = await page.$$eval('[data-recipe]', (els) => els.map((e) => ({
      recipe: e.dataset.recipe,
      animations: [e, ...e.children].flatMap((x) => x.getAnimations().map((a) => a.animationName)),
    })));
    for (const r of running) {
      if (reduced === 'no-preference' && !r.animations.length) problems.push(`${scheme}: ${r.recipe} does not run`);
      if (reduced === 'reduce' && r.animations.length) problems.push(`${scheme}, reduced motion: ${r.recipe} still runs`);
    }
    await page.close();
  }
}
await browser.close();

for (const [t] of probes) {
  console.log(`${t.padEnd(36)} light ${resolved.light[t].padEnd(28)} dark ${resolved.dark[t]}`);
  if (!resolved.light[t] || !resolved.dark[t]) problems.push(`${t} does not resolve`);
}
console.log(`${motion.recipes.length} motion recipes checked, with and without reduced motion, in light and dark.`);
for (const p of problems) console.log(`  PROBLEM ${p}`);
process.exit(problems.length ? 1 : 0);

#!/usr/bin/env node
// Renders each atom override the way a Milo block would (the generated decorator over authored
// markup, with the atom's CSS, its tokens, ours and the overrides) and compares what the browser
// computes with the values Milo's own block uses today. Run build-tokens.mjs and
// build-atoms.mjs first.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const read = (...p) => readFileSync(join(PKG, ...p), 'utf8');

// What Milo draws, read from its CSS (cited in atoms/<slug>/overrides.json).
const CASES = [
  {
    atom: 'action-button', override: 'media-control', options: { size: 'l', staticColor: 'white' },
    markup: '<button aria-label="Pause video"><svg viewBox="0 0 20 20" width="20" height="20"><rect width="20" height="20"/></svg></button>',
    expect: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(0, 0, 0, 0.44)', backdropFilter: 'blur(12px)', color: 'rgb(255, 255, 255)', iconWidth: '20px' },
    hover: { backgroundColor: 'rgba(0, 0, 0, 0.6)' },
  },
  {
    atom: 'action-button', override: 'carousel-arrow', options: { size: 'l' },
    markup: '<button aria-label="Next slide"><svg viewBox="0 0 20 20" width="20" height="20"><rect width="20" height="20"/></svg></button>',
    expect: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgb(255, 255, 255)', color: 'rgb(0, 0, 0)' },
    hover: { backgroundColor: 'rgb(0, 0, 0)', color: 'rgb(255, 255, 255)' },
  },
];

const browser = await chromium.launch();
const problems = [];
for (const scheme of ['light', 'dark']) {
  for (const c of CASES) {
    const page = await browser.newPage();
    const dir = ['generated', 'atoms', c.atom];
    const css = [read(...dir, `${c.atom}.tokens.css`), read(...dir, `${c.atom}.css`), read('milo', 'tokens.css'), read(...dir, `${c.atom}.overrides.css`)].join('\n');
    await page.setContent(`<!doctype html><html style="color-scheme:${scheme}"><head><style>${css}</style></head><body style="padding:40px;background:#777">${c.markup}</body></html>`);
    // The generated decorator, as a block would call it.
    const js = read(...dir, `${c.atom}.js`).replace(/^export const /m, 'const ').replace('export default function', 'function');
    const name = /function (\w+)\(scope/.exec(js)[1];
    await page.addScriptTag({ content: `${js}\nwindow.decorate = ${name};` });
    await page.evaluate(({ options, override }) => {
      const [el] = window.decorate(document.body, options);
      el.dataset.treatment = override;
    }, { options: c.options, override: c.override });
    // Let the button's own 130ms color transition finish before reading.
    const settle = () => page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const read1 = async () => { await settle(); return page.$eval('button', (el) => {
      const s = getComputedStyle(el), i = el.querySelector('.icon');
      return { width: s.width, height: s.height, borderRadius: s.borderTopLeftRadius, backgroundColor: s.backgroundColor, backdropFilter: s.backdropFilter, color: s.color, iconWidth: i ? getComputedStyle(i).width : null, name: el.getAttribute('aria-label') };
    }); };
    const got = await read1();
    for (const [k, v] of Object.entries(c.expect)) if (got[k] !== v) problems.push(`${scheme} ${c.override}: ${k} is ${got[k]}, Milo has ${v}`);
    if (!got.name) problems.push(`${scheme} ${c.override}: no accessible name`);
    await page.hover('button');
    const hovered = await read1();
    for (const [k, v] of Object.entries(c.hover)) if (hovered[k] !== v) problems.push(`${scheme} ${c.override} hover: ${k} is ${hovered[k]}, Milo has ${v}`);
    console.log(`${scheme.padEnd(5)} ${c.override.padEnd(15)} ${got.width}×${got.height} radius ${got.borderRadius} bg ${got.backgroundColor} → hover ${hovered.backgroundColor}`);
    await page.close();
  }
}
// The marquee timer: a 4px track, Adobe red fill, placed by transform only, in both directions.
for (const dir of ['ltr', 'rtl']) {
  const page = await browser.newPage();
  const d = ['generated', 'atoms', 'progress-bar'];
  const css = [read(...d, 'progress-bar.tokens.css'), read(...d, 'progress-bar.css'), read('milo', 'tokens.css'), read(...d, 'progress-bar.overrides.css')].join('\n');
  await page.setContent(`<!doctype html><html dir="${dir}"><head><style>${css}</style></head><body style="padding:40px"><div style="width:200px"><div role="progressbar" aria-hidden="true" data-size="s" data-treatment="marquee-timer" style="--progress-bar-value: 40%"><div class="track"><div class="fill"></div></div></div></div></body></html>`);
  const js = read(...d, 'progress-bar.js').replace(/^export const /m, 'const ').replace('export default function', 'function');
  await page.addScriptTag({ content: `${js}\nwindow.decorate = decorateProgressBar;` });
  await page.evaluate(() => window.decorate(document.body));
  const got = await page.evaluate(() => {
    const t = document.querySelector('.track'), f = document.querySelector('.fill');
    const tr = t.getBoundingClientRect(), fr = f.getBoundingClientRect(), fs = getComputedStyle(f);
    return { height: tr.height, offset: Math.round(fr.left - tr.left), width: tr.width, fill: fs.backgroundColor, track: getComputedStyle(t).backgroundColor, moves: fs.transitionProperty };
  });
  const want = dir === 'ltr' ? -0.6 * got.width : 0.6 * got.width;
  if (got.height !== 4) problems.push(`${dir} marquee-timer: track is ${got.height}px, Milo has 4px`);
  if (got.fill !== 'rgb(235, 16, 0)') problems.push(`${dir} marquee-timer: fill is ${got.fill}, Milo has rgb(235, 16, 0)`);
  if (got.track !== 'rgba(0, 0, 0, 0)') problems.push(`${dir} marquee-timer: track is ${got.track}, Milo has none`);
  if (Math.abs(got.offset - want) > 1) problems.push(`${dir} marquee-timer: at 40% the fill sits at ${got.offset}px, expected ${want}px`);
  console.log(`${dir.padEnd(5)} marquee-timer   ${got.width}×${got.height} fill ${got.fill} at 40%: ${got.offset}px`);
  await page.close();
}
await browser.close();
for (const p of problems) console.log(`  PROBLEM ${p}`);
console.log(problems.length ? `${problems.length} differences from Milo.` : 'Every override matches Milo, in light and dark.');
process.exit(problems.length ? 1 : 0);

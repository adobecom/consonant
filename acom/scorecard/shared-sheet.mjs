// Experiment, not what ships: what if the Spectrum 2 parts (button, action button, progress bar,
// lockup and the tokens) came from one shared sheet, and the block shipped only its own styles?
// Splits the built block stylesheet in two on the way to the browser and measures three ways of loading:
//   bundled   today: one block stylesheet with everything in it
//   head      the shared sheet linked in the page head (as Milo's styles.css is)
//   with-js   the shared sheet requested by the block's script, beside the block's own stylesheet
// Usage: node scorecard/shared-sheet.mjs [loads, default 11]
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, VIEWPORTS, gz, median, serve } from './lib.mjs';

const PKG = join(fileURLToPath(import.meta.url), '..', '..');
const N = Number(process.argv[2] ?? 11);
const built = readFileSync(join(PKG, 'milo/blocks/acom-router-marquee/acom-router-marquee.css'), 'utf8');
// Top-level rules; a rule is the block's own when its selector names the block.
const rules = []; { let depth = 0, start = 0; const text = built.replace(/\/\*[\s\S]*?\*\//g, ''); for (let i = 0; i < text.length; i++) { if (text[i] === '{') depth++; else if (text[i] === '}' && --depth === 0) { rules.push(text.slice(start, i + 1).trim()); start = i + 1; } } }
const own = (r) => { const head = r.startsWith('@') ? r : r.slice(0, r.indexOf('{')); return /\.acom-rm|\.acom-router-marquee|\.router-marquee|@keyframes/.test(head) || (r.startsWith('@media') && /\.acom-rm|\.router-marquee/.test(r) && !/\.s2a-/.test(r)); };
const blockCss = rules.filter(own).join('\n'), sharedCss = rules.filter((r) => !own(r)).join('\n');
const miloCss = readFileSync(join(PKG, '../context/milo/libs/c2/blocks/router-marquee/router-marquee.css'), 'utf8');
console.log(`built ${gz(built)} B gzip = block's own ${gz(blockCss)} B + shared ${gz(sharedCss)} B   (Milo's block stylesheet: ${gz(miloCss)} B)`);

async function one(browser, base, viewport, mode) {
  const page = mode === 'milo' ? PAGES.milo : PAGES.ours;
  const ctx = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, reducedMotion: 'no-preference' });
  const p = await ctx.newPage();
  if (mode === 'head' || mode === 'with-js') {
    await p.route('**/blocks/acom-router-marquee/acom-router-marquee.css', (r) => r.fulfill({ contentType: 'text/css', body: blockCss }));
    await p.route('**/blocks/acom-shared.css', (r) => r.fulfill({ contentType: 'text/css', body: sharedCss }));
    if (mode === 'head') await p.route(`**/${page.file}`, async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace('</head>', '<link rel="stylesheet" href="/blocks/acom-shared.css"></head>') }); });
    else await p.route('**/blocks/acom-router-marquee/acom-router-marquee.js', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: `{ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/blocks/acom-shared.css'; document.head.append(l); }\n${await res.text()}` }); });
  }
  const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
  if (viewport.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: viewport.cpu });
  await p.addInitScript(() => { window.__m = { lcp: 0, cls: 0 }; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  await p.goto(`${base}/${page.file}`);
  await p.locator(`${page.block} ${page.pause} >> visible=true`).first().waitFor({ timeout: 30000 });
  await p.waitForTimeout(1500);
  const c = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const m = await p.evaluate(() => window.__m);
  const shot = mode !== 'milo' && one.shots && !one.shots[mode] ? (one.shots[mode] = await p.screenshot()) : null;
  await ctx.close();
  return { lcp: m.lcp, cls: m.cls, render: (c.RecalcStyleDuration + c.LayoutDuration) * 1000, task: c.TaskDuration * 1000 };
}
one.shots = {};
const browser = await chromium.launch(); const server = await serve(); const out = { date: new Date().toISOString(), loads: N, bytes: { built: gz(built), block: gz(blockCss), shared: gz(sharedCss), milo: gz(miloCss) }, viewports: {} };
const MODES = ['milo', 'bundled', 'head', 'with-js'];
try {
  for (const [vp, viewport] of Object.entries(VIEWPORTS)) {
    const got = Object.fromEntries(MODES.map((k) => [k, []]));
    for (let i = 0; i < N; i++) for (const k of (i % 2 ? [...MODES].reverse() : MODES)) got[k].push(await one(browser, server.base, viewport, k));
    out.viewports[vp] = {};
    console.log(`\n${vp}, ${N} loads, medians\n${'mode'.padEnd(10)}     LCP     CLS  style+layout  main thread`);
    for (const k of MODES) { const m = (key) => median(got[k].map((r) => r[key])); out.viewports[vp][k] = { lcp: m('lcp'), cls: m('cls'), render: m('render'), task: m('task') }; console.log(`${k.padEnd(10)}${String(Math.round(m('lcp'))).padStart(8)}${m('cls').toFixed(3).padStart(8)}${m('render').toFixed(1).padStart(14)}${m('task').toFixed(1).padStart(13)}`); }
    if (vp === 'desktop') { const { PNG } = await import('pngjs'); const pm = (await import('pixelmatch')).default; const a = PNG.sync.read(one.shots.bundled); for (const k of ['head', 'with-js']) { const b = PNG.sync.read(one.shots[k]); out[`pixels-${k}`] = pm(a.data, b.data, null, a.width, a.height, { threshold: 0.1 }); console.log(`pixels differing from bundled, ${k}: ${out[`pixels-${k}`]}`); } }
  }
} finally { server.close(); await browser.close(); }
mkdirSync(join(PKG, 'generated/scorecard'), { recursive: true });
writeFileSync(join(PKG, 'generated/scorecard/shared-sheet.json'), `${JSON.stringify(out, null, 2)}\n`);

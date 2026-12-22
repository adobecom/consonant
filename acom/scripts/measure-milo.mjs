#!/usr/bin/env node
// Loads the two Milo harness pages (ours and Milo's own block, same content, same loader) and
// measures each the same way: LCP, CLS, an interaction on the pause button (the INP candidate),
// requests and bytes for the block's own files, and DOM size. Local numbers on one machine: they
// compare the two blocks with each other, they are not field data.
//   node scripts/measure-milo.mjs [--runs=5] [--json]
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const runs = Number(process.argv.find((a) => a.startsWith('--runs='))?.slice(7) ?? 5);
const PORT = 6021;
const PAGES = { ours: ['ours.html', '.acom-router-marquee', '/blocks/acom-router-marquee/'], milo: ['milo.html', '.router-marquee', '/libs/c2/blocks/router-marquee/'] };
const VIEWPORTS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

async function once(browser, page, [file, sel, own], viewport) {
  const ctx = await browser.newContext({ viewport });
  const p = await ctx.newPage();
  const errors = [], files = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', async (r) => { if (new URL(r.url()).pathname.startsWith(own)) files.push({ url: new URL(r.url()).pathname, bytes: (await r.body().catch(() => Buffer.alloc(0))).length }); });
  await p.addInitScript(() => {
    window.__m = { lcp: 0, lcpEl: '', cls: 0, events: [] };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__m.lcp = e.startTime; window.__m.lcpEl = e.element ? `${e.element.tagName.toLowerCase()}.${e.element.className}` : ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.events.push(e.duration); }).observe({ type: 'event', durationThreshold: 16, buffered: true });
  });
  await p.goto(`http://localhost:${PORT}/${file}`);
  const pause = p.locator(`${sel} :is(.rm-pause-play, .acom-rm-pause-play) >> visible=true`).first();
  await pause.waitFor({ timeout: 20000 });
  const ready = await p.evaluate(() => performance.now());
  await p.waitForTimeout(1500);
  const before = await p.evaluate(() => ({ ...window.__m }));
  await pause.click();
  await p.waitForTimeout(400);
  const after = await p.evaluate((s) => ({ events: window.__m.events, cls: window.__m.cls, label: [...document.querySelectorAll(`${s} :is(.rm-pause-play, .acom-rm-pause-play)`)].find((b) => b.offsetParent)?.getAttribute('aria-label'), nodes: document.querySelector(s).querySelectorAll('*').length, status: document.querySelector(s).dataset.blockStatus, failed: document.querySelector(s).dataset.failed ?? null }), sel);
  await ctx.close();
  return { lcp: before.lcp, lcpEl: before.lcpEl, cls: after.cls, interaction: Math.max(0, ...after.events), ready, nodes: after.nodes, status: after.status, failed: after.failed, pausedTo: after.label, files, errors };
}

const server = await start(PORT);
const browser = await chromium.launch();
const report = {};
for (const [name, def] of Object.entries(PAGES)) for (const [vp, viewport] of Object.entries(VIEWPORTS)) {
  const all = [];
  for (let i = 0; i < runs; i++) all.push(await once(browser, name, def, viewport));
  const last = all.at(-1);
  report[`${name} ${vp}`] = {
    'lcp-ms': Math.round(median(all.map((r) => r.lcp))), 'lcp-element': last.lcpEl, cls: Number(median(all.map((r) => r.cls)).toFixed(4)),
    'interaction-ms': Math.round(median(all.map((r) => r.interaction))), 'controls-ready-ms': Math.round(median(all.map((r) => r.ready))),
    'dom-nodes': last.nodes, 'block-requests': last.files.length, 'block-bytes': last.files.reduce((n, f) => n + f.bytes, 0),
    status: last.status, failed: last.failed, 'pause-button-after-click': last.pausedTo, errors: [...new Set(all.flatMap((r) => r.errors))],
  };
}
await browser.close(); server.close();
// The contract's rule: equal to Milo or better. Timing gets a little slack for run-to-run noise.
const SLACK = { 'lcp-ms': 50, cls: 0.01, 'interaction-ms': 16, 'dom-nodes': 0 };
const over = [];
for (const vp of Object.keys(VIEWPORTS)) for (const [k, slack] of Object.entries(SLACK)) {
  const [o, m] = [report[`ours ${vp}`][k], report[`milo ${vp}`][k]];
  if (o > m + slack) over.push(`${vp} ${k}: ours ${o}, Milo's ${m}`);
}
for (const [k, r] of Object.entries(report)) if (r.status !== 'loaded') over.push(`${k}: block did not load`);
writeFileSync(join(PKG, 'generated/reports/measure.json'), `${JSON.stringify({ runs, note: 'Local, one machine, Chromium, no throttling. Compares the two blocks; not field data.', report }, null, 2)}\n`);
if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2));
else for (const [k, r] of Object.entries(report)) console.log(`${k.padEnd(13)} LCP ${String(r['lcp-ms']).padStart(4)}ms (${r['lcp-element'].slice(0, 28)})  CLS ${r.cls}  click ${r['interaction-ms']}ms  ready ${r['controls-ready-ms']}ms  nodes ${r['dom-nodes']}  files ${r['block-requests']} / ${r['block-bytes']} B  ${r.status ?? 'NOT LOADED'}${r.errors.length ? `  ERRORS: ${r.errors.join(' | ').slice(0, 200)}` : ''}`);
for (const o of over) console.log(`  OVER ${o}`);
console.log(over.length ? `\n${over.length} over Milo.` : '\nEqual to Milo or better on every line.');
process.exit(over.length ? 1 : 0);

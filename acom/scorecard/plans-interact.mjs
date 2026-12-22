#!/usr/bin/env node
// What a visitor's taps cost on a live Plans page, phone (4x slower CPU, mobile connection).
// Field data (CrUX, 28 days to 2026-12-12) fails these pages on INP and CLS, while a plain load shows
// no shift. This loads the page, waits for it to settle, then taps each tab in turn (and back),
// scrolls through, and keeps every interaction's duration (Event Timing, as INP counts it) and
// every layout shift, flagged when it came within 500 ms of an input (those don't count for CLS).
// Browser's own user agent; outgoing measurement calls blocked as in live-swap.mjs. Headed, off screen.
//   node scorecard/plans-interact.mjs [--loads=3] [--width=390] [--url=...]
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEACONS } from './live-swap.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=') ?? d;
const LOADS = Number(arg('loads', 3));
const WIDTH = Number(arg('width', 390));
const URL_ = arg('url', 'https://www.adobe.com/creativecloud/pro/plans.html');
const EARLY = arg('early', null); // tap the second tab this many ms after the page starts, before it settles
const OUT = join(PKG, 'generated/scorecard/plans-interact'); mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const OBSERVE = () => {
  window.__ev = []; window.__ls = [];
  const desc = (n) => { if (!n || !n.tagName) return ''; const c = (n.className && typeof n.className === 'string') ? '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.') : ''; const b = n.closest?.('[class*="merch"],.tabs,.section,main > div'); return n.tagName.toLowerCase() + c + (b && b !== n ? ' in ' + b.tagName.toLowerCase() + '.' + String(b.className).trim().split(/\s+/).slice(0, 2).join('.') : ''); };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) window.__ev.push({ t: e.startTime, name: e.name, dur: e.duration, input: e.processingStart - e.startTime, proc: e.processingEnd - e.processingStart, pres: e.startTime + e.duration - e.processingEnd, target: desc(e.target) }); }).observe({ type: 'event', durationThreshold: 16, buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__ls.push({ t: e.startTime, value: e.value, input: e.hadRecentInput, src: (e.sources || []).map((s) => ({ el: desc(s.node), from: [s.previousRect.y, s.previousRect.height].map(Math.round), to: [s.currentRect.y, s.currentRect.height].map(Math.round) })) }); }).observe({ type: 'layout-shift', buffered: true });
};

function cls(shifts) {
  let best = 0; let cur = 0; let start = -1; let last = -1;
  for (const s of shifts.filter((x) => !x.input)) { if (start < 0 || s.t - last > 1000 || s.t - start > 5000) { cur = 0; start = s.t; } cur += s.value; last = s.t; best = Math.max(best, cur); }
  return best;
}

async function visit(browser) {
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 844 }, deviceScaleFactor: 3, isMobile: WIDTH < 800, hasTouch: WIDTH < 800 });
  await ctx.route('**/*', (r) => (BEACONS.some((re) => re.test(r.request().url())) ? r.abort() : r.continue()));
  const page = await ctx.newPage();
  await page.addInitScript(OBSERVE);
  await page.addInitScript(() => { navigator.sendBeacon = () => true; });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (4 * 1048576) / 8, uploadThroughput: (1.5 * 1048576) / 8 });
  if (EARLY != null) {
    await page.goto(URL_, { waitUntil: 'commit', timeout: 90000 });
    const t0 = Date.now();
    const ok = await page.waitForFunction(() => document.querySelectorAll('[role="tab"]').length > 1, null, { timeout: 60000, polling: 50 }).then(() => true).catch(() => false);
    const shownAt = Date.now() - t0;
    const tab = ok ? page.locator('[role="tab"]').nth(1) : null;
    const wait = Number(EARLY) - (Date.now() - t0); if (wait > 0) await sleep(wait);
    const tappedAt = Date.now() - t0;
    if (tab) await tab.tap().catch(() => {});
    await page.waitForLoadState('load').catch(() => {}); await sleep(8000);
    const all = await page.evaluate(() => ({ ev: window.__ev, ls: window.__ls }));
    await ctx.close();
    return { names: [`tabs there at ${shownAt} ms, tapped at ${tappedAt} ms`], steps: [{ step: 'early tap', ...all }], inp: Math.max(0, ...all.ev.map((e) => e.dur)), cls: cls(all.ls), all };
  }
  await page.goto(URL_, { waitUntil: 'load', timeout: 90000 });
  await sleep(6000);
  const steps = [];
  const tabs = await page.$$('[role="tab"]');
  const names = await Promise.all(tabs.map((t) => t.innerText().then((s) => s.trim().slice(0, 30))));
  const order = [...names.keys()].slice(1).concat([0]);
  for (const i of order) {
    const before = await page.evaluate(() => [window.__ev.length, window.__ls.length]);
    await tabs[i].scrollIntoViewIfNeeded(); await tabs[i].tap();
    await sleep(3000);
    const r = await page.evaluate(([a, b]) => ({ ev: window.__ev.slice(a), ls: window.__ls.slice(b) }), before);
    steps.push({ step: `tab ${names[i]}`, ...r });
  }
  const before = await page.evaluate(() => [window.__ev.length, window.__ls.length]);
  for (let y = 0; y < 30; y++) { await page.mouse.wheel(0, 600); await sleep(250); }
  await sleep(2000);
  steps.push({ step: 'scroll', ...(await page.evaluate(([a, b]) => ({ ev: window.__ev.slice(a), ls: window.__ls.slice(b) }), before)) });
  const all = await page.evaluate(() => ({ ev: window.__ev, ls: window.__ls }));
  await ctx.close();
  return { names, steps, inp: Math.max(0, ...all.ev.map((e) => e.dur)), cls: cls(all.ls), all };
}

const browser = await chromium.launch({ headless: false, args: ['--window-position=-2400,0'] });
const runs = [];
for (let i = 0; i < LOADS; i++) {
  const r = await visit(browser); runs.push(r);
  console.log(`load ${i + 1}: worst tap ${Math.round(r.inp)} ms, layout shift ${r.cls.toFixed(3)} (Google's way); tabs: ${r.names.join(' | ')}`);
  for (const s of r.steps) {
    const ev = s.ev.sort((a, b) => b.dur - a.dur)[0];
    const sh = s.ls.filter((x) => !x.input).reduce((a, x) => a + x.value, 0);
    console.log(`  ${s.step.padEnd(28)} ${ev ? `${Math.round(ev.dur)} ms (wait ${Math.round(ev.input)}, work ${Math.round(ev.proc)}, paint ${Math.round(ev.pres)}) ${ev.name}` : 'no slow event'}  shift ${sh.toFixed(3)}${s.ls.some((x) => x.input) ? ' (+ input-excused ' + s.ls.filter((x) => x.input).reduce((a, x) => a + x.value, 0).toFixed(3) + ')' : ''}`);
    for (const x of s.ls.filter((q) => !q.input && q.value > 0.01)) console.log(`      +${x.value.toFixed(3)} at ${Math.round(x.t)} ms: ${x.src.slice(0, 3).map((q) => `${q.el} y${q.from[0]}->${q.to[0]} h${q.from[1]}->${q.to[1]}`).join('; ')}`);
  }
}
await browser.close();
const file = join(OUT, `${new Date().toISOString().slice(0, 10)}-${WIDTH}-${new URL(URL_).pathname.replace(/\W+/g, '-')}.json`);
writeFileSync(file, JSON.stringify({ url: URL_, width: WIDTH, runs }, null, 1));
console.log(file);

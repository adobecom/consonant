#!/usr/bin/env node
// Does the way a visitor arrives change how fast adobe.com's server answers a page? For each
// arrival, a few fresh loads: server response time (TTFB), redirects, and the response headers that
// say whether a stored (cached) copy was served. Campaign tags get new values on every load, as
// real ad clicks do. No throttling: this times the server, not the phone. Headed Chrome, off screen.
//   node scorecard/cache-test.mjs [--loads=5] [--page=/acrobat/plans.html]
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEACONS } from './live-swap.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=') ?? d;
const LOADS = Number(arg('loads', 5));
const PAGE = arg('page', '/acrobat/plans.html');
const O = 'https://www.adobe.com';
const rnd = () => Math.floor(Math.random() * 1e15);
const ARRIVALS = {
  'plain address': () => `${O}${PAGE}`,
  'same tags every time': () => `${O}${PAGE}?sdid=VBF1KHBK&mv=social&mv2=paidsoc`,
  'new ad tags each click': () => `${O}${PAGE}?sdid=VBF1KHBK&mv=social&mv2=paidsoc&ad_id=${rnd()}&adset_id=${rnd()}&campaign_id=${rnd()}`,
  'Google click id': () => `${O}${PAGE}?gclid=${rnd().toString(36)}${rnd().toString(36)}`,
  ...(PAGE === '/acrobat/plans.html' ? { 'via /acrobat/pricing.html': () => `${O}/acrobat/pricing.html` } : {}),
};
const KEEP = /^(x-cache|x-served-by|age|cache-control|cdn-cache|x-cache-hits|server-timing|akamai|x-akamai|via|x-check-cacheable|surrogate|cf-cache|x-fastly|fastly)/i;

async function load(browser, url) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.route('**/*', (r) => (BEACONS.some((re) => re.test(r.request().url())) ? r.abort() : r.continue()));
  const page = await ctx.newPage();
  const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  const t = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { ttfb: n.responseStart, redirect: n.redirectEnd - n.redirectStart, redirects: n.redirectCount, request: n.responseStart - n.requestStart }; });
  const chain = []; let q = resp?.request(); while (q) { chain.unshift(q.url().replace(O, '').slice(0, 60)); q = q.redirectedFrom(); }
  const h = Object.fromEntries(Object.entries((await resp?.allHeaders()) ?? {}).filter(([k]) => KEEP.test(k)));
  await ctx.close();
  return { url, status: resp?.status(), ttfb: Math.round(t.ttfb), serverWait: Math.round(t.request), redirectMs: Math.round(t.redirect), chain, headers: h };
}
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor((s.length - 1) / 2)]; };
const browser = await chromium.launch({ headless: false, channel: 'chrome', args: ['--window-position=-2400,-2400'] });
const report = {};
try {
  for (const [name, make] of Object.entries(ARRIVALS)) {
    const runs = []; for (let i = 0; i < LOADS; i++) runs.push(await load(browser, make()));
    report[name] = runs;
    const cache = runs.map((r) => r.headers['x-cache'] ?? r.headers['cdn-cache-status'] ?? r.headers['x-akamai-cache-status'] ?? '?').join(' ');
    console.log(`${name.padEnd(26)} TTFB ${runs.map((r) => r.ttfb).join('/')} (median ${med(runs.map((r) => r.ttfb))}) · server wait median ${med(runs.map((r) => r.serverWait))} · redirect ${med(runs.map((r) => r.redirectMs))} ms · cache: ${cache}`);
    if (runs[0].chain.length > 1) console.log(`${''.padEnd(26)} redirects: ${runs[0].chain.join(' → ')}`);
  }
  console.log('\nheaders on one plain load:', JSON.stringify(report['plain address'][0].headers).slice(0, 600));
  console.log('headers on one new-ad-tags load:', JSON.stringify(report['new ad tags each click'][0].headers).slice(0, 600));
} finally { await browser.close(); }
const OUT = join(PKG, 'generated/scorecard/cache-test'); mkdirSync(OUT, { recursive: true });
const file = join(OUT, `${new Date().toISOString().slice(0, 10)}${PAGE.replace(/[/.]/g, '-')}.json`);
writeFileSync(file, `${JSON.stringify(report, null, 1)}\n`); console.log(`\n${file}`);

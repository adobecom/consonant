#!/usr/bin/env node
// Live swap for the merch card: the real CC Pro plans page, loaded many times with M@S's card
// (/mas/libs/merch-card.js, on Lit) and many times with ours in its place (the M@S drop-in,
// src/blocks/merch-card/mas/merch-card.mas.js, no Lit), alternating, everything else identical.
// M@S's collection, sidenav, commerce.js and the fragment calls are the page's own in both arms.
//
//   node scorecard/merch-card-swap.mjs [--loads=20] [--only=phone|desktop] [--check]
// --check: one load per arm and device, a picture of the cards, and what rendered. Run it first.
// Writes generated/scorecard/merch-card-swap/<date>.json.
//
// Held equal: the page, its content and its prices (fetched live in both arms), cold cache per load
// (fresh profile), arms alternating. Outgoing measurement calls are blocked in both (BEACONS, as in
// live-swap.mjs); that list also stops Adobe Target's call, so LCP here has no Target wait in
// either arm (FINDINGS 2026-12-10: on the live page Target holds LCP second for second).
// Measured per load: LCP and its element; cards ready (the first visible card's price written);
// the /mas/libs JavaScript transferred; main-thread blocking before cards ready; layout shift.
// Headed Chrome, off screen: adobe.com refuses headless browsers.
import { chromium } from 'playwright';
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEACONS } from './live-swap.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const LOADS = Number(arg('loads', 20));
const CHECK = process.argv.includes('--check');
const ONLY = arg('only', null);
const URL_ = 'https://www.adobe.com/creativecloud/pro/plans.html';
const OUT = join(PKG, 'generated/scorecard/merch-card-swap');
mkdirSync(OUT, { recursive: true });

// The shared sheet without the homepage's page panel (src/page/panel.css: rules on main and Milo's
// rounded-corners section styles). The card uses none of it. Since C2-40 (2026-12-15) the panel only
// draws under the homepage's rolling hero, so it no longer restyles the plans page's tabs (80 px of
// padding: FINDINGS 2026-12-10); leaving it out now only keeps the card's file smaller.
export function withoutPagePanel(css) {
  const out = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    let depth = 1, j = open + 1;
    for (; j < css.length && depth; j++) depth += css[j] === '{' ? 1 : css[j] === '}' ? -1 : 0;
    const prelude = css.slice(i, open).replace(/\/\*[\s\S]*?\*\//g, '').trim();
    const body = css.slice(open + 1, j - 1);
    if (/^@(media|supports)/.test(prelude)) {
      const inner = withoutPagePanel(body);
      if (inner.trim()) out.push(`${prelude} {\n${inner}\n}`);
    } else if (!/^main\b/.test(prelude)) out.push(`${prelude} {${body}}`);
    i = j;
  }
  return out.join('\n');
}

// Ours, as one file, minified, as it would ship.
const bundle = join(PKG, 'generated/lit/merch-card.mas.js');
const noPanel = { name: 'no-page-panel', setup(b) { b.onLoad({ filter: /acom-shared\.css$/ }, (a) => ({ contents: withoutPagePanel(readFileSync(a.path, 'utf8')), loader: 'text' })); } };
await build({ entryPoints: [join(PKG, 'src/blocks/merch-card/mas/merch-card.mas.js')], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: bundle, legalComments: 'none', logLevel: 'warning', loader: { '.css': 'text' }, plugins: [noPanel] });
const OURS = {
  '/mas/libs/merch-card.js': ['text/javascript', readFileSync(bundle)],
};
const DEVICES = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, cpu: 4, net: { latency: 150, down: 4, up: 1.5 },
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, cpu: 1, net: null },
};

const OBSERVE = () => {
  const m = window.__mc = { lcp: [], long: [], cls: 0 };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) m.lcp.push({ t: e.startTime, el: `${e.element?.tagName?.toLowerCase() ?? ''}.${[...(e.element?.classList ?? [])].slice(0, 2).join('.')} "${(e.element?.textContent ?? '').trim().slice(0, 40)}"`, inCard: !!e.element?.closest?.('merch-card') || !!e.element?.getRootNode?.()?.host?.closest?.('merch-card') }); }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) m.long.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  const tick = () => {
    const card = [...document.querySelectorAll('merch-card')].find((c) => c.getBoundingClientRect().width > 0);
    const price = card?.querySelector('[is="inline-price"]') ?? card?.shadowRoot?.querySelector('[is="inline-price"]');
    if (!m.cardsReady && price && /\d/.test(price.textContent)) m.cardsReady = performance.now();
    if (!m.cardsReady) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

async function load(browser, arm, dev, shot) {
  const ctx = await browser.newContext({ viewport: dev.viewport, deviceScaleFactor: dev.deviceScaleFactor, isMobile: dev.isMobile, hasTouch: dev.hasTouch, userAgent: dev.userAgent });
  await ctx.route('**/*', (r) => {
    const u = r.request().url();
    if (BEACONS.some((re) => re.test(u))) return r.abort();
    const path = new URL(u).pathname;
    if (arm === 'ours' && new URL(u).hostname === 'www.adobe.com' && OURS[path]) return r.fulfill({ contentType: OURS[path][0], body: OURS[path][1] });
    return r.continue();
  });
  const page = await ctx.newPage();
  await page.addInitScript(OBSERVE);
  await page.addInitScript(() => { navigator.sendBeacon = () => true; });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: dev.cpu });
  if (dev.net) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: dev.net.latency, downloadThroughput: (dev.net.down * 1048576) / 8, uploadThroughput: (dev.net.up * 1048576) / 8 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)));
  await page.goto(URL_, { waitUntil: 'load', timeout: 90000 }).catch(() => {});
  await page.waitForFunction(() => window.__mc.cardsReady, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2000);
  const r = await page.evaluate(() => {
    const m = window.__mc;
    const last = m.lcp.at(-1) ?? {};
    const res = performance.getEntriesByType('resource');
    const mas = res.filter((e) => /\/mas\/libs\/.*\.js/.test(e.name));
    const ready = m.cardsReady ?? null;
    const visible = [...document.querySelectorAll('merch-card')].filter((c) => c.getBoundingClientRect().width > 0);
    return {
      lcp: Math.round(last.t ?? 0), lcpElement: last.el, lcpInCard: last.inCard,
      cardsReady: ready && Math.round(ready),
      masJsBytes: mas.reduce((n, e) => n + (e.transferSize || e.encodedBodySize || 0), 0), masFiles: mas.map((e) => e.name.replace(/.*\/mas\/libs\//, '')),
      blockingBeforeReady: Math.round(m.long.filter(([s]) => s < (ready ?? Infinity)).reduce((n, [, d]) => n + Math.max(0, d - 50), 0)),
      cls: Math.round(m.cls * 1000) / 1000,
      cards: visible.length, prices: visible.filter((c) => /\d/.test((c.querySelector('[is="inline-price"]') ?? c.shadowRoot?.querySelector('[is="inline-price"]'))?.textContent ?? '')).length,
      ours: visible.filter((c) => c.querySelector('.acom-merch-card-item')).length,
    };
  });
  r.errors = errors;
  if (shot) {
    await page.locator('merch-card').filter({ visible: true }).first().scrollIntoViewIfNeeded().catch(() => {});
    await page.waitForTimeout(800);
    await page.screenshot({ path: shot });
  }
  await ctx.close();
  return r;
}

const median = (xs) => { const s = xs.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const browser = await chromium.launch({ headless: false, channel: 'chrome', args: ['--window-position=-2400,-2400', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const report = { read: new Date().toISOString(), url: URL_, loads: CHECK ? 1 : LOADS, devices: {} };
const PICS = join(PKG, 'test-assets/merch-card');
mkdirSync(PICS, { recursive: true });
try {
  for (const [name, dev] of Object.entries(DEVICES)) {
    if (ONLY && ONLY !== name) continue;
    const runs = { mas: [], ours: [] };
    for (let i = 0; i < (CHECK ? 1 : LOADS); i++) {
      for (const arm of i % 2 ? ['ours', 'mas'] : ['mas', 'ours']) runs[arm].push(await load(browser, arm, dev, CHECK ? join(PICS, `swap-${arm}-${name}.png`) : null));
    }
    report.devices[name] = runs;
    console.log(`\n${name}, ${runs.mas.length} load(s) per arm:`);
    for (const [arm, rs] of Object.entries(runs)) {
      const m = (k) => median(rs.map((r) => r[k]));
      console.log(`  ${arm.padEnd(4)} LCP ${m('lcp')} ms · cards ready ${m('cardsReady')} ms · /mas/libs JS ${Math.round(m('masJsBytes') / 1024)} KB over the wire · blocking before ready ${m('blockingBeforeReady')} ms · CLS ${m('cls')}`);
      if (CHECK) for (const r of rs) console.log(`       ${r.cards} cards visible, ${r.prices} priced, ${r.ours} ours · LCP ${r.lcpElement}${r.lcpInCard ? ' [in a card]' : ''} · files ${r.masFiles.join(', ')}${r.errors.length ? `\n       errors: ${r.errors.join(' | ')}` : ''}`);
    }
  }
} finally { await browser.close(); }
const file = join(OUT, `${new Date().toISOString().slice(0, 10)}${CHECK ? '-check' : ''}.json`);
writeFileSync(file, `${JSON.stringify(report, null, 1)}\n`);
console.log(`\n${file.replace(PKG, '')}`);

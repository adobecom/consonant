#!/usr/bin/env node
// The merch card in a browser, both outputs on the same page (harness/merch-card/plain.html and
// lit.html): the contract's accessibility floor at 1440 and 390, pictures for the overlays, and a lab
// timing on a phone (4x slower CPU, 150 ms / 4 Mbps), each arm loaded fresh N times.
// Run npm run build:blocks and node scripts/build-merch-card-lit.mjs first.
//   node scripts/check-merch-card.mjs [--loads=10] [--no-timing] [--serve]
// Pictures to test-assets/merch-card/ (gitignored); timing to generated/scorecard/merch-card/<date>.json.
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  const file = join(PKG, normalize(decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(PKG) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));
});
const port = Number(process.env.PORT ?? 6012);
await new Promise((r) => server.listen(port, r));
const base = `http://localhost:${port}/harness/merch-card`;
const ARMS = { plain: `${base}/plain.html`, lit: `${base}/lit.html` };
if (process.argv.includes('--serve')) { console.log(`plain: ${ARMS.plain}\nlit:   ${ARMS.lit}`); await new Promise(() => {}); }

const { chromium } = await import('playwright');
const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const floor = JSON.parse(readFileSync(join(PKG, 'contracts/acom/merch-card/merch-card.defs.json'), 'utf8')).a11y.floor.map((f) => f.id);
const PICS = join(PKG, 'test-assets/merch-card');
mkdirSync(PICS, { recursive: true });
const browser = await chromium.launch();
const problems = [], checked = new Set();
const expect = (id, where, ok, what) => { checked.add(id); if (!ok) problems.push(`${where} ${id}: ${what}`); };
// Icons are live adobe.com files: answered with a blank picture so the check runs offline.
const BLANK = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"/>';

for (const [arm, url] of Object.entries(ARMS)) {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const where = `${arm} ${w}`;
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.route(/^https:\/\/www\.adobe\.com\//, (r) => r.fulfill({ contentType: 'image/svg+xml', body: BLANK }));
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url);
    await page.waitForFunction(() => document.querySelectorAll('.acom-merch-card-item .acom-price-group .price').length === 4);
    if (errors.length) problems.push(`${where}: page errors: ${errors.join('; ')}`);
    await page.screenshot({ path: join(PICS, `ours-${arm}-${w}.png`), fullPage: true });

    const s = await page.evaluate(() => [...document.querySelectorAll('.acom-merch-card-item')].map((c) => ({
      h3: c.querySelector('h3')?.id ?? null,
      described: [...c.querySelectorAll('.acom-merch-card-ctas a')].map((a) => a.getAttribute('aria-describedby')),
      named: [...c.querySelectorAll('.acom-merch-card-ctas a')].map((a) => !a.hasAttribute('aria-label') && a.textContent.trim().length > 0),
      box: c.querySelector('.s2a-checkbox input')?.type,
      boxName: c.querySelector('.s2a-checkbox')?.textContent.trim(),
      decorative: [...c.querySelectorAll('img')].every((i) => i.alt === '') && [...c.querySelectorAll('svg')].every((x) => x.getAttribute('aria-hidden') === 'true'),
    })));
    expect('a11y-mc-name', where, s.length === 4 && s.every((c) => c.h3 && c.described.every((d) => d === c.h3) && c.named.every(Boolean)), JSON.stringify(s.map((c) => [c.h3, c.described])));
    expect('a11y-mc-decorative', where, s.every((c) => c.decorative), 'an icon is not decorative');

    // a11y-mc-checkbox: a real checkbox, named by its label, Space toggles it.
    const box = page.locator('.acom-merch-card-item').first().locator('.s2a-checkbox input');
    const boxName = await page.getByRole('checkbox', { name: /Adobe Stock/ }).count();
    await box.focus();
    await page.keyboard.press('Space');
    expect('a11y-mc-checkbox', where, s[0].box === 'checkbox' && boxName >= 1 && await box.isChecked(), `type ${s[0].box}, named ${boxName}`);

    // a11y-mc-accordion: in the tab order after the buttons, Enter opens it, the state is announced.
    await page.locator('.acom-merch-card-item').first().locator('.acom-merch-card-ctas a').last().focus();
    await page.keyboard.press('Tab');
    const onToggle = await page.evaluate(() => document.activeElement?.matches('summary.acom-merch-card-included-toggle'));
    // What a screen reader is told: Chrome's accessibility tree, the toggle's expanded state.
    const cdp = await page.context().newCDPSession(page);
    const expanded = async () => (await cdp.send('Accessibility.getFullAXTree')).nodes.find((n) => n.name?.value === "See what's included")
      ?.properties?.find((x) => x.name === 'expanded')?.value.value;
    const before = await expanded();
    await page.keyboard.press('Enter');
    const after = await expanded();
    expect('a11y-mc-accordion', where, onToggle && before === false && after === true, `focus on toggle ${onToggle}, expanded ${before} then ${after}`);
    await page.screenshot({ path: join(PICS, `ours-${arm}-${w}-open.png`), fullPage: true });

    // a11y-mc-axe: closed (reload) and open.
    for (const state of ['open', 'closed']) {
      if (state === 'closed') { await page.reload(); await page.waitForFunction(() => document.querySelectorAll('.acom-merch-card-item .price').length === 4); }
      await page.addScriptTag({ path: AXE });
      const v = await page.evaluate(async () => (await window.axe.run(document.querySelector('.merch-card'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} (${x.nodes.length})`));
      expect('a11y-mc-axe', `${where} ${state}`, !v.length, v.join(', '));
    }
    await page.close();
  }
}
for (const id of floor) if (!checked.has(id)) problems.push(`${id} is in the contract's floor but never checked here`);

// Lab timing: phone, each arm loaded fresh, alternating.
if (!process.argv.includes('--no-timing')) {
  const LOADS = Number(arg('loads', 10));
  const runs = { plain: [], lit: [] };
  for (let i = 0; i < LOADS; i++) {
    for (const [arm, url] of Object.entries(ARMS)) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
      await ctx.route(/^https:\/\/www\.adobe\.com\//, (r) => r.fulfill({ contentType: 'image/svg+xml', body: BLANK }));
      const page = await ctx.newPage();
      await page.addInitScript(() => { window.__long = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(e.duration))).observe({ type: 'longtask', buffered: true }); });
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (4 * 1048576) / 8, uploadThroughput: (1.5 * 1048576) / 8 });
      await page.goto(url);
      await page.waitForFunction(() => window.cardsDrawn);
      runs[arm].push(await page.evaluate(() => {
        const js = performance.getEntriesByType('resource').filter((e) => /\.js$/.test(e.name));
        return { drawn: Math.round(window.cardsDrawn), jsBytes: js.reduce((n, e) => n + e.encodedBodySize, 0), jsFiles: js.length, blocking: Math.round(window.__long.reduce((n, d) => n + Math.max(0, d - 50), 0)) };
      }));
      await ctx.close();
    }
  }
  const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor((s.length - 1) / 2)]; };
  const summary = Object.fromEntries(Object.entries(runs).map(([k, v]) => [k, { loads: v.length, drawnMedian: med(v.map((r) => r.drawn)), drawn: v.map((r) => r.drawn), jsBytes: v[0].jsBytes, jsFiles: v[0].jsFiles, blockingMedian: med(v.map((r) => r.blocking)) }]));
  for (const [k, v] of Object.entries(summary)) console.log(`lab, phone: ${k.padEnd(5)} cards drawn at ${v.drawnMedian} ms (median of ${v.loads}) · ${v.jsFiles} JS files, ${v.jsBytes} B over the wire (no gzip on this server) · blocking ${v.blockingMedian} ms`);
  const dir = join(PKG, 'generated/scorecard/merch-card');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${new Date().toISOString().slice(0, 10)}.json`), `${JSON.stringify({ read: new Date().toISOString(), setup: 'phone 390x844, 4x CPU, 150 ms / 4 Mbps; local server, no gzip; icons stubbed; commerce stubbed (harness/merch-card/fill-commerce.js)', summary, runs }, null, 1)}\n`);
}
await browser.close();
server.close();
for (const p of problems) console.log(`FAIL ${p}`);
console.log(problems.length ? `\n${problems.length} problem(s).` : `Merch card: every floor item holds on both outputs at 1440 and 390 (${[...checked].join(', ')}).`);
process.exit(problems.length ? 1 : 0);

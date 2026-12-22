#!/usr/bin/env node
// C2-40: does our shared sheet restyle a page that isn't the homepage? Loads a live page three
// ways and reads every section that authors Milo's rounded-corners styles (box, padding, margin,
// radius) plus the page's layout shift:
//   milo   the page as shipped
//   before the shared sheet from git HEAD added to the head (panel rules on every page)
//   after  the shared sheet as built now (panel only under the homepage's rolling hero)
// One load each. Headed Chrome, off screen (adobe.com refuses headless); measurement calls blocked.
//   node scorecard/panel-scope.mjs [--url=https://www.adobe.com/creativecloud/pro/plans.html] [--width=1440]
//   Writes generated/scorecard/panel-scope/<page>-<width>.json
import { chromium } from 'playwright';
import { execSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEACONS } from './live-swap.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=') ?? d;
const URL_ = arg('url', 'https://www.adobe.com/creativecloud/pro/plans.html');
const WIDTH = Number(arg('width', 1440));
const SHEETS = {
  milo: null,
  before: execSync('git show HEAD:acom/milo/styles/acom-shared.css', { cwd: PKG, encoding: 'utf8' }),
  after: readFileSync(join(PKG, 'milo/styles/acom-shared.css'), 'utf8'),
};

const browser = await chromium.launch({ headless: false, channel: 'chrome', args: ['--window-position=-2400,-2400', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const out = { url: URL_, width: WIDTH, read: new Date().toISOString(), arms: {} };
for (const [arm, css] of Object.entries(SHEETS)) {
  const ctx = await browser.newContext({ viewport: { width: WIDTH, height: 900 } });
  await ctx.route('**/*', (r) => (BEACONS.some((re) => re.test(r.request().url())) ? r.abort() : r.continue()));
  const page = await ctx.newPage();
  await page.addInitScript((sheet) => {
    window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    if (sheet) document.addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { id: 'acom-shared-test', textContent: sheet })));
  }, css);
  await page.goto(URL_, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(6000);
  out.arms[arm] = await page.evaluate(() => ({
    cls: Math.round(window.__cls * 1000) / 1000,
    sheet: !!document.getElementById('acom-shared-test'),
    sections: [...document.querySelectorAll('main .section.rounded-corners-top, main .section.rounded-corners-bottom')].map((s) => {
      const cs = getComputedStyle(s); const b = s.getBoundingClientRect();
      return { classes: s.className, top: Math.round(b.top + scrollY), height: Math.round(b.height), paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom, radius: cs.borderTopLeftRadius };
    }),
  }));
  await ctx.close();
  console.log(arm, JSON.stringify(out.arms[arm]));
}
await browser.close();
const dir = join(PKG, 'generated/scorecard/panel-scope');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, `${new URL(URL_).pathname.replace(/\W+/g, '-').replace(/^-|-$/g, '')}-${WIDTH}.json`), `${JSON.stringify(out, null, 2)}\n`);

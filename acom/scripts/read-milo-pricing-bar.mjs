#!/usr/bin/env node
// Pricing evidence from the live page (/pricing.html), Milo's product-pricing filter bar:
//  1. when it stacks (search above the pills) and unstacks during load, with the widths its JS
//     decided on, and every layout shift;
//  2. at rest, every piece's box, type, color, radius and gap (heading, bar, pills, search, first
//     card row).
// Browser's own user agent, beacons blocked, headed (adobe.com refuses headless).
//   node scripts/read-milo-pricing-bar.mjs [--widths=1920,1440,1280,1024,375] [--loads=2]
// Writes contracts/acom/pricing/pricing.milo.evidence.json.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BEACONS } from '../scorecard/live-swap.mjs';

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=') ?? d;
const WIDTHS = arg('widths', '1920,1440,1280,1024,375').split(',').map(Number);
const LOADS = Number(arg('loads', 2));
const OUT = fileURLToPath(new URL('../contracts/acom/pricing/pricing.milo.evidence.json', import.meta.url));

const TRACE = () => {
  window.__log = [];
  const snap = (why) => { const bar = document.querySelector('.product-pricing-filter-bar'); if (!bar) return; const pills = bar.querySelector('.product-pricing-filter-pills');
    window.__log.push({ t: Math.round(performance.now()), why, stacked: bar.hasAttribute('data-stacked'), barWidth: bar.clientWidth, viewport: innerWidth,
      pillWidths: pills ? [...pills.children].map((e) => e.offsetWidth) : [] }); };
  new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'attributes') snap('data-stacked changed'); else if ([...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('.product-pricing-filter-bar') || n.querySelector?.('.product-pricing-filter-bar')))) snap('bar added'); } })
    .observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-stacked'] });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__log.push({ t: Math.round(e.startTime), why: 'layout shift', value: +e.value.toFixed(3),
    moved: (e.sources || []).map((s) => `${s.node?.className || s.node?.nodeName}`.slice(0, 60)) }); }).observe({ type: 'layout-shift', buffered: true });
};

const MEASURE = () => {
  const px = (v) => Math.round(parseFloat(v) * 100) / 100;
  const piece = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return { box: [r.x, r.y + scrollY, r.width, r.height].map((v) => Math.round(v * 10) / 10), font: `${cs.fontWeight} ${px(cs.fontSize)}/${cs.lineHeight} ${cs.fontFamily.split(',')[0]}`,
      color: cs.color, background: cs.backgroundColor, border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`, radius: cs.borderTopLeftRadius,
      padding: cs.padding, gap: cs.gap, text: (el.innerText || el.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 40) }; };
  const bar = document.querySelector('.product-pricing-filter-bar');
  return {
    stacked: bar?.hasAttribute('data-stacked'),
    heading: piece(document.querySelector('main h1')),
    bar: piece(bar),
    row: piece(bar?.querySelector('.product-pricing-filter-row')),
    pills: [...(bar?.querySelectorAll('.product-pricing-filter-pills > *') ?? [])].map((p) => ({ ...piece(p), selected: !!p.querySelector('input:checked') || p.matches('.product-pricing-filter-trigger') })),
    search: piece(bar?.querySelector('.product-pricing-filter-search')),
    searchInput: piece(bar?.querySelector('.product-pricing-filter-search-input')),
    collection: piece(document.querySelector('merch-card-collection')),
    firstRow: [...document.querySelectorAll('merch-card-collection merch-card')].slice(0, 4).map((c) => { const r = c.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height].map(Math.round); }),
  };
};

const browser = await chromium.launch({ headless: false, args: ['--window-position=-2400,0'] });
const out = { url: 'https://www.adobe.com/pricing.html', read: new Date().toISOString(), widths: {} };
for (const width of WIDTHS) {
  const loads = [];
  for (let i = 0; i < LOADS; i++) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, isMobile: width < 800, hasTouch: width < 800 });
    await ctx.route('**/*', (r) => (BEACONS.some((re) => re.test(r.request().url())) ? r.abort() : r.continue()));
    const page = await ctx.newPage();
    await page.addInitScript(TRACE);
    await page.addInitScript(() => { navigator.sendBeacon = () => true; });
    await page.goto(out.url, { waitUntil: 'load', timeout: 90000 });
    await page.waitForTimeout(5000);
    const trace = await page.evaluate(() => window.__log);
    const rest = i === 0 ? await page.evaluate(MEASURE) : undefined;
    loads.push({ trace, ...(rest ? { rest } : {}) });
    await ctx.close();
  }
  out.widths[width] = loads;
  const shift = loads.map((l) => l.trace.filter((x) => x.why === 'layout shift').reduce((a, x) => a + x.value, 0).toFixed(3));
  const first = loads[0].trace.filter((x) => x.why !== 'layout shift').map((x) => `${x.t}ms ${x.stacked ? 'stacked' : 'one row'} bar ${x.barWidth}`).join(' → ');
  console.log(`${width}: shift ${shift.join(', ')} · ${first} · at rest ${loads[0].rest.stacked ? 'stacked' : 'one row'}, search ${loads[0].rest.search?.box?.[2]} wide`);
}
await browser.close();
writeFileSync(OUT, `${JSON.stringify(out, null, 1)}\n`);
console.log(`Wrote ${OUT}`);

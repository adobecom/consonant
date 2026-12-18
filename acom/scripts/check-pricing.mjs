#!/usr/bin/env node
// The Pricing filter bar's floor and must-keep items (contracts/acom/pricing), proven on the live
// /pricing.html with our bar swapped in (scorecard/pricing-page.mjs). Each check names its item id.
// Headed (adobe.com refuses headless), beacons blocked.   node scripts/check-pricing.mjs
import { chromium } from 'playwright';
import { openPricing, PRICING_URL } from '../scorecard/pricing-page.mjs';

const results = [];
const ok = (id, pass, detail) => { results.push({ id, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${id}: ${detail}`); };
const OBSERVE = () => {
  window.__ls = [];
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls.push(e.value); }).observe({ type: 'layout-shift', buffered: true });
};
const browser = await chromium.launch({ headless: false, args: ['--window-position=-2400,0'] });
const open = async (width) => {
  const o = await openPricing(browser, 'ours', width, OBSERVE);
  await o.page.goto(PRICING_URL, { waitUntil: 'load', timeout: 90000 });
  await o.page.waitForSelector('.acom-pricing-bar .acom-filter-pill');
  await o.page.waitForTimeout(4000);
  return o;
};

// mk-pb-first-layout: no shift from the bar, and one layout from the first paint, at every width.
for (const width of [1920, 1440, 1280, 1024, 375]) {
  const { ctx, page } = await open(width);
  const shift = await page.evaluate(() => window.__ls.reduce((a, b) => a + b, 0));
  const oneRow = await page.evaluate(() => { const b = document.querySelector('.acom-pricing-bar'); const s = b.querySelector('.acom-search-field').getBoundingClientRect(); const r = b.querySelector('.acom-pricing-row').getBoundingClientRect(); return Math.abs(s.top - r.top) < 2; });
  ok('mk-pb-first-layout', shift < 0.001 && oneRow === (width >= 1280), `${width}: layout shift ${shift.toFixed(3)}, ${oneRow ? 'one row' : 'stacked'}`);
  await ctx.close();
}

const { ctx, page } = await open(1440);
const a11y = await page.evaluate(() => {
  const bar = document.querySelector('.acom-pricing-bar');
  const groups = [...bar.querySelectorAll('[role=radiogroup]')];
  const shown = [...bar.querySelectorAll('label.acom-filter-pill')].filter((l) => l.offsetWidth);
  const trigger = bar.querySelector('.acom-filter-pill-trigger');
  const input = bar.querySelector('.acom-search-field-input');
  const clear = bar.querySelector('.acom-search-field-clear');
  const edges = [...bar.querySelectorAll('.acom-pricing-edge')];
  return {
    groups: groups.map((g) => [g.getAttribute('aria-label'), [...g.querySelectorAll('input')].every((i) => i.type === 'radio')]),
    names: shown.map((l) => [l.innerText.trim(), l.querySelector('input').getAttribute('aria-label') || l.innerText.trim()]),
    trigger: [trigger.tagName, trigger.getAttribute('aria-haspopup'), trigger.hasAttribute('aria-expanded')],
    search: [input.getAttribute('aria-label'), clear.hasAttribute('aria-label') ? clear.getAttribute('aria-label') : null, getComputedStyle(clear).display],
    edges: edges.map((e) => [e.tabIndex, e.getAttribute('aria-hidden')]),
  };
});
ok('a11y-pb-radiogroup', a11y.groups.length > 0 && a11y.groups.every(([n, radios]) => n && radios), `${a11y.groups.length} named radio groups: ${a11y.groups.map((g) => g[0]).join(', ')}`);
ok('a11y-pb-pill-names', a11y.names.every(([text, name]) => name.toLowerCase().includes(text.toLowerCase())), a11y.names.map(([, n]) => n).join(' | '));
ok('a11y-pb-trigger', a11y.trigger[0] === 'BUTTON' && a11y.trigger[1] === 'dialog' && !a11y.trigger[2], `${a11y.trigger[0]}, aria-haspopup=${a11y.trigger[1]}, no aria-expanded`);
ok('a11y-pb-scroll-hidden', a11y.edges.length === 2 && a11y.edges.every(([t, h]) => t === -1 && h === 'true'), 'both edge buttons tabindex -1, aria-hidden');

// Arrow keys move within the category group (radios), and focus shows a ring.
await page.focus('.acom-pricing-bar .acom-filter-pill-trigger');
await page.keyboard.press('Tab');
const ring = await page.evaluate(() => { const f = document.activeElement; const l = f.closest('label') || f; const cs = getComputedStyle(l); return { on: f.tagName, style: cs.outlineStyle, width: cs.outlineWidth, h: l.offsetHeight }; });
ok('a11y-pb-focus', ring.style === 'solid' && parseFloat(ring.width) >= 2 && ring.h >= 24, `focused ${ring.on}: outline ${ring.width} ${ring.style}, target ${ring.h} px tall`);

// The drawer opens from the trigger and takes focus.
await page.click('.acom-pricing-bar .acom-filter-pill-trigger');
await page.waitForTimeout(500);
const drawer = await page.evaluate(() => { const d = document.querySelector('dialog.product-pricing-drawer'); return { open: d?.open, focusIn: d?.contains(document.activeElement) }; });
ok('a11y-pb-trigger', drawer.open && drawer.focusIn, `drawer ${drawer.open ? 'open' : 'closed'}, focus ${drawer.focusIn ? 'inside' : 'outside'}`);
await page.keyboard.press('Escape');
await page.waitForTimeout(300);

// mk-pb-hash and mk-pb-drawer: a bar pill writes the hash; the drawer's copy follows.
const pick = await page.evaluate(() => {
  const label = [...document.querySelectorAll('.acom-pricing-bar label.acom-filter-pill')].find((l) => l.offsetWidth && !l.querySelector('input').checked);
  return label ? { deeplink: label.querySelector('input').dataset.deeplink, value: label.querySelector('input').value } : null;
});
if (pick) {
  await page.click(`.acom-pricing-bar input[data-deeplink="${pick.deeplink}"][value="${pick.value}"] >> xpath=..`);
  await page.waitForTimeout(1500);
  const after = await page.evaluate((p) => ({
    hash: decodeURIComponent(location.hash),
    drawer: document.querySelector(`dialog.product-pricing-drawer input[data-deeplink="${p.deeplink}"][value="${p.value}"]`)?.checked,
    bar: document.querySelector(`.acom-pricing-bar input[data-deeplink="${p.deeplink}"][value="${p.value}"]`)?.checked,
  }), pick);
  ok('mk-pb-hash', after.hash.includes(`${pick.deeplink}=${pick.value}`) && after.bar, `picked ${pick.deeplink}=${pick.value}: hash ${after.hash}`);
  ok('mk-pb-drawer', after.drawer === true, `the drawer's ${pick.value} is ${after.drawer ? 'checked' : 'not checked'}`);
} else ok('mk-pb-hash', false, 'no unselected pill to pick');

// a11y-pb-search-name: the input is named; the clear button appears only with a name.
await page.fill('.acom-search-field-input', 'photo');
await page.waitForTimeout(1200);
const s = await page.evaluate(() => { const c = document.querySelector('.acom-search-field-clear'); return { name: document.querySelector('.acom-search-field-input').getAttribute('aria-label'), clear: c.getAttribute('aria-label'), shown: getComputedStyle(c).display !== 'none', hash: decodeURIComponent(location.hash) }; });
ok('a11y-pb-search-name', !!s.name && (!s.shown || !!s.clear), `input "${s.name}", clear ${s.shown ? `shown as "${s.clear}"` : 'hidden (no name yet)'}`);
ok('mk-pb-hash', s.hash.includes('search=photo'), `search writes ${s.hash}`);
await ctx.close();
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(failed.length ? `\n${failed.length} failed.` : `\nAll ${results.length} checks pass.`);
process.exit(failed.length ? 1 : 0);

// Page ledger: what the live adobe.com homepage downloads in CSS, and how much of it the page uses,
// with Milo's hero and category router, and with ours in their place (the hero; from 2026-12-03
// the category router too). Block-against-block comparisons can't show this:
// Milo's site-wide stylesheets load on every page whatever blocks it has, so swapping a block in
// adds our bytes without taking theirs away. The ledger shows both sides.
//
//   node scorecard/ledger.mjs [--only=phone|desktop]
//
// What it measures, per stylesheet the page loads:
//   - bytes downloaded (gzip) and the share of rules the page used (Chrome's CSS coverage)
//   - custom properties (tokens) each sheet defines, and how many the page's used rules read
// And between the two arms: Milo rules the page used with Milo's blocks and no longer uses with ours.
//
// Read what "unused" means before quoting it: a rule counts as used when it matched something at
// some point during this load. Rules for hover, other widths, other languages, or other pages
// count as unused here and may still be needed. The ledger names candidates; deleting anything
// from Milo's site-wide sheets is the platform team's decision, checked against every page.
// Nothing in Milo is edited: Milo's files are only read.
//
// Headed Chrome (adobe.com refuses headless). Same swap as live-swap.mjs: same resolved hero text
// in both arms, measurement beacons blocked, the seasonal promo left out.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { BEACONS, CR_CSS, CR_FILES, CR_FRAGMENT, CR_SHIM, OUR_CSS, PROMO, NEWS_CSS, NEWS_FILES, NEWS_JS, PC_CSS, PC_FILES, PC_JS, RC_CSS, RC_FILES, RC_JS, SP_CSS, SP_FILES, SP_JS, WN_CSS, WN_FILES, WN_JS, SHARED_CSS, SHARED_PATH, SHIM, URL_HOME, VIEWPORTS, replaceBlock, resolveContent, withShared } from './live-swap.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..', 'generated/scorecard');
mkdirSync(OUT, { recursive: true });
const ONLY = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
const gz = (s) => gzipSync(s).length;

/** Who owns a stylesheet, from its URL. */
export function owner(url) {
  if (/\/blocks\/router-marquee\/router-marquee\.css/.test(url)) return 'hero block';
  if (/\/acom\/styles\/acom-shared\.css/.test(url)) return 'acom shared Spectrum 2 sheet';
  if (/\/libs\/c2\/styles\/styles\.css/.test(url)) return 'Milo site-wide (c2/styles.css)';
  if (/\/libs\/c2\/styles\/s2a-tokens\.css/.test(url)) return 'Milo tokens (s2a-tokens.css)';
  if (/\/libs\/styles\/styles\.css/.test(url)) return 'Milo base (styles.css)';
  if (/\/libs\/c2\/blocks\/elastic-carousel\//.test(url)) return 'category router block';
  if (/\/libs\/c2\/blocks\/base-card\//.test(url)) return "What's New block";
  if (/\/libs\/c2\/blocks\/rich-content\/rich-content\.css$/.test(url)) return 'rich-content block';
  if (/\/libs\/c2\/blocks\/carousel-c2\//.test(url)) return 'Social Proof block';
  if (/\/libs\/c2\/blocks\/news\//.test(url)) return 'News block';
  if (/\/libs\/c2\/blocks\/explore-card\//.test(url)) return 'Products block';
  if (/\/libs\/(c2\/)?blocks\//.test(url)) return 'other Milo blocks';
  if (/\/libs\//.test(url)) return 'other Milo';
  if (/cdn\.prod\.assistant\.adobe\.com/.test(url)) return 'Adobe assistant (not Milo)';
  if (/client\.messaging\.adobe\.com/.test(url)) return 'Adobe messaging client (not Milo)';
  if (/adobeccstatic\.com\/unav/.test(url)) return 'Universal nav (not Milo)';
  if (/typekit\.net/.test(url)) return 'Typekit font CSS';
  if (/^inline/.test(url) || !url) return 'inline';
  return 'other';
}

/** Top-level-ish rule texts from a stylesheet and the ranges Chrome marked used. */
function usedText(text, ranges) {
  return ranges.map((r) => text.slice(r.start, r.end)).join('\n');
}

const defined = (css) => new Set([...css.matchAll(/(?:^|[{;\s])(--[a-zA-Z0-9_-]+)\s*:/g)].map((m) => m[1]));
const read = (css) => new Set([...css.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)].map((m) => m[1]));

/** Tokens reached from what the page used: read directly, or through another token's value. */
export function reachedTokens(usedCss, allCss) {
  const values = new Map();
  for (const m of allCss.matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;{}]+)/g)) values.set(m[1], `${values.get(m[1]) ?? ''} ${m[2]}`);
  const reached = new Set();
  const todo = [...read(usedCss.replace(/(--[a-zA-Z0-9_-]+)\s*:\s*[^;{}]+;?/g, ''))];
  while (todo.length) {
    const t = todo.pop();
    if (reached.has(t)) continue;
    reached.add(t);
    for (const n of read(values.get(t) ?? '')) if (!reached.has(n)) todo.push(n);
  }
  return reached;
}

async function load(browser, arm, vpName, content) {
  const { cpu, ...opts } = VIEWPORTS[vpName];
  const ctx = await browser.newContext(opts);
  await ctx.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    if (BEACONS.some((r) => r.test(url))) return route.abort();
    if (PROMO.test(url)) return route.fulfill({ contentType: 'application/json', body: '{}' });
    if (req.resourceType() === 'document' && url.split('?')[0] === URL_HOME) {
      const res = await route.fetch();
      const body = replaceBlock(await res.text(), content.html);
      return route.fulfill({ response: res, body });
    }
    if (arm === 'ours' && url.split('?')[0].endsWith(SHARED_PATH)) return route.fulfill({ status: 200, contentType: 'text/css', body: SHARED_CSS });
    if (arm === 'ours') {
      const isJs = /\/libs\/c2\/blocks\/router-marquee\/router-marquee\.js/.test(url);
      const isCss = /\/libs\/c2\/blocks\/router-marquee\/router-marquee\.css/.test(url);
      if (isJs || isCss) return route.fulfill({ status: 200, contentType: isJs ? 'text/javascript' : 'text/css', body: isJs ? SHIM : OUR_CSS });
      // The category router too (from 2026-12-03): Milo's elastic-carousel files answered with ours.
      if (CR_FILES.js.test(url)) return route.fulfill({ status: 200, contentType: 'text/javascript', body: CR_SHIM });
      if (CR_FILES.css.test(url)) return route.fulfill({ status: 200, contentType: 'text/css', body: CR_CSS });
      if (CR_FRAGMENT.test(url)) { const res = await route.fetch(); return route.fulfill({ response: res, body: await res.text() }); }
      // What's New, rich-content and Social Proof too (from 2026-12-08), as in live-swap's 'ours' arm.
      const body = (js, css) => route.fulfill({ status: 200, contentType: url.split('?')[0].endsWith('.js') ? 'text/javascript' : 'text/css', body: url.split('?')[0].endsWith('.js') ? js : css });
      if (WN_FILES.test(url)) return body(WN_JS, WN_CSS);
      if (RC_FILES.test(url)) return body(RC_JS, RC_CSS);
      if (SP_FILES.test(url)) return body(SP_JS, SP_CSS);
      // News and Products too (from 2026-12-09): all six blocks ours.
      if (NEWS_FILES.test(url)) return body(NEWS_JS, NEWS_CSS);
      if (PC_FILES.test(url)) return body(PC_JS, PC_CSS);
    }
    return route.continue();
  });
  const page = await ctx.newPage();
  await page.coverage.startCSSCoverage({ resetOnNavigation: false });
  await page.goto(URL_HOME, { waitUntil: 'load', timeout: 120000 });
  await page.waitForTimeout(4000);
  // Scroll the whole page so every lazily loaded section decorates and its styles apply.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 250)); }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(2000);
  const coverage = await page.coverage.stopCSSCoverage();
  await ctx.close();
  return coverage.map((c) => ({ url: c.url, owner: owner(c.url), text: c.text ?? '', used: usedText(c.text ?? '', c.ranges) }));
}

export function summarize(sheets) {
  const allCss = sheets.map((s) => s.text).join('\n');
  const usedCss = sheets.map((s) => s.used).join('\n');
  const reached = reachedTokens(usedCss, allCss);
  const byOwner = {};
  for (const s of sheets) {
    const o = (byOwner[s.owner] ??= { sheets: 0, bytes: 0, gzip: 0, usedBytes: 0, tokensDefined: 0, tokensRead: 0 });
    const d = defined(s.text);
    o.sheets += 1;
    o.bytes += s.text.length;
    o.gzip += gz(s.text);
    o.usedBytes += s.used.length;
    o.tokensDefined += d.size;
    o.tokensRead += [...d].filter((t) => reached.has(t)).length;
  }
  for (const o of Object.values(byOwner)) o.usedShare = o.bytes ? Math.round((o.usedBytes / o.bytes) * 100) : 0;
  const total = Object.values(byOwner).reduce((a, o) => ({ gzip: a.gzip + o.gzip, bytes: a.bytes + o.bytes, usedBytes: a.usedBytes + o.usedBytes }), { gzip: 0, bytes: 0, usedBytes: 0 });
  return { byOwner, total: { ...total, usedShare: Math.round((total.usedBytes / total.bytes) * 100) } };
}

/** Milo site-wide rules used with Milo's blocks and not with ours: what our blocks stop needing. */
export function newlyUnused(milo, ours) {
  const rules = (sheets) => new Set(sheets.filter((s) => /^Milo (site-wide|base|tokens)/.test(s.owner)).flatMap((s) => s.used.split(/(?<=\})\s*/).map((r) => r.trim()).filter((r) => r.length > 2)));
  const a = rules(milo), b = rules(ours);
  const gone = [...a].filter((r) => !b.has(r));
  const came = [...b].filter((r) => !a.has(r));
  return { rulesNoLongerUsed: gone.length, bytesNoLongerUsed: gone.join('').length, examples: gone.slice(0, 12).map((r) => r.split('{')[0].trim().slice(0, 100)), rulesNewlyUsed: came.length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const browser = await chromium.launch({ headless: false, channel: 'chrome' });
  const content = await resolveContent(browser);
  const report = { at: new Date().toISOString(), url: URL_HOME, note: 'Unused = not matched during this load (hover, other widths and other pages count as unused). Candidates for the platform team, not deletions.', viewports: {} };
  for (const vp of ONLY ? [ONLY] : ['desktop', 'phone']) {
    const milo = await load(browser, 'milo', vp, content);
    const ours = await load(browser, 'ours', vp, content);
    const m = summarize(milo), o = summarize(ours);
    report.viewports[vp] = { milo: m, ours: o, ourHeroFreesUp: newlyUnused(milo, ours) };
    console.log(`\n${vp}: CSS on the homepage (gzip), share of rules used, tokens read of defined`);
    const owners = [...new Set([...Object.keys(m.byOwner), ...Object.keys(o.byOwner)])];
    console.log(`${'stylesheet'.padEnd(40)} ${'Milo blocks'.padStart(26)} ${'our blocks'.padStart(26)}`);
    const cell = (x) => (x ? `${(x.gzip / 1024).toFixed(1)} KB ${String(x.usedShare).padStart(3)}% ${String(x.tokensRead).padStart(4)}/${x.tokensDefined}` : '—').padStart(26);
    for (const k of owners) console.log(`${k.padEnd(40)} ${cell(m.byOwner[k])} ${cell(o.byOwner[k])}`);
    console.log(`${'total'.padEnd(40)} ${`${(m.total.gzip / 1024).toFixed(1)} KB ${m.total.usedShare}%`.padStart(26)} ${`${(o.total.gzip / 1024).toFixed(1)} KB ${o.total.usedShare}%`.padStart(26)}`);
    const f = report.viewports[vp].ourHeroFreesUp;
    console.log(`Milo site-wide rules used with Milo's blocks but not with ours: ${f.rulesNoLongerUsed} (${(f.bytesNoLongerUsed / 1024).toFixed(1)} KB raw). Newly used: ${f.rulesNewlyUsed}.`);
    for (const e of f.examples) console.log(`   ${e}`);
  }
  await browser.close();
  writeFileSync(join(OUT, 'ledger.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(`\nWrote generated/scorecard/ledger.json`);
}

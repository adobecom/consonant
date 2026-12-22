#!/usr/bin/env node
// Wiring parity (C2-65): what Milo's page wiring sees with our blocks swapped in must match what it
// sees with Milo's own blocks. Each test page loads twice (Milo's blocks; ours as drop-ins, under
// Milo's names) in three locales: en-US, de (another locale: Milo localizes links) and kr (every
// authored button reads 무료 체험판, so Korea's free-trial rule must remove it). Compared per page:
//   labels    every analytics label (daa-lh) on sections and blocks, in order
//   links     every link's address in the page body (localized), as a set; links within
//             the page itself (a carousel's slide anchors) are left out
//   kr        how many free-trial buttons are left (the rule removes them on /kr)
//   mep       en-US again with a personalization manifest (C2-69): the same personalized text
//             and links come through
// And in en-US, after 6 s of autoplay and a pointer over each block (C2-70):
//   inner     every analytics label inside the blocks (daa-lh below the block's own), as a set
//   link      every link label (daa-ll) on screen, as a set, with its position number set aside
//             (Milo's router marquee numbers three copies of its links; ours builds one, d-rm-link-positions)
//   events    every analytics event sent (_satellite.track), as a set; slide-seen events only up to
//             the slide both arms reached (autoplay timing differs by a frame or two)
//   status    each block's load status (data-block-status), and nothing data-failed
//   preload   the files Milo preloads for the page (modulepreload, preload)
//   node scripts/check-wiring-parity.mjs            exit 1 on any difference
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { start } from './serve-milo.mjs';

const PORT = 6231;
const HARNESS = new URL('../harness/milo/', import.meta.url);
// [name, Milo's page, the drop-in page (ours under Milo's names); null: Milo's page with the swap meta]
const PAGES = [
  ['router-marquee', 'milo.html', null],
  ['category-router', 'category-router-milo.html', 'category-router.html'],
  ['whats-new', 'whats-new-milo.html', 'whats-new.html'],
  ['social-proof', 'social-proof-milo.html', 'social-proof.html'],
  ['news', 'news-milo.html', 'news.html'],
  ['products', 'products-milo.html', 'products.html'],
  ['tabs', 'tabs-milo.html', 'tabs.html'],
  ['pdp-headings', 'pdp-headings-milo.html', 'pdp-headings.html'],
];
const LOCALES = ['', '/de', '/kr', 'mep']; // 'mep': en-US with the personalization manifest
const KR = '무료 체험판';

const scripts = readFileSync(new URL('scripts.js', HARNESS), 'utf8').replace(
  "locales: { '': { ietf: 'en-US', tk: 'hah7vzn.css' } }",
  "locales: { '': { ietf: 'en-US', tk: 'hah7vzn.css' }, de: { ietf: 'de-DE', tk: 'hah7vzn.css' }, kr: { ietf: 'ko-KR', tk: 'zfo3ouc.css' } }",
);
if (!scripts.includes("kr: { ietf: 'ko-KR'")) throw new Error('harness scripts.js changed: update the locale config here');

// Personalization (C2-69): a manifest that changes something inside each block on the page, by the
// terms real manifests use (the block's name and number, its rows and cells, its CTAs, its
// headings). Milo applies it to the authored page before any block runs (checkForPageMods), so a
// drop-in must read the changed table as Milo's block does. Inline HTML, not fragments, so the
// test needs no other files.
const MEP = (names) => ({ ':type': 'sheet', data: names.flatMap((n) => [
  { action: 'replaceContent', selector: `${n}1 any-header`, all: `MEP ${n} heading` },
  { action: 'replaceContent', selector: `${n}1 primary-cta`, all: `MEP ${n} cta` },
  { action: 'removeContent', selector: `${n}1 secondary-cta`, all: '' },
  // The first real link: icons and videos are authored as links to .svg/.mp4 (an authoring shape,
  // not a link a manifest would retarget).
  { action: 'replaceContent', selector: `${n}1 a:not([href$=".svg"]):not([href$=".mp4"]) #_href`, all: '/mep-link.html' },
]) });
const NOT_BLOCKS = ['section-metadata', 'block-group-start', 'block-group-end'];
const blockNames = (html) => [...new Set([...html.slice(html.indexOf('<main>')).matchAll(/<div class="([a-z][\w-]*)/g)].map((x) => x[1]))]
  .filter((n) => !NOT_BLOCKS.includes(n));

function page(file, { swap, locale, mep }) {
  let html = readFileSync(new URL(file, HARNESS), 'utf8');
  if (mep) html = html.replace('<head>', '<head>\n  <meta name="personalization" content="/mep-test.json">');
  if (swap && !html.includes('name="acom-libs"')) html = html.replace('<head>', '<head>\n  <meta name="acom-libs" content="/swap-libs">');
  if (!swap) html = html.replace(/\s*<meta name="acom-libs"[^>]*>/, '');
  // Links to adobe.com become localizable; on /kr every authored button reads as a free trial.
  if (locale === '/kr') html = html.replace(/<(strong|em)>(\s*)<a ([^>]*)>[\s\S]*?<\/a>/g, (_, t, sp, attrs) => `<${t}>${sp}<a ${attrs}>${KR}</a>`);
  return html;
}

const read = () => {
  const here = location.pathname;
  const main = document.querySelector('main') ?? document.body;
  return {
    labels: [...main.querySelectorAll('[daa-lh]')].filter((e) => e.matches('.section, [data-block]')).map((e) => e.getAttribute('daa-lh')),
    links: [...main.querySelectorAll('a[href]')].map((a) => new URL(a.href)).filter((u) => u.pathname !== here).map((u) => u.pathname + u.hash).filter((h) => !/\.(svg|mp4|png|jpe?g|webp)$/.test(h)).sort(),
    kr: [...main.querySelectorAll('a')].filter((a) => a.textContent.includes('무료 체험판')).length,
    mep: [...main.querySelectorAll('*')].filter((e) => e.children.length === 0 && /^MEP /.test(e.textContent.trim()))
      .map((e) => e.textContent.trim()).filter((t, i, all) => all.indexOf(t) === i).sort(), // which texts, not how many copies: Milo's router marquee draws each slide once per layout
    mepLinks: [...new Set([...main.querySelectorAll('a[href*="mep-link"]')].map((a) => a.textContent.trim()))].length,
    ours: main.querySelectorAll('[class*="acom-"]').length,
    inner: [...new Set([...main.querySelectorAll('[daa-lh]')].filter((e) => !e.matches('.section, [data-block]') && e.checkVisibility()).map((e) => e.getAttribute('daa-lh')))].sort(),
    // Icons authored as links to .svg files: on live, Milo turns them into pictures (their text is a full
    // address); our test pages author short paths, so Milo leaves them as links. Not a link a visitor uses.
    link: [...new Set([...main.querySelectorAll('[daa-ll]')].filter((e) => e.checkVisibility() && !/\.svg$/.test(e.getAttribute('href') ?? '')).map((e) => e.getAttribute('daa-ll').replace(/-\d+--/, '--')))].sort(),
    events: [...new Set(window.acomEvents ?? [])].sort(),
    status: [...main.querySelectorAll('[data-block-status]')].map((e) => `${e.classList[0]}:${e.dataset.blockStatus}`).concat([...main.querySelectorAll('[data-failed]')].map((e) => `${e.classList[0]}:failed`)),
    preload: [...new Set([...document.head.querySelectorAll('link[rel=modulepreload], link[rel=preload]')].map((l) => new URL(l.href).pathname.replace(/^\/swap-libs\//, '/libs/')))].sort(),
  };
};
// Milo's own events go through window._satellite.track (martech/helpers.js fireAnalyticsEvent): catch their names.
const catchEvents = () => { window.acomEvents = []; window._satellite = { track: (_, d) => window.acomEvents.push(d?.xdm?.web?.webInteraction?.name) }; };
// Bring every block's motion and hover into play: autoplay first, then a pointer over each block's first link.
async function exercise(p) {
  await p.waitForTimeout(6000);
  const n = await p.locator('main .section > div[class]').count();
  for (let i = 0; i < n; i++) {
    const link = p.locator('main .section > div[class]').nth(i).locator('a:visible').first();
    if (await link.count()) await link.hover({ timeout: 2000 }).catch(() => {});
    await p.waitForTimeout(300);
  }
  await p.waitForTimeout(800);
}
// Differences decided by a person (or waiting on one), pinned exactly: anything else still fails.
const KNOWN = {
  'category-router': {
    link: ['d-cr-analytics-budget', { onlyMilo: ['Create with the top --Creativity and desig', 'Do it all in less ti--PDF and document ess', 'Generate stunning co--Content creation', 'Orchestrate customer--Adobe for Business'], onlyOurs: ['Adobe for Business--Orchestrate customer', 'Content creation--Generate stunning co', 'Creativity and desig--Create with the top', 'PDF and document ess--Do it all in less ti'] }],
    events: ['d-cr-analytics-budget', { onlyMilo: ['user-hover|s3|b1|elastic-carouse'], onlyOurs: [] }],
  },
  tabs: {
    inner: ['d-tabs-nested-label', { onlyMilo: ['b2|t1Ind--tabs', 'b3|t1Ind--t1Ind--content'], onlyOurs: ['b2|t1Pho--tabs', 'b3|t1Pho--t1Ind--content'] }],
  },
};
const slideMax = (ev) => Math.max(0, ...ev.map((e) => Number(e.match(/slideseen-(\d+)/)?.[1] ?? 0)));

const srv = await start(PORT);
const browser = await chromium.launch();
let bad = 0;
const diff = (a, b) => ({ onlyMilo: a.filter((x) => !b.includes(x)), onlyOurs: b.filter((x) => !a.includes(x)) });
for (const [name, milo, ours] of PAGES) {
  for (const run of LOCALES) {
    const mep = run === 'mep';
    const locale = mep ? '' : run;
    const got = {};
    for (const arm of ['milo', 'ours']) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const deep = run === '';
      if (deep) await ctx.addInitScript(catchEvents);
      const p = await ctx.newPage();
      const path = `${locale}/${name}.html`;
      await p.route('**/*', async (route) => {
        const url = new URL(route.request().url());
        if (url.hostname !== 'localhost') return /typekit|use\.typekit/.test(url.hostname) ? route.continue() : route.abort();
        if (url.pathname === path) return route.fulfill({ contentType: 'text/html', body: page(arm === 'milo' ? milo : (ours ?? milo), { swap: arm === 'ours', locale, mep }) });
        if (url.pathname === '/mep-test.json') return route.fulfill({ contentType: 'application/json', body: JSON.stringify(MEP(blockNames(readFileSync(new URL(milo, HARNESS), 'utf8')))) });
        if (url.pathname === '/scripts/scripts.js') return route.fulfill({ contentType: 'text/javascript', body: scripts });
        // Milo fetches locale-prefixed assets (placeholders, fragments) at the page's root: serve the en-US ones.
        if (locale && url.pathname.startsWith(`${locale}/`) && url.pathname !== path) return route.continue({ url: `http://localhost:${PORT}${url.pathname.slice(locale.length)}${url.search}` });
        return route.continue();
      });
      await p.goto(`http://localhost:${PORT}${path}`, { waitUntil: 'networkidle' }).catch(() => {});
      await p.waitForTimeout(1500);
      if (deep) await exercise(p);
      got[arm] = await p.evaluate(read);
      await ctx.close();
    }
    const where = `${name} ${mep ? 'en-US + MEP' : locale || 'en-US'}`;
    const problems = [];
    if (!got.ours.ours) problems.push('none of our blocks on the drop-in page');
    if (JSON.stringify(got.milo.labels) !== JSON.stringify(got.ours.labels)) problems.push(`labels: Milo ${JSON.stringify(got.milo.labels)} / ours ${JSON.stringify(got.ours.labels)}`);
    // Links as a set: Milo's router marquee repeats each slide's links once per layout.
    const uniq = (a) => [...new Set(a)];
    if (JSON.stringify(uniq(got.milo.links)) !== JSON.stringify(uniq(got.ours.links))) problems.push(`links: ${JSON.stringify(diff(uniq(got.milo.links), uniq(got.ours.links)))}`);
    if (mep && !got.milo.mep.length && !got.milo.mepLinks) problems.push('the manifest changed nothing on Milo\'s page');
    if (JSON.stringify(got.milo.mep) !== JSON.stringify(got.ours.mep)) problems.push(`personalized text: Milo ${JSON.stringify(got.milo.mep)} / ours ${JSON.stringify(got.ours.mep)}`);
    if (got.milo.mepLinks !== got.ours.mepLinks) problems.push(`personalized links: Milo ${got.milo.mepLinks}, ours ${got.ours.mepLinks}`);
    if (got.milo.kr !== got.ours.kr) problems.push(`free-trial buttons left: Milo ${got.milo.kr}, ours ${got.ours.kr}`);
    if (run === '') {
      const reached = Math.min(slideMax(got.milo.events), slideMax(got.ours.events));
      const ev = (a) => a.filter((e) => Number(e.match(/slideseen-(\d+)/)?.[1] ?? 0) <= reached);
      if (slideMax(got.milo.events) && !slideMax(got.ours.events)) problems.push('slide-seen events: Milo sends them, ours sends none');
      for (const key of ['inner', 'link', 'events', 'status', 'preload']) {
        const [a, b] = key === 'events' ? [ev(got.milo.events), ev(got.ours.events)] : [got.milo[key], got.ours[key]];
        if (JSON.stringify(a) === JSON.stringify(b)) continue;
        const [why, pinned] = KNOWN[name]?.[key] ?? [];
        if (pinned && JSON.stringify(diff(a, b)) === JSON.stringify(pinned)) { console.log(`     known ${name} ${key}: ${why}`); continue; }
        problems.push(`${key}: ${JSON.stringify(diff(a, b))}`);
      }
    }
    if (problems.length) { bad++; console.log(`FAIL ${where}`); problems.forEach((x) => console.log(`     ${x}`)); }
    else console.log(`ok   ${where.padEnd(24)} ${got.ours.labels.length} labels, ${got.ours.links.length} links${locale === '/kr' ? `, ${got.ours.kr} free-trial left` : ''}${mep ? `, ${got.ours.mep.length} personalized texts, ${got.ours.mepLinks} links` : ''}`);
  }
}
await browser.close();
srv.close();
console.log(bad ? `\n${bad} page(s) differ from Milo's wiring.` : '\nEvery page wires as Milo\'s does.');
process.exit(bad ? 1 : 0);

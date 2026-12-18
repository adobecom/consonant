// Live-page swap: the real adobe.com homepage, loaded many times with Milo's router marquee and
// many times with ours in its place, interleaved, everything else identical. Answers "does our
// hero help or hurt the real page", which the test page can't.
//
//   node scorecard/live-swap.mjs [--loads=20] [--only=phone|desktop] [--arms=milo,ours,ours-two,milo+hint,ours+hint] [--check] [--hero-only] [--as-authored] [--background]
//   Arms: milo (all Milo), ours (hero, category router, What's New and the rich-content headings ours),
//   ours-norc (the same without our rich-content), ours-two (hero and category router ours, What's New Milo's),
//   ours-nosp (ours without Social Proof: carousel-c2 stays Milo's), ours-nonews (ours without News),
//   ours-nopc (ours without the product cards: explore-card stays Milo's; the dark hero is rich-content, still ours).
//
// --check loads each arm once per viewport, saves screenshots and prints what rendered. Run it
// first after any change to the block or the live page.
//
// What is held equal, and why:
// - Content. The live hero fills its text from Adobe's merchandising service (MAS) at load time;
//   ours reads those fields too (since 2026-12-03; --as-authored runs the page that way). By default
//   both arms get the same already-resolved text, written into the page, so content timing is held
//   equal, with the live page's own images and icons. The Cyber Monday promo slide, added
//   by the live page's personalization, in neither arm (see the route below).
// - Everything else on the page loads as it does for a visitor, except outgoing measurement calls
//   (analytics, RUM, logging, fraud scripts' beacons), which are blocked so these test loads
//   don't land in Adobe's data. Blocked in both arms.
// - Each load is a fresh browser profile (cold cache), arms alternate, phone gets a 4x slower CPU.
// Headed Chrome: adobe.com refuses headless browsers.
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = join(HERE, '..');
const OUT = join(PKG, 'generated/scorecard/live-swap');
mkdirSync(OUT, { recursive: true });
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const LOADS = Number(arg('loads', 20));
const CHECK = process.argv.includes('--check');
// --hero-only: our hero, Milo's category router (every run before 2026-12-05 was this).
const HERO_ONLY = process.argv.includes('--hero-only');
const ONLY = arg('only', null);
const ARMS = arg('arms', 'milo,ours').split(',');
export const URL_HOME = 'https://www.adobe.com/';
// --as-authored: the hero exactly as the page authors it (MAS fields, the live promo campaign), in
// every arm. Needs a block that reads MAS fields and takes the promo row; without the flag both
// arms get the same resolved text and the promo campaign is left out (see "held equal" above).
const AS_AUTHORED = process.argv.includes('--as-authored');

const OUR_JS = readFileSync(join(PKG, 'milo/blocks/acom-router-marquee/acom-router-marquee.js'), 'utf8');
export const OUR_CSS = readFileSync(join(PKG, 'milo/blocks/acom-router-marquee/acom-router-marquee.css'), 'utf8');
// The hero's CSS as built carries the shared sheet first (2026-12-05); its own styles alone, for the
// arms that test the earlier setups (sheet linked in the head, or written into it).
export const OUR_OWN_CSS = OUR_CSS.slice(OUR_CSS.indexOf('/* Built', 10));
// adobe.com's shared Spectrum 2 layer, linked in the head as it must be (scorecard/FINDINGS 2026-12-03).
export const SHARED_CSS = readFileSync(join(PKG, 'milo/styles/acom-shared.css'), 'utf8');
export const SHARED_PATH = '/acom/styles/acom-shared.css';
export const SHARED_LINK = `<link rel="stylesheet" href="${SHARED_PATH}">`;
/** Our arm's page: the shared sheet linked right after the viewport meta (before Milo's scripts run). */
export const withShared = (html) => { const vp = html.match(/<meta[^>]+name="viewport"[^>]*>/)?.[0]; return vp ? html.replace(vp, `${vp}${SHARED_LINK}`) : html.replace('<head>', `<head>${SHARED_LINK}`); };
// Milo imports <block>.js and calls its default export with the block element.
// One file, as it would ship: our bundle, with Milo's entry point added.
export const SHIM = `${process.env.SWAP_DEBUG ? 'window.__t = { evalStart: performance.now() };' : ''}${OUR_JS.replace(/export default (async )?function decorate\b/, "$1function decorate")}
export default function __acomInit(el) { ${process.env.SWAP_DEBUG ? 'window.__preInit = el.innerHTML; window.__t.initStart = performance.now(); try { el.classList.add("acom-router-marquee"); return decorate(el); } finally { window.__t.initEnd = performance.now(); }' : 'el.classList.add(\'acom-router-marquee\'); return decorate(el);'} }\n`;

// The category router (Milo's elastic-carousel, in the everything-you-need fragment): Milo's own
// block files are answered with ours, the same way.
const CR_JS = readFileSync(join(PKG, 'milo/blocks/acom-category-router/acom-category-router.js'), 'utf8');
export const CR_CSS = readFileSync(join(PKG, 'milo/blocks/acom-category-router/acom-category-router.css'), 'utf8');
export const CR_SHIM = `${CR_JS.replace(/export default (async )?function decorate\b/, "$1function decorate")}
export default function __acomInit(el) { el.classList.add('acom-category-router'); return decorate(el); }\n`;
export const CR_FILES = { js: /\/libs\/c2\/blocks\/elastic-carousel\/elastic-carousel\.js/, css: /\/libs\/c2\/blocks\/elastic-carousel\/elastic-carousel\.css/ };

// Drop-in (C2-6, 2026-12-07): the page's content is never rewritten. The heading stays Milo's
// rich-content block; only elastic-carousel's files are answered with ours. The fragment still goes
// through the same interception in every arm, so the harness's own cost is equal.
export const CR_FRAGMENT = /\/everything-you-need\/everything-you-need(\.plain)?\.html/;

// What's New, a drop-in for base-card (C2-6, 2026-12-07): the fragment is passed on unchanged in
// every arm (Milo's rich-content heading, its featured base-card and three-up base-cards). In the
// 'ours' arm Milo's base-card files are fetched, then answered with ours, the same road as the hero.
export const WN_FRAGMENT = /\/explore-whats-new\/explore-whats-new(\.plain)?\.html/;
export const WN_FILES = /\/libs\/c2\/blocks\/base-card\/base-card\.(js|css)(\?|$)/;
const WN_RAW = readFileSync(join(PKG, 'milo/blocks/acom-whats-new/acom-whats-new.js'), 'utf8');
const WN_NAME = WN_RAW.match(/export default (?:async )?function (\w+)\b/)[1];
export const WN_JS = `${WN_RAW.replace(/export default (async )?function (\w+)\b/, '$1function $2')}
export default function __acomInit(el) { el.classList.add('acom-whats-new'); return ${WN_NAME}(el); }\n`;
export const WN_CSS = readFileSync(join(PKG, 'milo/blocks/acom-whats-new/acom-whats-new.css'), 'utf8');

// rich-content (C2-8): ours builds the section heading and hands every other shape to Milo's own
// file, which it asks for with ?acom-fallback; that request is never swapped. Swapped in 'ours';
// 'ours-norc' is ours without it, so ours vs ours-norc is rich-content's own cost, fallback included.
export const RC_FILES = /\/libs\/c2\/blocks\/rich-content\/rich-content\.(js|css)$/;
const RC_RAW = readFileSync(join(PKG, 'milo/blocks/acom-rich-content/acom-rich-content.js'), 'utf8');
const RC_NAME = RC_RAW.match(/export default (?:async )?function (\w+)\b/)[1];
export const RC_JS = `${RC_RAW.replace(/export default (async )?function (\w+)\b/, '$1function $2')}
export default function __acomInit(el) { el.classList.add('acom-rich-content'); return ${RC_NAME}(el); }\n`;
export const RC_CSS = readFileSync(join(PKG, 'milo/blocks/acom-rich-content/acom-rich-content.css'), 'utf8');

// Social Proof, a drop-in for carousel-c2 (2026-12-08): the testimonials fragment is passed on
// unchanged; in the 'ours' and 'ours-norc' arms Milo's carousel-c2 files are fetched, then answered
// with ours. 'ours-nosp' is ours without it, so ours vs ours-nosp is Social Proof's own cost.
export const SP_FILES = /\/libs\/c2\/blocks\/carousel-c2\/carousel-c2\.(js|css)(\?|$)/;
const SP_RAW = readFileSync(join(PKG, 'milo/blocks/acom-social-proof/acom-social-proof.js'), 'utf8');
const SP_NAME = SP_RAW.match(/export default (?:async )?function (\w+)\b/)[1];
export const SP_JS = `${SP_RAW.replace(/export default (async )?function (\w+)\b/, '$1function $2')}
export default function __acomInit(el) { el.classList.add('acom-social-proof'); return ${SP_NAME}(el); }\n`;
export const SP_CSS = readFileSync(join(PKG, 'milo/blocks/acom-social-proof/acom-social-proof.css'), 'utf8');

// News, a drop-in for news (2026-12-08): the same, in every arm whose blocks are ours except
// 'ours-nonews', so ours vs ours-nonews is News's own cost.
export const NEWS_FILES = /\/libs\/c2\/blocks\/news\/news\.(js|css)(\?|$)/;
const NEWS_RAW = readFileSync(join(PKG, 'milo/blocks/acom-news/acom-news.js'), 'utf8');
const NEWS_NAME = NEWS_RAW.match(/export default (?:async )?function (\w+)\b/)[1];
export const NEWS_JS = `${NEWS_RAW.replace(/export default (async )?function (\w+)\b/, '$1function $2')}
export default function __acomInit(el) { el.classList.add('acom-news'); return ${NEWS_NAME}(el); }\n`;
export const NEWS_CSS = readFileSync(join(PKG, 'milo/blocks/acom-news/acom-news.css'), 'utf8');

// Products, a drop-in for explore-card (2026-12-08): the same, in every arm whose blocks are ours
// except 'ours-nopc', so ours vs ours-nopc is the cards' own cost. The dark hero above them is our
// rich-content's, so it goes with rich-content (ours in 'ours', 'ours-nonews' and 'ours-nopc').
export const PC_FILES = /\/libs\/c2\/blocks\/explore-card\/explore-card\.(js|css)(\?|$)/;
const PC_RAW = readFileSync(join(PKG, 'milo/blocks/acom-products/acom-products.js'), 'utf8');
const PC_NAME = PC_RAW.match(/export default (?:async )?function (\w+)\b/)[1];
export const PC_JS = `${PC_RAW.replace(/export default (async )?function (\w+)\b/, '$1function $2')}
export default function __acomInit(el) { el.classList.add('acom-products'); return ${PC_NAME}(el); }\n`;
export const PC_CSS = readFileSync(join(PKG, 'milo/blocks/acom-products/acom-products.css'), 'utf8');

export const VIEWPORTS = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, cpu: 4,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false, cpu: 1 },
};

// Outgoing measurement and logging only. Pages, scripts, styles, images and fonts all load.
export const BEACONS = [
  /\/experienceedge\/.*\/(collect|interact)/, /\/lana\//, /rum\.hlx\.page/, /\/\.rum\//, /go-mpulse\.net/,
  /forter\.com/, /bfp\.adobe\.com/, /idg\.adobe\.com/, /commerce\.adobe\.com\/amsterdam\/log/,
  /cc-api-data\.adobe\.io\/ingest/, /server\.messaging\.adobe\.com\/core\/v1\/log/, /contentsquare\.net/,
  /demdex\.net/, /omtrdc\.net/, /sstats\.adobe\.com/, /smetrics\.adobe\.com/, /doubleclick\.net/, /facebook\.(com|net)/,
];

export const PROMO = /\/manifests\/[^?]*(promo|blk-frdy)[^?]*\.json/;

const OBSERVE = (heroIds) => {
  window.__heroIds = heroIds;
  const m = { heroOnScreen: null, heroTag: null, lcp: null, lcpEl: null, lcpAll: [], cls: 0, fcp: null, long: [], blockReady: null, errors: 0, painted: {} };
  // When each image or video first has something to show, one frame later (≈ on screen).
  for (const ev of ['load', 'loadeddata']) addEventListener(ev, (e) => { const n = e.target; if (!(n instanceof HTMLImageElement || n instanceof HTMLVideoElement)) return; const u = n.currentSrc || n.src; if (!u || m.painted[u]) return; requestAnimationFrame(() => { m.painted[u] = performance.now(); }); }, true);
  window.__swap = m;
  navigator.sendBeacon = () => true; // belt and braces: nothing leaves through beacons
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { m.lcpAll.push([Math.round(e.startTime), e.size, (e.element?.tagName || '') + '.' + (e.element?.className || '').toString().slice(0, 30)]); m.lcp = e.startTime; m.lcpEl = (e.element?.className || e.element?.tagName || '').toString().slice(0, 60); } }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') m.fcp = e.startTime; }).observe({ type: 'paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) m.long.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true });
  // Hero on screen: every frame, look for the first slide's picture or video, visible in the
  // viewport and decoded (image complete, video has a frame). The frame it is first seen is the time.
  const tick = () => {
    if (m.heroOnScreen != null || performance.now() > 15000) return;
    for (const n of document.querySelectorAll('.router-marquee img, .router-marquee video')) {
      const u = [n.currentSrc, n.src, n.dataset.videoSource, n.dataset.lazySrc, n.dataset.lazyvideo, n.querySelector?.('source')?.getAttribute('src')].filter(Boolean).join(' ');
      // As authored, the hero is whatever slide shows first (the promotion, when one runs).
      const ids = window.__heroIds || [];
      if (ids.length ? !ids.some((h) => u.includes(h)) : !n.closest('.is-active')) continue;
      // A video's first picture is its poster, once the poster's bytes are in; or its first frame.
      const posterIn = n.tagName === 'VIDEO' && n.poster && performance.getEntriesByName(n.poster).some((e) => e.responseEnd > 0);
      const ready = n.tagName === 'IMG' ? n.complete && n.naturalWidth > 0 : n.readyState >= 2 || posterIn;
      if (!ready) continue;
      const r = n.getBoundingClientRect();
      if (r.width < 300 || r.bottom <= 0 || r.top >= innerHeight) continue;
      let shown = true; for (let e = n; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) { shown = false; break; } }
      if (shown) { m.heroOnScreen = performance.now(); m.heroTag = n.tagName === 'VIDEO' && n.readyState < 2 ? 'POSTER' : n.tagName; return; }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  addEventListener('error', () => { m.errors += 1; });
  const watch = new MutationObserver(() => {
    const el = document.querySelector('.router-marquee[data-block-status="loaded"]');
    if (el && m.blockReady == null) { m.blockReady = performance.now(); watch.disconnect(); }
  });
  watch.observe(document, { subtree: true, attributes: true, attributeFilter: ['data-block-status'], childList: true });
};

// ---------- content: resolve the live hero once, write it as plain authored rows ----------
export async function resolveContent(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route(PROMO, (r) => r.fulfill({ contentType: 'application/json', body: '{}' }));
  const page = await ctx.newPage();
  await page.goto(URL_HOME, { waitUntil: 'load', timeout: 90000 });
  await page.waitForTimeout(8000);
  const raw = await page.evaluate(async () => (await (await fetch(location.href)).text()));
  const rows = await page.evaluate((rawHtml) => {
    const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
    // Authored as groups: a one-cell row ("mobile", "tablet", "desktop") starts each group. Text lives
    // in the first group; later groups carry only bigger media (video). Only the first group's text
    // is rebuilt; every other row is kept exactly as authored.
    const authored = [...doc.querySelector('.router-marquee').children];
    const marker = (r) => r.children.length === 1 && /^(mobile|tablet|desktop)$/.test(r.textContent.trim());
    const next = authored.findIndex((r, k) => k > 0 && marker(r));
    const slidesRaw = authored.slice(1, next < 0 ? undefined : next);
    const rest = next < 0 ? [] : authored.slice(next).map((r) => r.outerHTML);
    const el = document.querySelector('.router-marquee');
    const slides = [...el.querySelectorAll('.rm-slide')];
    const cards = [...el.querySelectorAll('.rm-card')];
    const offset = slides.length - slidesRaw.length; // rows the page's personalization added (the promo)
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return slidesRaw.map((r, i) => {
      const s = slides[i + offset], c = cards[i + offset];
      const t = (q) => (s.querySelector(q)?.textContent || '').replace(/\s+/g, ' ').trim();
      const ctas = [...s.querySelectorAll('.rm-ctas a')].map((a) => (a.classList.contains('rm-cta-primary')
        ? `<em><strong><a href="${a.getAttribute('href')}">${esc(a.textContent.trim())}</a></strong></em>`
        : `<em><a href="${a.getAttribute('href')}">${esc(a.textContent.trim())}</a></em>`)).join(' ');
      const text = `<div><p>${esc(t('.rm-eyebrow'))}</p><h2>${esc(t('.rm-title'))}</h2><p>${esc(t('.rm-body p'))}</p><p>${ctas}</p>`
        + `<p><img src="${c.querySelector('.rm-card-icon').getAttribute('src')}" alt="icon"></p>`
        + `<p><a href="${c.getAttribute('href')}">${esc(c.querySelector('.rm-card-label').textContent.trim())}</a></p></div>`;
      return `<div>${text}${r.children[1].outerHTML}</div>`;
    }).concat(rest);
  }, raw);
  // The first slide's phone image and desktop poster, exactly as the page requests them, for the
  // page-head hint arms.
  const hintUrls = await page.evaluate(() => {
    const abs = (u) => (u ? new URL(u, location.href).href : null);
    const pic = document.querySelector('.router-marquee picture source[type="image/webp"]:not([media])');
    const vid = [...document.querySelectorAll('.router-marquee video')].find((v) => v.getAttribute('poster') || v.dataset.rmPoster);
    return { phone: abs(pic?.getAttribute('srcset')?.split(' ')[0]), poster: abs(vid?.getAttribute('poster') || vid?.dataset.rmPoster) };
  });
  await ctx.close();
  const mobileRow = '<div><div>mobile</div></div>';
  // Mark the first slide's image (phone) and video (tablet, desktop) for Element Timing, so the
  // moment the hero's picture is on screen is measured the same way in both arms. Chrome's LCP
  // picks its own element and can skip the picture, so it isn't enough on its own.
  const html = `<div class="router-marquee">${mobileRow}${rows.join('')}</div>`;
  // The first slide's picture (phone) and video (tablet, desktop), by file name: the moment one of
  // them is on screen is timed the same way in both arms (see OBSERVE). Chrome's LCP picks its own
  // element and can pass over the picture, so it isn't enough on its own.
  const heroIds = [html.match(/<picture>[\s\S]*?<img[^>]*src="[^"]*?(media_[0-9a-f]+)/)?.[1], html.match(/(media_[0-9a-f]+)\.mp4/)?.[1]].filter(Boolean);
  // Milo's block stashes picture sources, so the phone image comes from the authored markup.
  const phoneSrc = html.match(/<picture>\s*<source type="image\/webp" srcset="([^"]+)"(?![^>]*media)/)?.[1]
    ?? html.match(/<picture>[\s\S]*?<source type="image\/webp" srcset="([^"]+)">/)?.[1];
  // Milo serves the page's ./media_ files from the same folder as the rest of the page's media
  // (the poster's folder, /upp-shared/ today), so resolve against that.
  const mediaBase = hintUrls.poster ? hintUrls.poster.slice(0, hintUrls.poster.lastIndexOf('/') + 1) : URL_HOME;
  if (phoneSrc) hintUrls.phone = new URL(phoneSrc.replace(/&amp;/g, '&'), mediaBase).href;
  return { html, heroIds, hintUrls };
}

export function replaceBlock(html, block) {
  const start = html.indexOf('<div class="router-marquee"');
  if (start < 0) throw new Error('router-marquee not found in the live page');
  let depth = 0, i = start;
  const re = /<\/?div\b[^>]*>/g;
  re.lastIndex = start;
  for (let m; (m = re.exec(html));) { depth += m[0][1] === '/' ? -1 : 1; if (depth === 0) { i = re.lastIndex; break; } }
  return html.slice(0, start) + block + html.slice(i);
}

// ---------- one load ----------
async function load(browser, arm, vpName, content, shot) {
  const vp = VIEWPORTS[vpName];
  const { cpu, ...opts } = vp;
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(OBSERVE, AS_AUTHORED ? [] : content.heroIds);
  if (process.env.SWAP_DEBUG) await ctx.addInitScript(() => {
    window.__removals = [];
    const note = (n, how) => { if (n?.nodeType === 1 && (n.matches?.('a[data-key]') || n.querySelector?.('a[data-key]'))) window.__removals.push(`${Math.round(performance.now())} ${how} ${n.tagName} ${(n.textContent || '').slice(0, 20)}\n${new Error().stack.split('\n').slice(2, 7).join('\n')}`); };
    const rm = Element.prototype.remove; Element.prototype.remove = function () { note(this, 'remove'); return rm.call(this); };
    const rc = Node.prototype.removeChild; Node.prototype.removeChild = function (c) { note(c, 'removeChild'); return rc.call(this, c); };
    const rw = Element.prototype.replaceWith; Element.prototype.replaceWith = function (...a) { note(this, 'replaceWith'); return rw.apply(this, a); };
    window.__who = [];
    const sa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (k, v) { if (/^(src|srcset)$/.test(k) && /1a518910/.test(String(v))) window.__who.push(`${Math.round(performance.now())} set ${this.tagName}.${k} connected=${this.isConnected} parent=${this.parentElement?.tagName}>${this.parentElement?.parentElement?.className}\n${new Error().stack.split('\n').slice(2, 6).join('\n')}`); return sa.call(this, k, v); };
    const imp = Document.prototype.importNode; Document.prototype.importNode = function (n, d) { if (/1a518910/.test(n.outerHTML || '')) window.__who.push(`${Math.round(performance.now())} importNode ${n.tagName}`); return imp.call(this, n, d); };
    const cn = Node.prototype.cloneNode; Node.prototype.cloneNode = function (d) { if (this.nodeType === 1 && /1a518910/.test(this.outerHTML || '')) window.__who.push(`${Math.round(performance.now())} cloneNode ${this.tagName}.${this.className} connected=${this.isConnected}\n${new Error().stack.split('\n').slice(2, 6).join('\n')}`); return cn.call(this, d); };
    for (const [proto, prop] of [[HTMLImageElement.prototype, 'loading'], [HTMLImageElement.prototype, 'src'], [HTMLImageElement.prototype, 'srcset'], [HTMLSourceElement.prototype, 'srcset']]) {
      const d = Object.getOwnPropertyDescriptor(proto, prop);
      Object.defineProperty(proto, prop, { ...d, set(v) { const html = (this.parentElement ?? this).outerHTML; if (/1a518910/.test(html)) window.__who.push(`${Math.round(performance.now())} prop ${this.tagName}.${prop}=${String(v).slice(-40)} connected=${this.isConnected}\n${new Error().stack.split('\n').slice(2, 6).join('\n')}`); return d.set.call(this, v); } });
    }
    const rch = Element.prototype.replaceChildren; Element.prototype.replaceChildren = function (...a) { [...this.children].forEach((c) => note(c, 'replaceChildren')); return rch.apply(this, a); };
  });
  let blocked = 0, promo = 0;
  await ctx.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    if (BEACONS.some((r) => r.test(url))) { blocked += 1; return route.abort(); }
    // The seasonal promo campaign (Black Friday / Cyber Monday) is left out of both arms, so the page
    // loads as on an ordinary day: Milo's block makes the late-arriving promo the first slide and
    // ours doesn't yet, so with it they would start on different hero images.
    if (!AS_AUTHORED && PROMO.test(url)) { promo += 1; return route.fulfill({ contentType: 'application/json', body: '{}' }); }
    if (req.resourceType() === 'document' && url.split('?')[0] === URL_HOME) {
      const res = await route.fetch();
      let body = AS_AUTHORED ? await res.text() : replaceBlock(await res.text(), content.html);
      // How the shared sheet loads. 'ours' is as built: the hero's CSS carries it, no head link.
      // Earlier setups, kept to compare (2026-12-05): 'ours+head' links it in the head, as built
      // before; 'ours-inline' writes it into the head as a <style>; 'milo+head' is Milo's blocks with
      // our head link added.
      if (arm === 'ours-inline') {
        const vp = body.match(/<meta[^>]+name="viewport"[^>]*>/)?.[0];
        const tag = `<style>${SHARED_CSS}</style>`;
        body = vp ? body.replace(vp, `${vp}${tag}`) : body.replace('<head>', `<head>${tag}`);
      } else if (arm === 'ours+head' || arm === 'milo+head') body = withShared(body);
      if (arm.endsWith('+hint')) {
        // What a page build that knows the first slide could write into the head: fetch the hero's
        // first picture first. Not something a Milo block can do on its own.
        const { phone, poster } = content.hintUrls;
        const tags = [phone && `<link rel="preload" as="image" href="${phone}" media="(max-width: 599px)" fetchpriority="high">`,
          poster && `<link rel="preload" as="image" href="${poster}" media="(min-width: 1280px)" fetchpriority="high">`].filter(Boolean).join('');
        // After the viewport meta: before it, a phone measures media queries at 980 px.
        const vpMeta = body.match(/<meta[^>]+name="viewport"[^>]*>/)?.[0];
        body = vpMeta ? body.replace(vpMeta, `${vpMeta}${tags}`) : body.replace('<head>', `<head>${tags}`);
      }
      return route.fulfill({ response: res, body });
    }
    if (process.env.SWAP_DEBUG && !arm.startsWith('ours') && /\/libs\/c2\/blocks\/router-marquee\/router-marquee\.js/.test(url)) {
      const res = await route.fetch();
      const js = `window.__t = { evalStart: performance.now() };${(await res.text()).replace(/export default (async )?function (\w+)\((\w+)\) \{/, (m0, a1, n, v) => `${m0} window.__preInit = ${v}.innerHTML; window.__t.initStart = performance.now(); queueMicrotask(() => { window.__t.initEnd = performance.now(); });`)}`;
      return route.fulfill({ status: 200, contentType: 'text/javascript', body: js });
    }
    // Both fragments go through the same interception in every arm and are passed on unchanged:
    // the swap is code only (C2-6). Arm 'ours-hero': our hero, Milo's category router.
    const heroOnly = HERO_ONLY || arm === 'ours-hero';
    if (CR_FRAGMENT.test(url) || WN_FRAGMENT.test(url)) { const res = await route.fetch(); return route.fulfill({ response: res, body: await res.text() }); }
    // What's New: ours only in the 'ours' arm (all three blocks ours). 'ours-two' is ours without
    // What's New, so ours vs ours-two is What's New's own cost. Every other arm passes it on unchanged.
    const wnOurs = (arm === 'ours' || arm === 'ours-norc' || arm === 'ours-nosp' || arm === 'ours-nonews' || arm === 'ours-nopc') && !HERO_ONLY;
    if ((arm === 'ours' || arm === 'ours-nonews' || arm === 'ours-nopc') && !HERO_ONLY && RC_FILES.test(url)) {
      const res = await route.fetch();
      await res.body();
      const isJs = url.endsWith('.js');
      return route.fulfill({ status: 200, contentType: isJs ? 'text/javascript' : 'text/css', body: isJs ? RC_JS : RC_CSS });
    }
    if ((arm === 'ours' || arm === 'ours-norc' || arm === 'ours-nosp' || arm === 'ours-nopc') && !HERO_ONLY && NEWS_FILES.test(url)) {
      const res = await route.fetch();
      await res.body();
      const isJs = url.split('?')[0].endsWith('.js');
      return route.fulfill({ status: 200, contentType: isJs ? 'text/javascript' : 'text/css', body: isJs ? NEWS_JS : NEWS_CSS });
    }
    if ((arm === 'ours' || arm === 'ours-norc' || arm === 'ours-nosp' || arm === 'ours-nonews') && !HERO_ONLY && PC_FILES.test(url)) {
      const res = await route.fetch();
      await res.body();
      const isJs = url.split('?')[0].endsWith('.js');
      return route.fulfill({ status: 200, contentType: isJs ? 'text/javascript' : 'text/css', body: isJs ? PC_JS : PC_CSS });
    }
    if ((arm === 'ours' || arm === 'ours-norc' || arm === 'ours-nonews' || arm === 'ours-nopc') && !HERO_ONLY && SP_FILES.test(url)) {
      const res = await route.fetch();
      await res.body();
      const isJs = url.split('?')[0].endsWith('.js');
      return route.fulfill({ status: 200, contentType: isJs ? 'text/javascript' : 'text/css', body: isJs ? SP_JS : SP_CSS });
    }
    if (wnOurs && WN_FILES.test(url)) {
      const res = await route.fetch();
      await res.body();
      const isJs = url.split('?')[0].endsWith('.js');
      return route.fulfill({ status: 200, contentType: isJs ? 'text/javascript' : 'text/css', body: isJs ? WN_JS : WN_CSS });
    }
    if (arm === 'milo+head' && url.split('?')[0].endsWith(SHARED_PATH)) {
      const res = await route.fetch();
      await res.body();
      return route.fulfill({ status: 200, contentType: 'text/css', body: SHARED_CSS });
    }
    if (arm.startsWith('ours')) {
      // Our files travel the same road as Milo's: the real request to adobe.com goes out and comes
      // back, and only then is its body swapped for ours. Same network cost, our bytes.
      const isJs = /\/libs\/c2\/blocks\/router-marquee\/router-marquee\.js/.test(url);
      const isCss = /\/libs\/c2\/blocks\/router-marquee\/router-marquee\.css/.test(url);
      // The shared sheet doesn't exist on adobe.com yet: its request still goes out to adobe.com and
      // comes back (a 404) before the body is swapped, so it pays a real round trip like our block's files.
      if (url.split('?')[0].endsWith(SHARED_PATH)) {
        const res = await route.fetch();
        await res.body();
        return route.fulfill({ status: 200, contentType: 'text/css', body: SHARED_CSS });
      }
      if (isJs || isCss) {
        const res = await route.fetch();
        await res.body();
        const headers = Object.fromEntries(Object.entries(res.headers()).filter(([k]) => !/^(content-length|content-encoding|content-type|etag|last-modified)$/i.test(k)));
        return route.fulfill({ status: 200, headers, contentType: isJs ? 'text/javascript' : 'text/css', body: isJs ? SHIM : (arm === 'ours+head' || arm === 'ours-inline' ? OUR_OWN_CSS : OUR_CSS) });
      }
      // The category router too (from 2026-12-05; before, only the hero was swapped here, though the
      // ledger swapped both). Same road: Milo's elastic-carousel files are fetched, then answered with
      // ours. --hero-only leaves it Milo's.
      if (!heroOnly) {
        const crJs = CR_FILES.js.test(url), crCss = CR_FILES.css.test(url);
        if (crJs || crCss) {
          const res = await route.fetch();
          await res.body();
          const headers = Object.fromEntries(Object.entries(res.headers()).filter(([k]) => !/^(content-length|content-encoding|content-type|etag|last-modified)$/i.test(k)));
          return route.fulfill({ status: 200, headers, contentType: crJs ? 'text/javascript' : 'text/css', body: crJs ? CR_SHIM : CR_CSS });
        }
      }
    }
    return route.continue();
  });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  if (cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  const t0 = Date.now();
  await page.goto(URL_HOME, { waitUntil: 'load', timeout: 120000 });
  await page.waitForTimeout(5000);
  const m = await page.evaluate((CHECK_DUMP) => {
    const s = window.__swap;
    const fcp = s.fcp ?? 0;
    // Total blocking time, as Lighthouse defines it: long-task time over 50 ms after first paint.
    const tbt = s.long.filter(([st]) => st >= fcp).reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
    const el = document.querySelector('.router-marquee');
    // The hero's own media: which element, how it was asked for, and when its bytes arrived.
    const vis = (n) => { const r = n.getBoundingClientRect(); const cs = getComputedStyle(n); return r.width > 0 && r.top < innerHeight && cs.visibility !== 'hidden'; };
    const media = [...(el?.querySelectorAll('img, video') ?? [])].filter((n) => !n.closest('[class*="card"]') && vis(n) && n.getBoundingClientRect().width > 300);
    const hero = media[0];
    const url = hero ? (hero.currentSrc || hero.src || hero.querySelector('source')?.src || '') : '';
    const res = url ? performance.getEntriesByName(url)[0] : null;
    let op = 1; for (let n = hero; n && n !== el; n = n.parentElement) op *= Number(getComputedStyle(n).opacity);
    const heroInfo = hero ? { tag: hero.tagName, loading: hero.getAttribute('loading'), priority: hero.getAttribute('fetchpriority'), preload: hero.getAttribute('preload'), opacity: op,
      requested: res ? Math.round(res.startTime) : null, arrived: res ? Math.round(res.responseEnd) : null, onScreen: s.painted[url] != null ? Math.round(s.painted[url]) : null,
      box: (() => { const r = hero.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)} natural ${hero.naturalWidth || hero.videoWidth}x${hero.naturalHeight || hero.videoHeight}`; })(), url: url.split('/').pop().slice(0, 50) } : null;
    const mediaDump = CHECK_DUMP ? [...(el?.querySelectorAll('img, video') ?? [])].filter((n) => n.getBoundingClientRect().width > 300).map((n) => `${n.tagName} rs=${n.readyState ?? ''} cur=${(n.currentSrc || n.src || '').split('/').pop().slice(0, 30)} src0=${(n.querySelector?.('source')?.getAttribute('src') || n.getAttribute('src') || '').split('/').pop().slice(0, 30)} poster=${(n.getAttribute?.('poster') || '').split('/').pop().slice(0, 20)} pre=${n.getAttribute("preload")} lz=${n.getAttribute("loading")} fp=${n.getAttribute("fetchpriority")} w=${Math.round(n.getBoundingClientRect().width)} top=${Math.round(n.getBoundingClientRect().top)} vis=${getComputedStyle(n.closest('[class*=slide]') || n).visibility}`) : [];
    // Media fetched before the hero was on screen: anything here besides the hero competes with it.
    const early = s.heroOnScreen == null ? [] : performance.getEntriesByType('resource')
      .filter((e) => e.startTime < s.heroOnScreen && /media_|\.mp4|\.(png|jpe?g|webp|avif|gif)(\?|$)/.test(e.name))
      .map((e) => `${Math.round(e.startTime)} ${e.initiatorType} ${Math.round((e.transferSize || 0) / 1024)}KB ${e.name.split('/').pop().slice(0, 40)}`);
    // What the visitor is shown: every slide's eyebrow and title in order, which one is active,
    // and how many MAS fields are still unresolved.
    const slideDump = CHECK_DUMP ? [...(el?.querySelectorAll('[class$="-slide"], [class*="-slide "]') ?? [])]
      .filter((n) => n.closest('[data-viewport]')?.getBoundingClientRect().height > 0 || !n.closest('[data-viewport]'))
      .map((n) => `${n.classList.contains('is-active') ? '*' : ' '} ${getComputedStyle(n).display === 'none' ? '(hidden) ' : ''}${(n.querySelector('[class*="eyebrow"]')?.textContent || '').trim().slice(0, 30)} | ${(n.querySelector('h1, h2')?.textContent || '').trim().slice(0, 60)}`) : [];
    const masLeft = el ? [...el.querySelectorAll('a[href*="mas.adobe.com/studio"]')].length : 0;
    const preInit = window.__preInit ?? null;
    const who = CHECK_DUMP ? [...document.querySelectorAll('img, source, video')].filter((n) => /1a518910/.test(n.currentSrc || n.getAttribute('srcset') || n.getAttribute('src') || '')).map((n) => `${n.tagName} ${n.closest('[data-viewport], .rm-viewport, .acom-rm-viewport')?.dataset.viewport ?? 'no-viewport'} in ${n.closest('[class*=slide]')?.className ?? n.parentElement?.className} cur=${(n.currentSrc || '').slice(-60)}`) : [];
    const jsEntry = performance.getEntriesByType('resource').find((e) => /router-marquee\/router-marquee\.js/.test(e.name));
    const timing = window.__t ? { ...Object.fromEntries(Object.entries(window.__t).map(([k, v]) => [k, Math.round(v)])), jsRequested: Math.round(jsEntry?.startTime ?? -1), jsArrived: Math.round(jsEntry?.responseEnd ?? -1) } : null;
    return { timing, whoSet: window.__who ?? null, who, removals: window.__removals ?? null, preInit, slideDump, masLeft, early, mediaDump, hero: heroInfo, heroOnScreen: s.heroOnScreen, heroTag: s.heroTag, lcpAll: s.lcpAll, lcp: s.lcp, lcpEl: s.lcpEl, cls: s.cls, fcp: s.fcp, tbt, blockReady: s.blockReady, errors: s.errors,
      labels: [...(el?.querySelectorAll('.rm-card-label, [class*="card-label"], [class*="label"]') ?? [])].map((n) => n.textContent.trim()).filter(Boolean).slice(0, 12).join(' | '), ours: el?.classList.contains('acom-router-marquee') ?? false };
  }, shot);
  if (shot) await page.screenshot({ path: join(OUT, `check-${vpName}-${arm.replace('+', '-')}.png`) });
  // The category router, further down: which block drew it (ours swaps in from 2026-12-03), and a picture.
  if (shot) {
    const heading = page.locator('#everything-you-need-to-make-anything').first();
    await heading.scrollIntoViewIfNeeded({ timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(3000);
    // 150px short of the heading: the sticky nav covers the top of the screen.
    await heading.evaluate((h) => { h.scrollIntoView({ block: 'start' }); scrollBy(0, -150); }).catch(() => {});
    await page.waitForTimeout(1500);
    m.categoryRouter = await page.evaluate(() => ({ ours: document.querySelectorAll('.acom-cr-card').length, milo: document.querySelectorAll('.elastic-carousel-item').length, heading: (() => { const h = document.querySelector('#everything-you-need-to-make-anything'); if (!h) return null; const cs = getComputedStyle(h); const r = h.getBoundingClientRect(); const chain = []; for (let n = h; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.opacity !== '1' || c.visibility !== 'visible' || c.transform !== 'none' || c.display === 'none' || c.clipPath !== 'none') chain.push(`${n.tagName}.${[...n.classList].join('.')} op=${c.opacity} vis=${c.visibility} tf=${c.transform} clip=${c.clipPath} anim=${c.animationName}`); } const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); const bg = h.closest('.section')?.querySelector(':scope > .section-background, :scope > [class*=background]'); return { onTop: top ? `${top.tagName}.${[...top.classList].join('.')}` : null, bg: bg ? `${bg.tagName}.${[...bg.classList].join('.')} pos=${getComputedStyle(bg).position} z=${getComputedStyle(bg).zIndex}` : null, color: cs.color, font: cs.font, top: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width), parent: h.parentElement.className, grand: h.parentElement.parentElement.className, chain }; })() }));
    await page.screenshot({ path: join(OUT, `check-${vpName}-${arm.replace('+', '-')}-category-router.png`) });
    await page.waitForTimeout(4000);
    await page.screenshot({ path: join(OUT, `check-${vpName}-${arm.replace('+', '-')}-category-router-later.png`) });
  }
  // What's New, further down still: which block drew it, and a picture of its heading and featured card.
  if (shot) {
    const h = page.locator('#explore-whats-new').first();
    await h.evaluate((e) => { e.scrollIntoView({ block: 'start' }); scrollBy(0, -150); }).catch(() => {});
    await page.waitForTimeout(3500);
    m.richContent = await page.evaluate(() => ({ ours: document.querySelectorAll('.acom-rc').length, fallback: document.querySelectorAll('.rich-content .foreground').length, all: document.querySelectorAll('.rich-content').length, failed: document.querySelectorAll('.rich-content[data-failed]').length }));
    m.whatsNew = await page.evaluate(() => ({ ours: document.querySelectorAll('.acom-wn-card').length, milo: document.querySelectorAll('.base-card').length, heading: !!document.querySelector('#explore-whats-new')?.checkVisibility(), errors: document.querySelectorAll('[data-failed]').length }));
    await page.screenshot({ path: join(OUT, `check-${vpName}-${arm.replace('+', '-')}-whats-new.png`) });
    await page.evaluate(() => scrollBy(0, innerHeight * 0.8));
    await page.waitForTimeout(2500);
    await page.screenshot({ path: join(OUT, `check-${vpName}-${arm.replace('+', '-')}-whats-new-cards.png`) });
    // Social Proof, below What's New: which carousel drew it.
    const sp = page.locator('.carousel-c2').first();
    await sp.evaluate((e) => { e.scrollIntoView({ block: 'center' }); }).catch(() => {});
    await page.waitForTimeout(3000);
    m.socialProof = await page.evaluate(() => ({ ours: document.querySelectorAll('.acom-sp-slide').length, milo: document.querySelectorAll('.carousel-slide').length, arrows: document.querySelectorAll('.acom-sp-arrow').length, failed: document.querySelectorAll('.carousel-c2[data-failed]').length }));
    m.news = await page.evaluate(() => ({ ours: document.querySelectorAll('.acom-news-item').length, milo: document.querySelectorAll('.news-item').length, failed: document.querySelectorAll('.news[data-failed]').length }));
    // Products, last on the page: the dark hero and the cards.
    await page.locator('.explore-card').first().evaluate((e) => { e.scrollIntoView({ block: 'center' }); }).catch(() => {});
    await page.waitForTimeout(3000);
    m.products = await page.evaluate(() => ({ ours: document.querySelectorAll('.acom-product-card').length, milo: document.querySelectorAll('.explore-card:not(.acom-product-card)').length, hero: !!document.querySelector('.acom-rc-hero'), failed: document.querySelectorAll('.explore-card[data-failed]').length }));
    await page.screenshot({ path: join(OUT, `check-${vpName}-${arm.replace('+', '-')}-products.png`) });
    await page.screenshot({ path: join(OUT, `check-${vpName}-${arm.replace('+', '-')}-social-proof.png`) });
  }
  // As authored, also show slide 2, the first slide whose text comes from MAS.
  if (shot && AS_AUTHORED) {
    const card = page.locator(':is(.rm-card, .acom-rm-card):visible').nth(1);
    await card.hover().catch(() => {});
    await card.focus().catch(() => {});
    await page.waitForTimeout(1500);
    await page.screenshot({ path: join(OUT, `check-${vpName}-${arm.replace('+', '-')}-slide2.png`) });
    m.slide2 = await page.evaluate(() => {
      const vp = [...document.querySelectorAll('.router-marquee [data-viewport], .router-marquee .rm-viewport')].find((v) => v.getBoundingClientRect().height > 0) ?? document.querySelector('.router-marquee');
      const s = vp.querySelectorAll(':is(.rm-slide, .acom-rm-slide)')[1];
      const strip = (h) => h.replace(/<aem-fragment[^>]*>[\s\S]*?<\/aem-fragment>/g, '').replace(/<picture>[\s\S]*?<\/picture>/g, '<picture/>').replace(/<svg[\s\S]*?<\/svg>/g, '<svg/>').replace(/<video[\s\S]*?<\/video>/g, '<video/>');
      return s ? strip(s.querySelector('[class*="content"]')?.outerHTML ?? '').slice(0, 5000) : null;
    });
  }
  await ctx.close();
  return { arm, vp: vpName, ms: Date.now() - t0, blocked, promo, ...m };
}

// ---------- is a difference real? ----------
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export function compare(x, y) {
  if (!x.length || !y.length) return null;
  // Bootstrap the difference of medians (fixed seed, so a rerun of the same data says the same).
  let seed = 7;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const pick = (xs) => xs.map(() => xs[Math.floor(rand() * xs.length)]);
  const diffs = Array.from({ length: 4000 }, () => median(pick(x)) - median(pick(y))).sort((a, b) => a - b);
  // Mann-Whitney U, normal approximation, two-sided.
  const all = [...x.map((v) => [v, 0]), ...y.map((v) => [v, 1])].sort((a, b) => a[0] - b[0]);
  let r1 = 0;
  for (let i = 0; i < all.length;) { let j = i; while (j < all.length && all[j][0] === all[i][0]) j += 1; for (let k = i; k < j; k++) if (all[k][1] === 0) r1 += (i + j + 1) / 2; i = j; }
  const u = r1 - (x.length * (x.length + 1)) / 2;
  const z = (u - (x.length * y.length) / 2) / Math.sqrt((x.length * y.length * (x.length + y.length + 1)) / 12);
  const erfc = (t) => { const k = 1 / (1 + 0.5 * Math.abs(t)); const e = k * Math.exp(-t * t - 1.26551223 + k * (1.00002368 + k * (0.37409196 + k * (0.09678418 + k * (-0.18628806 + k * (0.27886807 + k * (-1.13520398 + k * (1.48851587 + k * (-0.82215223 + k * 0.17087277))))))))); return t >= 0 ? e : 2 - e; };
  const p = erfc(Math.abs(z) / Math.SQRT2);
  const ci = [Math.round(diffs[Math.floor(0.025 * diffs.length)]), Math.round(diffs[Math.floor(0.975 * diffs.length)])];
  return { medianDiff: Math.round(median(x) - median(y)), ci95: ci, p: Math.round(p * 1000) / 1000, real: ci[0] > 0 || ci[1] < 0 };
}

// ---------- run ----------
const pct = (xs, p) => { const s = xs.filter((x) => x != null).sort((a, b) => a - b); if (!s.length) return null; return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };
// Run only when called directly; scorecard/ledger.mjs imports the pieces above.
if (import.meta.url === `file://${process.argv[1]}`) {
// --background: the window opens off screen so the owner can keep working (2026-12-09). Chrome
// slows painting and timers in windows it thinks are hidden, which would skew every timing, so
// those slowdowns are turned off. Still headed: adobe.com refuses headless browsers.
const BACKGROUND = process.argv.includes('--background');
const browser = await chromium.launch({
  headless: false,
  channel: 'chrome',
  args: BACKGROUND ? ['--window-position=-2400,-2400', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] : [],
});
const content = await resolveContent(browser);
writeFileSync(join(OUT, 'hero-content.html'), content.html);
console.log('hero media:', content.heroIds.join(', '), '| hint:', JSON.stringify(content.hintUrls));
const vps = ONLY ? [ONLY] : ['phone', 'desktop'];
const results = [];
const n = CHECK ? 1 : LOADS;
// A network error inside a request handler (adobe.com timing out) is not caught by the load's own
// try: log it, and the load is dropped below, instead of the whole run stopping (2026-12-05).
process.on('unhandledRejection', (e) => console.log(`request handler failed: ${String(e?.message ?? e).split('\n')[0]}`));
for (const vp of vps) {
  for (let i = 0; i < n; i++) {
    const order = ARMS.map((_, k) => ARMS[(k + i) % ARMS.length]);
    for (const arm of order) {
      try {
        const r = await load(browser, arm, vp, content, CHECK);
        // A load where the hero never drew (the page didn't arrive) measures nothing: dropped.
        if (r.heroOnScreen == null && !CHECK) { console.log(`${vp} ${i + 1} ${arm} dropped: the hero never drew`); continue; }
        results.push(r);
        console.log(`${vp} ${String(i + 1).padStart(2)} ${arm.padEnd(9)} hero ${r.heroOnScreen == null ? '—' : Math.round(r.heroOnScreen)} ${r.heroTag ?? ''} lcp ${Math.round(r.lcp)} cls ${r.cls.toFixed(3)} tbt ${Math.round(r.tbt)} block ${Math.round(r.blockReady)} ours ${r.ours} errors ${r.errors} blocked ${r.blocked} promo ${r.promo}${CHECK ? `\n    ${r.labels}` : ''}`);
        if (CHECK) console.log(`    category router: ${r.categoryRouter ? `our cards ${r.categoryRouter.ours}, Milo's cards ${r.categoryRouter.milo}; heading ${JSON.stringify(r.categoryRouter.heading)}` : 'not reached'}`);
        if (CHECK) console.log(`    What's New: ${r.whatsNew ? `our cards ${r.whatsNew.ours}, Milo's cards ${r.whatsNew.milo}, heading shown ${r.whatsNew.heading}, failed blocks ${r.whatsNew.errors}` : 'not reached'}`);
        if (CHECK) console.log(`    Social Proof: ${r.socialProof ? `our slides ${r.socialProof.ours}, Milo's slides ${r.socialProof.milo}, our arrows ${r.socialProof.arrows}, failed ${r.socialProof.failed}` : 'not reached'}`);
        if (CHECK) console.log(`    News: ${r.news ? `our items ${r.news.ours}, Milo's items ${r.news.milo}, failed ${r.news.failed}` : 'not reached'}`);
        if (CHECK) console.log(`    Products: ${r.products ? `our cards ${r.products.ours}, Milo's cards ${r.products.milo}, our hero ${r.products.hero}, failed ${r.products.failed}` : 'not reached'}`);
        if (CHECK) console.log(`    MAS links left ${r.masLeft}\n    ${r.slideDump.join('\n    ')}`);
      } catch (e) { console.log(`${vp} ${i + 1} ${arm} failed: ${e.message.split('\n')[0]}`); }
    }
  }
}
await browser.close();
writeFileSync(join(OUT, CHECK ? 'check.json' : 'loads.json'), JSON.stringify(results, null, 1));
if (!CHECK) {
  const summary = { at: new Date().toISOString(), loads: LOADS, url: URL_HOME, asAuthored: AS_AUTHORED, viewports: {} };
  for (const vp of vps) {
    const row = {};
    for (const arm of ARMS) {
      const rs = results.filter((r) => r.vp === vp && r.arm === arm);
      row[arm] = { n: rs.length };
      for (const k of ['heroOnScreen', 'lcp', 'cls', 'fcp', 'tbt', 'blockReady', 'errors']) { const v = (q) => { const x = pct(rs.map((r) => r[k]), q); return x == null ? null : Math.round(x * 1000) / 1000; }; row[arm][k] = { p50: v(0.5), p75: v(0.75) }; }
      row[arm].lcpElement = rs[0]?.lcpEl ?? null;
    }
    summary.viewports[vp] = row;
    // Is a difference real? Ours against Milo's (and each hint arm against its plain arm): the
    // median difference, a 95% bootstrap range for it, and a rank test. A range that crosses zero
    // means no measurable difference at this many loads; say that, not a percentage.
    const pairs = [['ours', 'milo'], ['ours-two', 'milo'], ['ours', 'ours-two'], ['ours', 'ours-nosp'], ['ours-nosp', 'milo'], ['ours', 'ours-nonews'], ['ours-nonews', 'milo'], ['ours', 'ours-nopc'], ['ours-nopc', 'milo'], ['ours-hero', 'milo'], ['ours', 'ours-hero'], ['milo+head', 'milo'], ['ours-inline', 'milo'], ['ours', 'ours-inline'], ['ours+head', 'milo'], ['ours', 'ours+head'], ['ours+hint', 'milo+hint'], ['milo+hint', 'milo'], ['ours+hint', 'ours']].filter(([a, c]) => ARMS.includes(a) && ARMS.includes(c));
    // heroOnScreen is the visitor's view; lcp is what Google's field data would record.
    summary.viewports[vp].compare = Object.fromEntries(pairs.flatMap(([a, c]) => ['heroOnScreen', 'lcp', 'tbt'].map((k) => {
      const x = results.filter((r) => r.vp === vp && r.arm === a).map((r) => r[k]).filter((v) => v != null);
      const y = results.filter((r) => r.vp === vp && r.arm === c).map((r) => r[k]).filter((v) => v != null);
      return [k === 'heroOnScreen' ? `${a} vs ${c}` : `${a} vs ${c} ${k}`, { metric: k, ...compare(x, y) }];
    })));
  }
  writeFileSync(join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
  // Published for the dashboard (apps/scorecard), next to published.json: this run only, summarized.
  if (!ONLY) writeFileSync(join(HERE, 'live-swap.json'), `${JSON.stringify(summary, null, 2)}\n`);
  console.log(JSON.stringify(summary, null, 2));
}
}

// What every scorecard check shares: the harness server, one way to load a page and measure it,
// pixel diffs, and the shape of a metric. Local lab numbers on one machine; they compare pages
// with each other under the same conditions. They are not field data.
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { start } from '../scripts/serve-milo.mjs';

const require = createRequire(import.meta.url);
export const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

/** The two pages of the router marquee: Milo's own block and ours, same content, same loader. */
export const PAGES = {
  milo: { file: 'milo.html', block: '.router-marquee', own: '/libs/c2/blocks/router-marquee/', pause: '.rm-pause-play' },
  ours: { file: 'ours.html', block: '.acom-router-marquee', own: '/blocks/acom-router-marquee/', shared: '/styles/acom-shared.css', pause: '.acom-rm-pause-play' },
};
/** The two pages of the category router: Milo's own elastic-carousel and ours, same content. No
 * pause control: ready is the first card, and the interaction is a keyboard focus on it. */
export const CR_PAGES = {
  milo: { file: 'category-router-milo.html', block: '.elastic-carousel', own: '/libs/c2/blocks/elastic-carousel/', ready: '.elastic-carousel-item' },
  ours: { file: 'category-router.html', block: '.acom-category-router', own: '/swap-libs/c2/blocks/elastic-carousel/', shared: '/swap-libs/c2/styles/acom-shared.css', ready: '.acom-cr-card' }, // a drop-in: ours under Milo's name (C2-6)
};
/** The two pages of What's New. Milo's is four blocks in three sections (rich-content and
 * base-card x4), so its own files are both blocks' and its DOM is counted over all of them. Ready is
 * the featured card's pause control, and the interaction clicks it, as on the router marquee. */
export const WN_PAGES = {
  milo: { file: 'whats-new-milo.html', block: '.rich-content, .base-card', own: ['/libs/c2/blocks/rich-content/', '/libs/c2/blocks/base-card/'], pause: '.play-pause-button' },
  ours: { file: 'whats-new.html', block: '.rich-content, .base-card', own: ['/swap-libs/c2/blocks/rich-content/', '/swap-libs/c2/blocks/base-card/'], shared: '/swap-libs/c2/styles/acom-shared.css', pause: '.acom-wn-pause' }, // a drop-in: Milo's rich-content, our base-card (C2-6)
};
/** The two pages of Social Proof: Milo's carousel-c2 and ours under its name (a drop-in), same
 * testimonials. No pause control, and the arrows are hidden on phones: ready is the showing slide's
 * button, and the interaction is a keyboard focus on it. Both pages load rich-content for the slides. */
export const SP_PAGES = {
  milo: { file: 'social-proof-milo.html', block: '.carousel-c2', own: '/libs/c2/blocks/carousel-c2/', ready: '.carousel-slide.active .con-button' },
  ours: { file: 'social-proof.html', block: '.carousel-c2', own: '/swap-libs/c2/blocks/carousel-c2/', shared: '/swap-libs/c2/styles/acom-shared.css', ready: '.acom-sp-slide:not([inert]) .acom-sp-cta a' },
};
// Phone runs at 4x slower CPU, roughly a mid-range phone; desktop runs unthrottled.
export const VIEWPORTS = { desktop: { width: 1440, height: 900, cpu: 1 }, phone: { width: 390, height: 844, cpu: 4 } };

export const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
export const gz = (text) => gzipSync(text).length;

let nextPort = 6030;
export async function serve(options) { const port = nextPort++; const server = await start(port, options); return { base: `http://localhost:${port}`, close: () => server.close() }; }

/**
 * Load one page once and measure it: LCP, CLS, long-task blocking time, style and layout time
 * (Chrome's own counters), the block's own requests and bytes, an interaction on the pause control
 * (the INP candidate), DOM size. Returns the page too when keep is set, for axe or a screenshot.
 */
export async function load(browser, base, page, viewport, { keep = false, interact = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, reducedMotion: 'no-preference' });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Performance.enable');
  if (viewport.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: viewport.cpu });
  const errors = [], files = [];
  let cssBytes = 0, sharedBytes = null;
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', async (r) => {
    const path = new URL(r.url()).pathname;
    const body = await r.body().catch(() => Buffer.alloc(0));
    if ([page.own].flat().some((o) => path.startsWith(o))) files.push({ path, bytes: gz(body) });
    if (page.shared && path === page.shared) sharedBytes = gz(body);
    if (path.endsWith('.css')) cssBytes += gz(body);
  });
  await p.addInitScript(() => {
    window.__m = { lcp: 0, cls: 0, tbt: 0, events: [] };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.tbt += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.events.push(e.duration); }).observe({ type: 'event', durationThreshold: 16, buffered: true });
  });
  await p.goto(`${base}/${page.file}`);
  const pause = p.locator(`:is(${page.block}) ${page.pause ?? page.ready} >> visible=true`).first();
  await pause.waitFor({ timeout: 30000 });
  await p.waitForTimeout(1500);
  const counters = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const loaded = await p.evaluate(() => ({ ...window.__m }));
  let interaction = null;
  if (interact) {
    if (page.pause) await pause.click();
    else { await pause.focus(); await p.keyboard.press('Shift'); }
    await p.waitForTimeout(400);
    interaction = Math.max(0, ...(await p.evaluate(() => window.__m.events)));
  }
  const after = await p.evaluate((s) => ({ cls: window.__m.cls, nodes: [...document.querySelectorAll(s)].reduce((n, b) => n + b.querySelectorAll('*').length, 0) }), page.block);
  const result = {
    lcp: loaded.lcp, cls: after.cls, tbt: loaded.tbt, interaction,
    styleMs: (counters.RecalcStyleDuration ?? 0) * 1000, layoutMs: (counters.LayoutDuration ?? 0) * 1000,
    taskMs: (counters.TaskDuration ?? 0) * 1000, scriptMs: (counters.ScriptDuration ?? 0) * 1000,
    blockBytes: files.reduce((n, f) => n + f.bytes, 0), blockRequests: files.length, sharedBytes, cssBytes, nodes: after.nodes, errors,
  };
  if (keep) return { result, page: p, ctx };
  await ctx.close();
  return { result };
}

/** Pixel difference between two PNG buffers of any size: the share of pixels that differ. */
export function diff(a, b) {
  const A = PNG.sync.read(a), B = PNG.sync.read(b);
  const width = Math.min(A.width, B.width), height = Math.min(A.height, B.height);
  const crop = (img) => { const out = new PNG({ width, height }); PNG.bitblt(img, out, 0, 0, width, height, 0, 0); return out; };
  const out = new PNG({ width, height });
  const n = pixelmatch(crop(A).data, crop(B).data, out.data, width, height, { threshold: 0.1 });
  return { share: n / (width * height), image: PNG.sync.write(out), sizeMatch: A.width === B.width && A.height === B.height };
}

/**
 * One line on the scorecard.
 *   rule: 'lte'   ours must be no worse than milo (with slack, for timing noise)
 *         'zero'  ours must be 0
 *         'pass'  a check that passes or fails (ours is true/false)
 *         'info'  tracked over time, no pass line yet
 * labels names the two columns when they are not ours and Milo's (the token check compares two token sets).
 */
export function metric({ check, id, label, unit = '', ours, milo = null, rule = 'info', slack = 0, note = '', labels = null }) {
  let status = 'info';
  if (rule === 'lte' && ours != null && milo != null) status = ours <= milo + slack ? 'pass' : 'fail';
  if (rule === 'zero') status = ours === 0 ? 'pass' : 'fail';
  if (rule === 'pass') status = ours ? 'pass' : 'fail';
  if (ours == null && rule !== 'info') status = 'not-run';
  return { check, id, label, unit, ours, milo, rule, slack, status, note, ...(labels ? { labels } : {}) };
}

#!/usr/bin/env node
// Measure a block on live adobe.com, as Milo builds it today, at the design's four widths: every
// section it spans (background, padding, radius), its heading, and each card's parts (box, type,
// color, radius). Resting (every scroll-driven animation finished, pointer away) and, above 767, with each card hovered.
// Selectors come from scripts/blocks.mjs. Writes src/blocks/<slug>/fixtures/milo-layout.json and
// screenshots to test-assets/screenshots/<slug>/milo-<width>[-hover-<n>].png (one CSS pixel per
// Figma pixel). Headed Chrome: adobe.com refuses headless. Measurement beacons are blocked.
//   node scripts/read-milo-block.mjs --slug=<slug>
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEACONS, PROMO } from '../scorecard/live-swap.mjs';
import { block, LIVE, SPAN, WIDTHS } from './blocks.mjs';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const B = block();
const OUT = join(PKG, `src/blocks/${B.slug}/fixtures/milo-layout.json`);
const SHOTS = join(PKG, `test-assets/screenshots/${B.slug}`);
mkdirSync(SHOTS, { recursive: true });
mkdirSync(join(OUT, '..'), { recursive: true });

const MEASURE = ([heading, cardSel, parts]) => {
  const secs = [...document.querySelectorAll('[data-acom-span]')];
  const top = secs[0].getBoundingClientRect().top + scrollY;
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +(r.y + scrollY - top).toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
  const css = (el, props) => { if (!el) return {}; const s = getComputedStyle(el); return Object.fromEntries(props.map((p) => [p, s.getPropertyValue(p)])); };
  const type = ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'color', 'text-align'];
  const look = ['background-color', 'border-radius', 'padding', 'gap', 'opacity', 'transform', 'object-fit', 'aspect-ratio'];
  const h = [...document.querySelectorAll('h1, h2, h3')].find((e) => e.textContent.trim() === heading);
  const intro = h?.closest('.section');
  return {
    sections: secs.map((s) => ({ ...box(s), classes: s.className, blocks: [...s.querySelectorAll(':scope > div[class]')].map((d) => d.className), ...css(s, ['background-color', 'border-top-left-radius', 'padding-top', 'padding-bottom', 'padding-inline', 'margin-top', 'transform']) })),
    heading: { ...box(h), text: h?.textContent.trim(), ...css(h, type) },
    intro: [...(intro?.querySelectorAll('p, a') ?? [])].filter((e) => e !== h && e.textContent.trim()).slice(0, 6).map((e) => ({ tag: e.tagName, classes: e.className, ...box(e), text: e.textContent.trim().slice(0, 80), ...css(e, type) })),
    cards: [...document.querySelectorAll(secs.map((_, i) => `[data-acom-span="${i}"] ${cardSel}`).join(', '))].map((c) => ({
      classes: c.className, ...box(c), ...css(c, look),
      parts: Object.fromEntries(Object.entries(parts ?? {}).map(([k, sel]) => {
        const el = c.querySelector(sel);
        return [k, el ? { tag: el.tagName, classes: typeof el.className === 'string' ? el.className : '', ...box(el), text: ['title', 'body', 'link'].includes(k) ? el.textContent.trim().slice(0, 100) : undefined, ...css(el, ['title', 'body', 'link'].includes(k) ? type : look), ...(el.tagName === 'IMG' || el.tagName === 'VIDEO' ? { loading: el.getAttribute('loading'), preload: el.getAttribute('preload'), poster: !!el.getAttribute('poster'), autoplay: el.autoplay, muted: el.muted, loop: el.loop } : {}) } : null];
      })),
    })),
  };
};

/** In the page: every scroll-driven animation at its end. Returns how many. */
const SETTLE = () => document.getAnimations().filter((a) => a.timeline && a.timeline !== document.timeline)
  .map((a) => { a.timeline = document.timeline; a.finish(); return a; }).length;

const browser = await chromium.launch({ headless: false, channel: 'chrome' });
const result = { read: new Date().toISOString().slice(0, 10), url: LIVE, note: `Live Milo, ${B.name}: resting after the scroll motion, and each card hovered above 767. y is from the top of the block's first section.`, widths: {} };
try {
  for (const width of WIDTHS) {
    const phone = width < 768;
    const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, deviceScaleFactor: 1 });
    await ctx.route('**/*', (route) => {
      const url = route.request().url();
      if (BEACONS.some((r) => r.test(url))) return route.abort();
      if (PROMO.test(url)) return route.fulfill({ contentType: 'application/json', body: '{}' });
      return route.continue();
    });
    const p = await ctx.newPage();
    await p.goto(LIVE, { waitUntil: 'load', timeout: 120000 });
    // Scroll through the page so every section decorates and lazy media loads.
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });
    await p.locator(B.milo.cards).first().waitFor({ timeout: 30000 });
    const n = await p.evaluate(SPAN, [B.milo.heading, B.milo.cards]);
    if (!n) throw new Error(`heading "${B.milo.heading}" not found at ${width}`);
    await p.mouse.move(2, 2);
    const clip = () => p.evaluate(() => { const s = [...document.querySelectorAll('[data-acom-span]')]; const a = s[0].getBoundingClientRect(), b = s.at(-1).getBoundingClientRect(); return { x: 0, y: a.top + scrollY, width: innerWidth, height: b.bottom - a.top }; });
    // Rest: Milo's section motion is scroll-driven, so parking anywhere leaves some of it part way
    // (scrolling back to the block's top rewinds the cards' stagger). Each scroll-driven animation
    // is moved to the document clock and finished: its end state, wherever the page is scrolled,
    // and still there when a full-page shot resizes the viewport.
    await p.evaluate(async () => { const s = [...document.querySelectorAll('[data-acom-span]')]; for (const x of s) { x.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 600)); } scrollTo(0, s[0].getBoundingClientRect().top + scrollY - 40); });
    await p.waitForTimeout(1500);
    const settled = await p.evaluate(SETTLE);
    await p.waitForTimeout(1000);
    const rest = await p.evaluate(MEASURE, [B.milo.heading, B.milo.cards, B.milo.parts]);
    await p.screenshot({ path: join(SHOTS, `milo-${width}.png`), fullPage: true, clip: await clip() });
    const hover = [];
    if (!phone) {
      const cards = p.locator(B.milo.cards);
      for (let i = 0; i < await cards.count(); i++) {
        await cards.nth(i).scrollIntoViewIfNeeded();
        await p.evaluate(SETTLE);
        await cards.nth(i).hover();
        await p.waitForTimeout(1200);
        hover.push(await p.evaluate(MEASURE, [B.milo.heading, B.milo.cards, B.milo.parts]));
        await p.screenshot({ path: join(SHOTS, `milo-${width}-hover-${i + 1}.png`), fullPage: true, clip: await clip() });
        await p.mouse.move(2, 2);
        await p.waitForTimeout(600);
      }
    }
    result.widths[width] = { rest, hover };
    rest.settled = settled;
    console.log(`${width}: ${settled} scroll animations finished; ${rest.sections.length} sections (${rest.sections.map((s) => Math.round(s.h)).join(' + ')}), ${rest.cards.length} cards, heading ${rest.heading.w}x${rest.heading.h} ${rest.heading['font-size']}`);
    await ctx.close();
  }
} finally { await browser.close(); }
writeFileSync(OUT, `${JSON.stringify(result, null, 2)}\n`);
console.log(`Wrote ${OUT.replace(PKG, '')}`);

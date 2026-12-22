#!/usr/bin/env node
// Every block's accessibility floor and loading must-keeps, proven one item at a time in a real
// browser, on the Milo test pages (harness/milo, our blocks under Milo's names, Milo's loader).
// The list comes from each contract: every a11y.floor and must-keep item whose check names this
// script. An item listed there that no assertion below reaches is refused as unchecked, so a new
// rule can't sit in a contract without a test.
// The router marquee's floor is checked by check-blocks-browser.mjs; its must-keeps are here.
//   node scripts/check-a11y.mjs                  every block
//   node scripts/check-a11y.mjs --slug=social-proof
// Run npm run build first.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';
import { AXE } from '../scorecard/lib.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const ME = 'browser: scripts/check-a11y.mjs';
const PORT = 6081;
const only = process.argv.find((a) => a.startsWith('--slug='))?.slice(7);
const WIDTHS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };

const contract = (slug) => JSON.parse(readFileSync(`${PKG}contracts/acom/${slug}/${slug}.defs.json`, 'utf8'));
const mine = (slug) => {
  const d = contract(slug);
  return [...(d.a11y?.floor ?? []), ...(d['must-keep'] ?? [])].filter((x) => x.check === ME).map((x) => x.id);
};

const problems = [];
let checkedNow;
const expect = (id, where, ok, what) => { checkedNow.add(id); if (!ok) problems.push(`${id} (${where}): ${what}`); };

const server = await start(PORT);
const browser = await chromium.launch();
const base = `http://localhost:${PORT}`;

/** A page; with `spacer`, eight screens of blank space sit above the content, so lazy media must wait
 * (Chrome loads a lazy picture up to about 2500px ahead; three screens was inside that, for Milo's too). */
async function open(file, viewport, { reduced = false, spacer = false, dir } = {}) {
  const phone = viewport.width < 768;
  const ctx = await browser.newContext({ viewport, reducedMotion: reduced ? 'reduce' : 'no-preference', isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  const requests = [];
  page.on('request', (r) => requests.push(r.url()));
  if (spacer) {
    await page.route(`${base}/${file}`, async (route) => {
      const res = await route.fetch();
      let html = await res.text();
      if (spacer) html = html.replace(/<body([^>]*)>/, '<body$1><div data-spacer style="height:800vh"></div>');
      await route.fulfill({ response: res, body: html });
    });
  }
  await page.goto(`${base}/${file}`);
  // Milo's loader sets the page's direction from its locale, so a right-to-left page is set after it.
  if (dir) { await page.waitForLoadState('load'); await page.evaluate((d) => { document.documentElement.dir = d; }, dir); }
  await page.mouse.move(1, 1);
  return { page, ctx, requests };
}
const settle = (page, ms = 600) => page.waitForTimeout(ms);
const axe = async (page, sel) => {
  await page.addScriptTag({ content: AXE });
  return page.evaluate(async (sel) => {
    const r = await window.axe.run(document.querySelectorAll(sel), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id} (${v.nodes.length})`);
  }, sel);
};
/** Images that loaded but are not drawn: the other screen size's picture, fetched for nothing. */
const hiddenLoaded = (page, sel) => page.evaluate((sel) => [...document.querySelectorAll(`${sel} img`)]
  .filter((i) => i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().width === 0)
  .map((i) => i.currentSrc.split('/').pop()), sel);
const noUrlText = (page, sel) => page.evaluate((sel) => {
  const block = document.querySelector(sel);
  const said = [...block.querySelectorAll('[alt], [aria-label]')].map((e) => e.getAttribute('alt') ?? e.getAttribute('aria-label'));
  return said.filter((t) => /\.mp4|https?:/.test(t));
}, sel);
/** Tab until `sel` holds focus (keyboard focus, so :focus-visible applies). */
async function tabTo(page, sel, max = 60) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate((sel) => document.activeElement?.matches(sel), sel)) return true;
  }
  return false;
}

const BLOCKS = {
  // ─── Category router (elastic-carousel's place) ───────────────────────────────────────────
  'category-router': async () => {
    for (const [where, viewport] of Object.entries(WIDTHS)) {
      const { page, ctx } = await open('category-router.html', viewport);
      await page.waitForSelector('.acom-cr-card');
      await settle(page);
      const cards = await page.evaluate(() => [...document.querySelectorAll('.acom-cr-card')].map((a) => {
        const t = (s) => a.querySelector(s)?.textContent.trim() ?? '';
        const name = a.textContent.replace(/\s+/g, ' ').trim();
        const parts = [t('.acom-cr-label'), t('.acom-cr-title'), t('.acom-cr-description')].filter(Boolean);
        const visible = (s) => { const e = a.querySelector(s); if (!e) return true; const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0; };
        return {
          link: a.tagName === 'A' && !!a.getAttribute('href'), labelled: a.hasAttribute('aria-label') || a.hasAttribute('aria-labelledby'),
          nested: a.querySelectorAll('a, button').length, inOrder: parts.every((p, i) => name.indexOf(p) >= (i ? name.indexOf(parts[i - 1]) : 0)) && parts.length >= 2,
          textShown: visible('.acom-cr-title') && visible('.acom-cr-description'),
          icons: [...a.querySelectorAll('img.acom-cr-icon, .acom-cr-icon img, .acom-cr-lockup img')].map((i) => i.loading),
          videos: [...a.querySelectorAll('video')].map((v) => ({ muted: v.muted, preload: v.preload, src: v.currentSrc || v.getAttribute('src') || '' })),
          posters: [...a.querySelectorAll('img.acom-cr-poster')].map((i) => i.loading),
        };
      }));
      expect('a11y-cr-card-link', where, cards.length > 0 && cards.every((c) => c.link && !c.labelled && !c.nested && c.inOrder), JSON.stringify(cards.map(({ link, labelled, nested, inOrder }) => ({ link, labelled, nested, inOrder }))));
      const urls = await noUrlText(page, '.acom-category-router');
      expect('a11y-cr-no-url', where, urls.length === 0, `a media URL is read aloud: ${urls.join(', ')}`);
      expect('a11y-cr-text-visible', where, cards.every((c) => c.textShown), 'a title or description is hidden until hover');
      expect('mk-cr-icons-lazy', where, cards.flatMap((c) => c.icons).every((l) => l === 'lazy'), JSON.stringify(cards.map((c) => c.icons)));
      expect('mk-cr-video-waits', where, cards.flatMap((c) => c.videos).every((v) => v.preload === 'none' && !v.src) && cards.flatMap((c) => c.posters).every((l) => l === 'lazy'), JSON.stringify(cards.map((c) => c.videos)));
      expect('a11y-cr-video', `${where}, at rest`, cards.flatMap((c) => c.videos).every((v) => v.muted), 'a video is not muted');
      if (where === 'desktop') {
        // Keyboard focus gets what hover gets: the same card widths and the same video playing.
        const look = () => page.evaluate(() => [...document.querySelectorAll('.acom-cr-card')].map((a) => ({ w: Math.round(a.getBoundingClientRect().width), playing: !!a.querySelector('video') && !a.querySelector('video').paused })));
        await page.hover('.acom-cr-card >> nth=1'); await settle(page, 900);
        const hovered = await look();
        await page.mouse.move(1, 1); await settle(page, 900);
        await page.evaluate(() => document.querySelectorAll('.acom-cr-card')[0].focus()); // start just before card 2
        await page.keyboard.press('Tab'); await settle(page, 900);
        const focused = await look();
        expect('a11y-cr-focus-like-hover', where, JSON.stringify(hovered) === JSON.stringify(focused), `hover ${JSON.stringify(hovered)} vs focus ${JSON.stringify(focused)}`);
      }
      if (where === 'phone') {
        // Only the frontmost card at least 60% on screen plays.
        const playing = await page.evaluate(async () => {
          const items = [...document.querySelectorAll('.acom-cr-card')];
          items[0].scrollIntoView({ block: 'center' });
          await new Promise((r) => setTimeout(r, 900));
          return items.map((a) => a.querySelector('video') && !a.querySelector('video').paused).filter(Boolean).length;
        });
        expect('mk-cr-video-plays-seen', where, playing <= 1, `${playing} videos play at once`);
      }
      await ctx.close();
    }
    // Reduced motion: hover never starts a video.
    const { page, ctx } = await open('category-router.html', WIDTHS.desktop, { reduced: true });
    await page.waitForSelector('.acom-cr-card');
    await page.hover('.acom-cr-card >> nth=0'); await settle(page, 900);
    const playing = await page.evaluate(() => [...document.querySelectorAll('.acom-cr-card video')].filter((v) => !v.paused).length);
    expect('a11y-cr-video', 'desktop, reduced motion', playing === 0, `${playing} videos play under reduced motion`);
    await ctx.close();
  },

  // ─── What's New (base-card's place) ───────────────────────────────────────────────────────
  'whats-new': async () => {
    for (const [where, viewport] of Object.entries(WIDTHS)) {
      // Spacer first: nothing in the block loads before it nears the screen.
      {
        const { page, ctx, requests } = await open('whats-new.html', viewport, { spacer: true });
        await page.waitForSelector('.acom-wn-media');
        await settle(page, 1200);
        const early = await page.evaluate(() => ({
          lazy: [...document.querySelectorAll('.acom-whats-new img')].map((i) => i.loading),
          videos: [...document.querySelectorAll('.acom-wn-video')].map((v) => ({ preload: v.preload, src: v.currentSrc || v.getAttribute('src') || '' })),
        }));
        expect('mk-wn-lazy', where, early.lazy.every((l) => l === 'lazy'), JSON.stringify(early.lazy));
        expect('mk-wn-video-waits', where, early.videos.every((v) => v.preload === 'none' && !v.src) && !requests.some((u) => /\.mp4/.test(u)), `before the block nears the screen: ${JSON.stringify(early.videos)}`);
        await ctx.close();
      }
      const { page, ctx } = await open('whats-new.html', viewport);
      await page.waitForSelector('.acom-wn-media');
      await page.evaluate(() => document.querySelector('.acom-whats-new').scrollIntoView({ block: 'center' }));
      await settle(page, 1500);
      const cards = await page.evaluate(() => [...document.querySelectorAll('.acom-whats-new')].map((card) => {
        const links = card.querySelectorAll('a');
        const link = links[0];
        const before = link && getComputedStyle(link, '::before');
        const icon = card.querySelector('.acom-wn-icon');
        return {
          links: links.length, named: !!link?.textContent.trim() && !link.hasAttribute('aria-label'),
          coversCard: before?.content !== 'none' && before?.position === 'absolute',
          icon: icon ? icon.alt : null,
        };
      }));
      expect('a11y-wn-card-link', where, cards.length > 0 && cards.every((c) => c.links === 1 && c.named && c.coversCard), JSON.stringify(cards));
      expect('a11y-wn-icon-name', where, cards.every((c) => c.icon === null || c.icon.trim().length > 0), `icon alts: ${JSON.stringify(cards.map((c) => c.icon))}`);
      const urls = await noUrlText(page, 'main');
      expect('a11y-wn-no-url', where, urls.length === 0, `a media URL is read aloud: ${urls.join(', ')}`);
      const hidden = await hiddenLoaded(page, 'main');
      expect('mk-wn-other-size', where, hidden.length === 0, `loaded but not drawn: ${hidden.join(', ')}`);
      const video = await page.evaluate(async () => {
        const v = document.querySelector('.acom-wn-video'); const b = document.querySelector('.acom-wn-pause');
        if (!v || !b) return null;
        const before = b.getAttribute('aria-label');
        b.click(); await new Promise((r) => setTimeout(r, 200));
        return { muted: v.muted, before, after: b.getAttribute('aria-label'), pausedAfter: v.paused };
      });
      expect('a11y-wn-video', where, video && video.muted && /^pause\b/i.test(video.before) && /^play\b/i.test(video.after) && video.pausedAfter, JSON.stringify(video));
      if (where === 'desktop') {
        const zoom = () => page.evaluate(() => getComputedStyle(document.querySelectorAll('.acom-wn-media')[1].querySelector('img, video')).transform);
        await page.mouse.move(1, 1); await settle(page, 900);
        const rest = await zoom();
        await page.hover('.acom-wn-media >> nth=1', { force: true }); await settle(page, 900);
        const hovered = await zoom();
        await page.mouse.move(1, 1); await settle(page, 900);
        // Keyboard focus on card 2's link: focus card 1's, then Tab (the pause button may sit between).
        await page.evaluate(() => document.querySelectorAll('.acom-whats-new a')[0].focus());
        const second = await page.evaluate(() => { const a = document.querySelectorAll('.acom-whats-new a')[1]; a.dataset.acomTarget = ''; return !!a; });
        if (second) await tabTo(page, '[data-acom-target]', 4);
        await settle(page, 900);
        const focused = await zoom();
        expect('a11y-wn-focus-like-hover', where, hovered !== rest && hovered === focused, `rest ${rest}, hover ${hovered}, focus ${focused}`);
      }
      await ctx.close();
    }
    const { page, ctx } = await open('whats-new.html', WIDTHS.desktop, { reduced: true });
    await page.waitForSelector('.acom-wn-media');
    await page.evaluate(() => document.querySelector('.acom-whats-new').scrollIntoView({ block: 'center' }));
    await settle(page, 1500);
    const playing = await page.evaluate(() => [...document.querySelectorAll('.acom-wn-video')].filter((v) => !v.paused).length);
    expect('a11y-wn-video', 'desktop, reduced motion', playing === 0, `${playing} videos autoplay under reduced motion`);
    await ctx.close();
  },

  // ─── Social Proof (carousel-c2's place) ───────────────────────────────────────────────────
  'social-proof': async () => {
    const raw = await (await fetch(`${base}/social-proof.html`)).text();
    const authoredLevel = /<blockquote>\s*<(h[1-6])/i.exec(raw)?.[1].toUpperCase();
    for (const [where, viewport] of Object.entries(WIDTHS)) {
      {
        const { page, ctx, requests } = await open('social-proof.html', viewport, { spacer: true });
        await page.waitForSelector('.acom-sp-track');
        await settle(page, 1200);
        const early = await page.evaluate(() => ({
          lazy: [...document.querySelectorAll('.acom-sp-slide img')].map((i) => i.loading),
          loaded: [...document.querySelectorAll('.acom-sp-slide img')].filter((i) => i.complete && i.naturalWidth > 0).length,
          slides: document.querySelector('.acom-sp-track').childElementCount,
        }));
        expect('mk-sp-lazy', where, early.lazy.every((l) => l === 'lazy') && early.loaded === 0, `before the carousel nears the screen: ${early.loaded} loaded, loading ${JSON.stringify(early.lazy)}`);
        expect('mk-sp-copies-late', where, early.slides === 3, `${early.slides} slides on load; the copies should wait for the first move`);
        void requests;
        await ctx.close();
      }
      const { page, ctx } = await open('social-proof.html', viewport);
      await page.waitForSelector('.acom-sp-track');
      await page.evaluate(() => document.querySelector('.carousel-c2').scrollIntoView({ block: 'center' }));
      await settle(page, 1200);
      const s = await page.evaluate(() => {
        const block = document.querySelector('.carousel-c2');
        const track = block.querySelector('.acom-sp-track');
        const slides = [...track.children];
        return {
          group: block.getAttribute('role'), rd: block.getAttribute('aria-roledescription'), label: block.getAttribute('aria-label') ?? '',
          slides: slides.map((x) => ({ role: x.getAttribute('role'), rd: x.getAttribute('aria-roledescription'), label: x.getAttribute('aria-label'), inert: x.inert })),
          arrows: [...block.querySelectorAll('.acom-sp-arrow')].map((b) => ({ tag: b.tagName, name: b.getAttribute('aria-label'), iconHidden: b.querySelector('svg')?.getAttribute('aria-hidden') === 'true', shown: b.getBoundingClientRect().width > 0 })),
          dots: [...block.querySelectorAll('.acom-dot-pagination-dot')].map((d) => ({ current: d.hasAttribute('aria-current'), sr: d.textContent.trim() })),
          quote: slides[1].querySelector('.acom-sp-quote-text')?.tagName,
        };
      });
      expect('a11y-sp-carousel', where, s.group === 'group' && s.rd === 'carousel' && s.label.length > 0, JSON.stringify({ group: s.group, rd: s.rd, label: s.label }));
      expect('a11y-sp-slide', where, s.slides.length === 3 && s.slides.every((x) => x.role === 'group' && x.rd === 'slide' && /^\d+ of 3$/.test(x.label)), JSON.stringify(s.slides));
      expect('a11y-sp-dots', where, s.dots.filter((d) => d.current).length === 1 && s.dots.every((d, i) => d.sr === `Slide ${i + 1} of 3`), JSON.stringify(s.dots));
      expect('a11y-sp-quote-level', where, !!authoredLevel && s.quote === authoredLevel, `authored ${authoredLevel}, built ${s.quote}`);
      const hidden = await hiddenLoaded(page, '.carousel-c2');
      expect('mk-sp-other-size', where, hidden.length === 0, `loaded but not drawn: ${hidden.join(', ')}`);
      const severe = await axe(page, '.carousel-c2');
      expect('a11y-sp-axe', where, severe.length === 0, severe.join('; '));
      if (where === 'desktop') {
        expect('a11y-sp-arrows', where, s.arrows.length === 2 && s.arrows.every((a) => a.tag === 'BUTTON' && a.iconHidden && a.shown) && s.arrows[0].name === 'Previous slide' && s.arrows[1].name === 'Next slide', JSON.stringify(s.arrows));
        // Tab order: previous, the showing slide's button, next.
        await page.evaluate(() => document.querySelector('.acom-sp-prev').focus());
        const order = [];
        for (let i = 0; i < 2; i++) {
          await page.keyboard.press('Tab');
          order.push(await page.evaluate(() => { const a = document.activeElement; return a.closest('.acom-sp-slide') ? `slide ${a.closest('.acom-sp-slide').getAttribute('aria-label')}` : a.className.match(/acom-sp-(prev|next)/)?.[1] ?? a.tagName; }));
        }
        expect('a11y-sp-arrows', `${where}, tab order`, order[0] === 'slide 1 of 3' && order[1] === 'next', `after previous, Tab meets ${order.join(', ')}`);
        // Focus ring on keyboard focus.
        const ring = await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return { outline: c.outlineStyle, width: c.outlineWidth, shadow: c.boxShadow }; });
        expect('a11y-sp-focus-ring', where, (ring.outline !== 'none' && parseFloat(ring.width) >= 2) || ring.shadow !== 'none', JSON.stringify(ring));
        // Keys move, the live region says where, the dots follow, and the hidden slides stay hidden.
        await page.keyboard.press('ArrowRight'); await settle(page, 1000);
        const after = await page.evaluate(() => {
          const track = document.querySelector('.acom-sp-track'); const slides = [...track.children];
          return {
            live: document.querySelector('.carousel-c2 [aria-live="polite"]')?.textContent, count: slides.length,
            current: [...document.querySelectorAll('.acom-dot-pagination-dot')].findIndex((d) => d.hasAttribute('aria-current')),
            inert: slides.map((x, i) => (i === 1) !== x.inert), copies: slides.filter((x) => x.getAttribute('aria-hidden') === 'true').map((x) => x.querySelectorAll('[id]').length + (x.hasAttribute('aria-label') ? 1 : 0)),
          };
        });
        expect('a11y-sp-keys', where, after.current === 1, `ArrowRight: dot ${after.current} is current`);
        expect('a11y-sp-live', where, after.live === 'Slide 2 of 3', `live region says "${after.live}"`);
        expect('a11y-sp-inert', where, after.inert.every(Boolean) && after.copies.length === 3 && after.copies.every((n) => n === 0), JSON.stringify(after));
        expect('mk-sp-copies-late', `${where}, after a move`, after.count === 6, `${after.count} slides after the first move`);
      }
      await ctx.close();
    }
    // Right to left: ArrowRight goes back.
    {
      const { page, ctx } = await open('social-proof.html', WIDTHS.desktop, { dir: 'rtl' });
      await page.waitForSelector('.acom-sp-track');
      await page.evaluate(() => document.querySelector('.acom-sp-next').focus());
      await page.keyboard.press('ArrowRight'); await settle(page, 1000);
      const current = await page.evaluate(() => [...document.querySelectorAll('.acom-dot-pagination-dot')].findIndex((d) => d.hasAttribute('aria-current')));
      expect('a11y-sp-keys', 'desktop, right to left', current === 2, `ArrowRight in RTL: dot ${current} is current (want the last)`);
      await ctx.close();
    }
    // Reduced motion: no scroll-in, no glide.
    {
      const { page, ctx } = await open('social-proof.html', WIDTHS.desktop, { reduced: true });
      await page.waitForSelector('.acom-sp-track');
      const m = await page.evaluate(() => {
        const track = document.querySelector('.acom-sp-track');
        // The block's own motion: the glide, the scroll-in and the copy's fade. The arrows' hover and
        // press feedback is Spectrum's action button as it ships (0.13s, a small press scale).
        const own = [track, ...track.children, ...document.querySelectorAll('.acom-sp-copy, .section-background')].map((e) => getComputedStyle(e));
        const arrows = [...document.querySelectorAll('.acom-sp-arrow')].map((e) => getComputedStyle(e));
        return own.filter((c) => c.animationName !== 'none' || c.transitionDuration.split(',').some((d) => parseFloat(d) > 0)).length
          + arrows.filter((c) => c.animationName !== 'none').length;
      });
      expect('a11y-sp-reduced-motion', 'desktop', m === 0, `${m} elements still animate or transition`);
      await ctx.close();
    }
  },

  // ─── rich-content: the section headings on the category router and What's New pages ───────
  'rich-content': async () => {
    for (const file of ['category-router.html', 'whats-new.html']) {
      const raw = await (await fetch(`${base}/${file}`)).text();
      const cell = /class="rich-content[^"]*"[\s\S]*?<div>\s*<div>([\s\S]*?)<\/div>\s*<\/div>/.exec(raw)?.[1] ?? '';
      const authored = /<(h[1-3])/i.exec(cell)?.[1].toUpperCase();
      for (const [where, viewport] of Object.entries({ ...WIDTHS, reflow: { width: 320, height: 640 } })) {
        const { page, ctx, requests } = await open(file, viewport);
        await page.waitForSelector('.acom-rc-heading');
        await settle(page, 800);
        const s = await page.evaluate(() => {
          const block = document.querySelector('.acom-rich-content');
          return {
            heading: block.querySelector('.acom-rc-heading').tagName, eyebrow: block.querySelector('.acom-rc-eyebrow')?.tagName ?? null,
            media: block.querySelectorAll('img, picture, video, iframe').length,
            sideways: document.documentElement.scrollWidth > innerWidth || block.scrollWidth > block.clientWidth,
          };
        });
        const at = `${file.replace('.html', '')} ${where}`;
        if (where === 'reflow') { expect('a11y-rc-reflow', at, !s.sideways, 'something scrolls sideways at 320'); await ctx.close(); continue; }
        expect('a11y-rc-heading-level', at, s.heading === authored, `authored ${authored}, built ${s.heading}`);
        expect('a11y-rc-eyebrow', at, s.eyebrow === null || s.eyebrow === 'P', `the eyebrow is a ${s.eyebrow}`);
        expect('mk-rc-no-media', at, s.media === 0, `${s.media} media elements in a heading`);
        expect('mk-rc-fallback-only', at, !requests.some((u) => /acom-fallback/.test(u)), "a page of headings asked for Milo's rich-content");
        const severe = await axe(page, '.acom-rich-content');
        expect('a11y-rc-axe', at, severe.length === 0, severe.join('; '));
        await ctx.close();
      }
    }
  },

  // ─── Tabs (Milo's tabs: quiet and radio sets; the dark pill is handed back) ──────────────
  'tabs': async () => {
    for (const [where, viewport] of Object.entries({ ...WIDTHS, reflow: { width: 320, height: 640 } })) {
      const { page, ctx, requests } = await open('tabs.html', viewport);
      await page.waitForSelector('.acom-tabs .acom-tabs-panel', { state: 'attached' });
      await settle(page, 800);
      if (where === 'reflow') {
        const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        expect('a11y-tabs-reflow', where, !sideways, 'something scrolls sideways at 320');
        await ctx.close();
        continue;
      }
      const sets = await page.evaluate(() => [...document.querySelectorAll('.acom-tabs')].map((b) => {
        const shown = (e) => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
        const own = b.querySelector(':scope > .acom-tabs-control');
        const list = own.querySelector('[role=tablist]'), group = own.querySelector('[role=radiogroup]'), select = own.querySelector('.s2a-picker select');
        const tabs = [...own.querySelectorAll('[role=tab]')];
        const panels = [...b.querySelector('.acom-tabs-panels').children];
        const named = (e) => (e?.getAttribute('aria-label') || document.getElementById(e?.getAttribute('aria-labelledby') ?? '')?.textContent || '').trim();
        return {
          id: b.id, onScreen: !b.closest('[hidden]'), list: !!list, group: !!group,
          listName: named(list), groupName: named(group), pickerName: select?.closest('label')?.textContent.replace(select.textContent, '').trim() ?? '',
          groupShown: shown(group), pickerShown: shown(select),
          radios: group ? [...group.querySelectorAll('input')].map((i) => `${i.type}:${i.name}`) : [],
          tabs: tabs.map((t) => ({ id: t.id, controls: t.getAttribute('aria-controls'), stop: t.tabIndex })),
          panels: panels.map((p) => ({ id: p.id, role: p.getAttribute('role'), by: p.getAttribute('aria-labelledby'), hidden: p.hidden, display: getComputedStyle(p).display })),
          selected: [...panels].filter((p) => !p.hidden).map((p) => p.id),
        };
      }));
      for (const s of sets) {
        const at = `${where} ${s.id}`;
        if (s.list) {
          const ok = s.tabs.length === s.panels.length && s.tabs.every((t, i) => t.controls === s.panels[i].id && s.panels[i].role === 'tabpanel' && s.panels[i].by === t.id);
          expect('a11y-tabs-roles', at, ok, `tabs ${JSON.stringify(s.tabs)} panels ${JSON.stringify(s.panels)}`);
          expect('a11y-tabs-name', at, s.listName.length > 0, 'the tablist has no name');
          expect('a11y-tabs-keys', at, s.tabs.filter((t) => t.stop === 0).length === 1, `tab stops ${s.tabs.map((t) => t.stop)}`);
        }
        if (s.group) {
          const phone = where === 'phone';
          const one = !s.onScreen || (phone ? !s.groupShown && s.pickerShown : s.groupShown && !s.pickerShown);
          expect('a11y-tabs-radio', at, s.radios.length > 1 && s.radios.every((r) => r === s.radios[0] && r.startsWith('radio:')) && one, `radios ${s.radios}; group shown ${s.groupShown}, picker shown ${s.pickerShown}`);
          expect('a11y-tabs-name', at, s.groupName.length > 0 && s.pickerName === s.groupName, `group "${s.groupName}", picker "${s.pickerName}"`);
        }
        expect('a11y-tabs-hidden', at, s.selected.length === 1 && s.panels.every((p) => p.hidden === (p.display === 'none')), `shown ${s.selected}; ${JSON.stringify(s.panels.map((p) => [p.hidden, p.display]))}`);
      }
      const severe = await axe(page, '.acom-tabs');
      expect('a11y-tabs-axe', where, severe.length === 0, severe.join('; '));
      {
        // C2-63: the same tabs with our merch cards in the panels (the plans page's Studio links).
        const pc = await open('plans-cards.html', viewport);
        // Measured once the cards have risen in: mid-fade, their text is partly transparent.
        await pc.page.waitForFunction(() => document.querySelectorAll('.acom-merch-card-item').length >= 20 && !document.querySelector('.acom-tabs-entering'), null, { timeout: 30000 });
        const sev = await axe(pc.page, '.acom-tabs, .acom-merch-card');
        expect('a11y-tabs-axe', `${where}, with our cards`, sev.length === 0, sev.join('; '));
        await pc.ctx.close();
      }
      expect('mk-tabs-fallback', where, !requests.some((u) => /acom-fallback/.test(u)), "a page of quiet and radio sets asked for Milo's tabs");
      if (where === 'desktop') {
        // Keys: Tab reaches the selected tab, arrows move focus, Enter selects; a radio set moves with arrows.
        const reached = await tabTo(page, '#tab-filter-1');
        await page.keyboard.press('ArrowRight');
        const moved = await page.evaluate(() => document.activeElement.id);
        await page.keyboard.press('Enter');
        const picked = await page.evaluate(() => document.querySelector('#tabs-filter [aria-selected=true]').id);
        const into = await tabTo(page, '#tab-segment-design-1', 3);
        await page.keyboard.press('ArrowRight');
        const radio = await page.evaluate(() => [document.activeElement.id, document.querySelector('#tabs-segment-design input:checked').id, document.querySelector('#tab-panel-segment-design-2').hidden]);
        expect('a11y-tabs-keys', where, reached && moved === 'tab-filter-2' && picked === 'tab-filter-2' && into && radio[0] === 'tab-segment-design-2' && radio[1] === radio[0] && radio[2] === false, `reached ${reached}, ArrowRight -> ${moved}, Enter -> ${picked}, into the panel ${into}, radio ${radio}`);
        // Nested: switching the outer set leaves the inner sets as they were; no jump above the set.
        const nested = await page.evaluate(() => {
          const y = () => Math.round(document.querySelector('#tabs-filter').getBoundingClientRect().top + scrollY);
          const before = y();
          document.querySelector('#tab-filter-3').click();
          document.querySelector('#tab-filter-2').click();
          return { before, after: y(), design: document.querySelector('#tabs-segment-design input:checked').id, inside: !!document.querySelector('#tab-panel-filter-2 #tabs-segment-design #tab-panel-segment-design-2 .acom-test-panel') };
        });
        expect('mk-tabs-nested', where, nested.design === 'tab-segment-design-2' && nested.inside, JSON.stringify(nested));
        expect('mk-tabs-no-jump', where, nested.before === nested.after, `the set moved from ${nested.before} to ${nested.after}`);
      }
      await ctx.close();
      // A deeplink opens its tab.
      const d = await open('tabs.html?filter=video', viewport);
      await d.page.waitForSelector('.acom-tabs .acom-tabs-panel', { state: 'attached' });
      const deep = await d.page.evaluate(() => document.querySelector('#tabs-filter [aria-selected=true]')?.id);
      expect('mk-tabs-deeplink', where, deep === 'tab-filter-3', `?filter=video opened ${deep}`);
      await d.ctx.close();
      // Reduced motion: nothing in the block animates.
      const r = await open('tabs.html', viewport, { reduced: true });
      await r.page.waitForSelector('.acom-tabs .acom-tabs-panel', { state: 'attached' });
      await r.page.evaluate(() => document.querySelector('#tab-filter-2').click());
      const moving = await r.page.evaluate(() => [...document.querySelectorAll('.acom-tabs, .acom-tabs *')].filter((e) => e.getAnimations().length).map((e) => e.className));
      expect('a11y-tabs-motion', where, moving.length === 0, `animating under reduce: ${moving.slice(0, 3)}`);
      await r.ctx.close();
      // A dark set (the product pages') is ours: S2 Tabs on black, named, one stop, no axe finding.
      const dk = await open('tabs-dark.html', viewport);
      await dk.page.waitForSelector('.acom-tabs .acom-tabs-panel', { state: 'attached' });
      const dark = await dk.page.evaluate(() => {
        const b = document.querySelector('.tabs');
        const tabs = [...b.querySelectorAll('[role=tab]')];
        return { ours: !!b.querySelector('.acom-tabs-control [role=tablist]'), milo: !!b.querySelector('.tab-list-container'), name: b.querySelector('[role=tablist]')?.getAttribute('aria-label') ?? '', stops: tabs.filter((t) => t.tabIndex === 0).length, paired: tabs.every((t) => document.getElementById(t.getAttribute('aria-controls'))?.getAttribute('aria-labelledby') === t.id) };
      });
      expect('a11y-tabs-roles', `${where} dark`, dark.ours && !dark.milo && dark.paired, JSON.stringify(dark));
      expect('a11y-tabs-name', `${where} dark`, dark.name.length > 0, 'the dark tablist has no name');
      expect('a11y-tabs-keys', `${where} dark`, dark.stops === 1, `tab stops ${dark.stops}`);
      const darkSevere = await axe(dk.page, '.acom-tabs');
      expect('a11y-tabs-axe', `${where} dark`, darkSevere.length === 0, darkSevere.join('; '));
      expect('mk-tabs-fallback', `${where} dark`, !dk.requests.some((u) => /acom-fallback/.test(u)), "a page of a dark set asked for Milo's tabs");
      await dk.ctx.close();
      // A set with no look class is Milo's tabs, untouched.
      const k = await open('tabs-fallback.html', viewport);
      await k.page.waitForSelector('.tabs[data-block-status="loaded"], .tabs[data-failed]', { state: 'attached' });
      const milo = await k.page.evaluate(() => { const b = document.querySelector('.tabs'); return { milo: !!b.querySelector('.tab-list-container [role=tab]'), ours: !!b.querySelector('.acom-tabs-control') }; });
      expect('mk-tabs-fallback', where, milo.milo && !milo.ours && k.requests.some((u) => /tabs\.js\?acom-fallback/.test(u)), `${JSON.stringify(milo)}; asked for Milo's tabs ${k.requests.some((u) => /acom-fallback/.test(u))}`);
      await k.ctx.close();
    }
  },

  // ─── News (news's place) ──────────────────────────────────────────────────────────────────
  'news': async () => {
    const raw = await (await fetch(`${base}/news.html`)).text();
    const names = [...raw.matchAll(/<a [^>]*>Read story \| ([^<]+)<\/a>/g)].map((m) => m[1].trim());
    for (const [where, viewport] of Object.entries({ ...WIDTHS, reflow: { width: 320, height: 640 } })) {
      const { page, ctx, requests } = await open('news.html', viewport);
      await page.waitForSelector('.acom-news-item');
      await page.locator('.acom-news').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => [...document.querySelectorAll('.acom-news img')].every((i) => i.complete));
      await settle(page, 800);
      if (where === 'reflow') {
        const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        expect('a11y-news-reflow', where, !sideways, 'something scrolls sideways at 320');
        await ctx.close();
        continue;
      }
      const s = await page.evaluate(() => {
        const block = document.querySelector('.acom-news');
        const links = [...block.querySelectorAll('.acom-news-link')];
        return {
          eyebrow: block.querySelector('.acom-news-eyebrow')?.tagName,
          titles: [...block.querySelectorAll('.acom-news-title')].map((t) => t.tagName),
          links: links.map((a) => ({ text: a.textContent.trim(), name: a.getAttribute('aria-label') })),
          order: links.map((a) => { const r = a.getBoundingClientRect(); return [r.top + scrollY, r.left]; }),
          icons: [...block.querySelectorAll('img')].map((i) => i.getAttribute('alt')),
          media: [...block.querySelectorAll('img, picture, video, iframe')].length,
        };
      });
      expect('a11y-news-eyebrow-level', where, s.eyebrow === 'H2', `the eyebrow is a ${s.eyebrow}, authored H2`);
      expect('a11y-news-title-level', where, s.titles.length === 3 && s.titles.every((t) => t === 'H3'), `titles ${s.titles.join(', ')}, authored H3`);
      expect('a11y-news-link-name', where, s.links.length === names.length && s.links.every((l, i) => l.name === names[i] && l.name.toLowerCase().includes(l.text.toLowerCase())), JSON.stringify(s.links));
      expect('a11y-news-icon', where, s.icons.length === 1 && s.icons[0] === '', `icon alts: ${JSON.stringify(s.icons)}`);
      const inOrder = s.order.every((p, i) => i === 0 || p[0] > s.order[i - 1][0] + 1 || (Math.abs(p[0] - s.order[i - 1][0]) <= 1 && p[1] > s.order[i - 1][1]));
      const reached = await tabTo(page, '.acom-news-link');
      const ring = await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2; });
      expect('a11y-news-focus', where, inOrder && reached && ring, `order ${inOrder}, reached by Tab ${reached}, ring ${ring}`);
      const severe = await axe(page, '.acom-news');
      expect('a11y-news-axe', where, severe.length === 0, severe.join('; '));
      const fetched = requests.filter((u) => /\.(png|jpe?g|webp|gif|avif|svg|mp4|webm)(\?|$)/.test(u));
      expect('mk-news-nothing-else', where, s.media === 1 && fetched.length === 1 && /experience-cloud/.test(fetched[0]), `media ${s.media}, fetched ${fetched.map((u) => u.split('/').pop()).join(', ')}`);
      const clamp = await page.evaluate(() => {
        const b = document.querySelector('.acom-news-body');
        b.textContent = 'A body far longer than any story would carry, so it must stop. '.repeat(12);
        return b.getBoundingClientRect().height / parseFloat(getComputedStyle(b).lineHeight);
      });
      expect('mk-news-clamp', where, Math.round(clamp) === 3, `${clamp.toFixed(2)} lines`);
      await ctx.close();
      // Reduced motion: nothing in the block moves while it scrolls in.
      const r = await open('news.html', viewport, { reduced: true });
      await r.page.waitForSelector('.acom-news-item');
      await r.page.evaluate(() => { const n = document.querySelector('.acom-news'); scrollTo(0, n.getBoundingClientRect().top + scrollY - innerHeight * 0.8); });
      await settle(r.page, 600);
      const moving = await r.page.evaluate(() => [...document.querySelectorAll('.acom-news *')].filter((e) => e.getAnimations().length || getComputedStyle(e).transform !== 'none').map((e) => e.className));
      expect('a11y-news-reduced-motion', where, moving.length === 0, `moving under reduce: ${moving.slice(0, 3).join(', ')}`);
      // ...and every piece is still painted: nothing of the page (the section's background) sits over it.
      const covered = await r.page.evaluate(() => { document.querySelector('.acom-news').scrollIntoView({ block: 'center' }); return [...document.querySelectorAll('.acom-news-icon, .acom-news-eyebrow, .acom-news-title, .acom-news-body, .acom-news-link-text')].filter((e) => { const b = e.getBoundingClientRect(); const top = document.elementFromPoint(b.x + Math.min(10, b.width / 2), b.y + b.height / 2); return !(top && (e.contains(top) || top.contains(e)) && top.closest('.acom-news')); }).map((e) => e.className); });
      expect('a11y-news-reduced-motion', where, covered.length === 0, `covered by the page under reduce: ${covered.slice(0, 4).join(', ')}`);
      await r.ctx.close();
    }
  },

  // ─── Products (explore-card's place, and rich-content's dark hero) ──────────────────────────
  'products': async () => {
    const GRID = '.section:has(> .acom-product-card)';
    for (const [where, viewport] of Object.entries({ ...WIDTHS, reflow: { width: 320, height: 640 } })) {
      const { page, ctx } = await open('products.html', viewport);
      await page.waitForSelector('.acom-product-card');
      await page.waitForSelector('.acom-rc-hero .acom-rc-cta a');
      await page.locator(GRID).scrollIntoViewIfNeeded();
      await settle(page, 800);
      if (where === 'reflow') {
        const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        expect('a11y-pc-reflow', where, !sideways, 'something scrolls sideways at 320');
        await ctx.close();
        continue;
      }
      const s = await page.evaluate(() => {
        const cards = [...document.querySelectorAll('.acom-product-card')];
        return {
          cards: cards.map((c) => ({
            links: c.querySelectorAll('a, button').length,
            title: c.querySelector('.acom-product-card-title')?.tagName,
            text: c.querySelector('.acom-product-card-title')?.textContent.trim(),
            tracking: c.querySelector('a')?.dataset.trackingLabel,
            imgs: [...c.querySelectorAll('img')].map((i) => ({ alt: i.getAttribute('alt'), loading: i.getAttribute('loading') })),
            at: (({ top, left }) => [top + scrollY, left])(c.getBoundingClientRect()),
          })),
          hero: { h: document.querySelector('.acom-rc-hero .acom-rc-heading')?.tagName, cta: document.querySelector('.acom-rc-hero .acom-rc-cta a')?.textContent.trim() },
        };
      });
      const names = await Promise.all((await page.locator('.acom-product-card-link').all()).map((l) => l.ariaSnapshot()));
      expect('a11y-pc-one-link', where, s.cards.length === 9 && s.cards.every((c, i) => c.links === 1 && names[i].includes(`"${c.text} `)), `links per card ${s.cards.map((c) => c.links).join('')}; names ${names.slice(0, 2).join(' / ')}`);
      expect('a11y-pc-title-level', where, s.cards.every((c) => c.title === 'H3'), `titles ${s.cards.map((c) => c.title).join(', ')}, authored H3`);
      const urls = await noUrlText(page, GRID);
      expect('a11y-pc-decorative', where, s.cards.every((c) => c.imgs.length && c.imgs.every((i) => i.alt === '')) && urls.length === 0, `alts ${JSON.stringify(s.cards[0].imgs)}; media URLs read: ${urls.join(', ')}`);
      expect('mk-pc-lazy', where, s.cards.every((c) => c.imgs.every((i) => i.loading === 'lazy')), `loading ${JSON.stringify(s.cards[0].imgs)}`);
      expect('mk-pc-tracking', where, s.cards.every((c) => c.tracking === c.text), `labels ${s.cards.map((c) => c.tracking).join(', ')}`);
      const ctaName = await page.locator('.acom-rc-hero .acom-rc-cta a').ariaSnapshot();
      expect('a11y-pc-hero', where, s.hero.h === 'H2' && ctaName.includes(`link "${s.hero.cta}"`), `hero heading ${s.hero.h}; button ${ctaName}`);
      const inOrder = s.cards.every((c, i) => i === 0 || c.at[0] > s.cards[i - 1].at[0] + 1 || (Math.abs(c.at[0] - s.cards[i - 1].at[0]) <= 1 && c.at[1] > s.cards[i - 1].at[1]));
      const reached = await tabTo(page, '.acom-product-card-link');
      const ring = await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2 && parseFloat(c.outlineOffset) < 0; });
      expect('a11y-pc-focus', where, inOrder && reached && ring, `order ${inOrder}, reached by Tab ${reached}, ring inside the card ${ring}`);
      const severe = await axe(page, `${GRID}, .acom-rc-hero`);
      expect('a11y-pc-axe', where, severe.length === 0, severe.join('; '));
      await ctx.close();
      // Reduced motion: nothing in the grid or the hero moves while it scrolls in, and hover only shows the picture.
      const r = await open('products.html', viewport, { reduced: true });
      await r.page.waitForSelector('.acom-product-card');
      await r.page.evaluate((g) => { const n = document.querySelector(g); scrollTo(0, n.getBoundingClientRect().top + scrollY - innerHeight * 0.8); }, GRID);
      await settle(r.page, 600);
      const moving = await r.page.evaluate((g) => [...document.querySelectorAll(`${g}, ${g} *, .acom-rc-hero, .acom-rc-hero *`)].filter((e) => e.getAnimations().length || getComputedStyle(e).transform !== 'none').map((e) => e.className), GRID);
      const fade = await r.page.evaluate(() => getComputedStyle(document.querySelector('.acom-product-card-background')).transitionDuration);
      expect('a11y-pc-reduced-motion', where, moving.length === 0 && /^0s/.test(fade), `moving under reduce: ${moving.slice(0, 3).join(', ')}; fade ${fade}`);
      await r.ctx.close();
    }
  },

  // ─── Router marquee: its must-keeps (the floor is check-blocks-browser.mjs) ───────────────
  'router-marquee': async () => {
    for (const [where, viewport] of Object.entries(WIDTHS)) {
      const { page, ctx } = await open('ours.html', viewport);
      await page.waitForSelector('.acom-rm-viewport');
      await settle(page, 1500);
      const s = await page.evaluate(() => {
        const slides = [...document.querySelectorAll('.acom-rm-slide, [role=tabpanel]')];
        return { loadedLater: slides.slice(2).map((x) => [...x.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth > 0 && i.currentSrc).length), n: slides.length };
      });
      expect('mk-rm-held', where, s.n > 2 && s.loadedLater.every((n) => n === 0), `slides 3 on loaded images up front: ${JSON.stringify(s.loadedLater)}`);
      const hidden = await hiddenLoaded(page, '.acom-router-marquee');
      expect('mk-rm-other-size', where, hidden.length === 0, `loaded but not drawn: ${hidden.join(', ')}`);
      await ctx.close();
    }
  },
};

let unchecked = 0;
for (const [slug, run] of Object.entries(BLOCKS)) {
  if (only && slug !== only) continue;
  checkedNow = new Set();
  const before = problems.length;
  await run();
  const listed = mine(slug);
  const missing = listed.filter((id) => !checkedNow.has(id));
  for (const id of missing) { problems.push(`${id}: in ${slug}'s contract, but no assertion here reaches it`); unchecked++; }
  const failed = problems.length - before;
  console.log(`${failed ? 'FAIL' : 'ok  '} ${slug.padEnd(16)} ${listed.length - new Set(problems.slice(before).map((p) => p.split(' ')[0].replace(':', ''))).size} of ${listed.length} hold`);
}
await browser.close();
server.close();
for (const p of problems) console.log(`  - ${p}`);
console.log(problems.length ? `\n${problems.length} problem(s), ${unchecked} unchecked.` : '\nEvery floor and must-keep item named for this check holds.');
process.exitCode = problems.length ? 1 : 0;

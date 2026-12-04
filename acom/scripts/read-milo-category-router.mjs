#!/usr/bin/env node
// Measure the category router on live adobe.com, as Milo builds it today, at the design's four
// widths: the page panel it sits in, the heading, the row, each card's parts, type and colors.
// Resting (motion finished, pointer away) and with card 2 hovered (the card the design draws
// active). Writes src/blocks/category-router/fixtures/milo-layout.json and screenshots to
// test-assets/screenshots/category-router/milo-<width>[-hover].png (one CSS pixel per Figma pixel).
// Headed Chrome: adobe.com refuses headless browsers. Measurement beacons are blocked.
//   node scripts/read-milo-category-router.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEACONS, PROMO, URL_HOME } from '../scorecard/live-swap.mjs';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(PKG, 'src/blocks/category-router/fixtures/milo-layout.json');
const SHOTS = join(PKG, 'test-assets/screenshots/category-router');
mkdirSync(SHOTS, { recursive: true });
const WIDTHS = [1920, 1440, 1024, 375];

const measure = () => {
  const block = document.querySelector('.elastic-carousel');
  const section = block.closest('.section');
  // The heading is authored in the section above the cards (its own section metadata gives the
  // rounded top corners and spacing), so it is found on its own and y is measured from its section.
  const heading = document.getElementById('everything-you-need-to-make-anything');
  const headSection = heading?.closest('.section');
  const intro = heading?.closest('.rich-content');
  const body = intro?.querySelector('p');
  const top = (headSection ?? section).getBoundingClientRect().top + scrollY;
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: +r.x.toFixed(1), y: +(r.y + scrollY - top).toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }; };
  const css = (el, props) => { if (!el) return null; const s = getComputedStyle(el); return Object.fromEntries(props.map((p) => [p, s.getPropertyValue(p)])); };
  const type = ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'color', 'text-align'];
  const items = [...block.querySelectorAll('.elastic-carousel-item, li, [class*="item"]')].filter((el) => el.parentElement === block.querySelector('ul, .elastic-carousel-items, [class*="items"]') || el.matches('.elastic-carousel-item'));
  const cards = (items.length ? items : [...block.children]).slice(0, 6).map((it) => {
    const card = it.querySelector('a') ?? it;
    const header = it.querySelector('[class*="header"]');
    const icon = header?.querySelector('img, svg');
    const label = header ? [...header.querySelectorAll('*')].find((e) => e.children.length === 0 && e.textContent.trim()) : null;
    const media = it.querySelector('video, picture img, img:not([class*="header"] img)');
    const title = it.querySelector('h3, h2, h4');
    const desc = title?.nextElementSibling ?? null;
    return {
      card: { ...box(card), ...css(card, ['background-color', 'border-radius', 'padding', 'opacity', 'transform', 'margin-inline']) },
      item: { ...box(it), ...css(it, ['margin-inline', 'transform', 'opacity']) },
      header: { ...box(header), ...css(header, ['padding', 'gap']) },
      icon: box(icon),
      label: { ...box(label), text: label?.textContent.trim(), ...css(label, type) },
      media: { ...box(media), ...css(media, ['border-radius', 'object-fit']) },
      title: { ...box(title), text: title?.textContent.trim(), ...css(title, type) },
      description: { ...box(desc), text: desc?.textContent.trim().slice(0, 120), ...css(desc, [...type, 'opacity', '-webkit-line-clamp']) },
    };
  });
  return {
    headSection: { ...box(headSection), classes: headSection?.className, ...css(headSection, ['background-color', 'border-top-left-radius', 'padding-top', 'padding-bottom', 'margin-top', 'transform']) },
    section: { ...box(section), classes: section.className, ...css(section, ['background-color', 'border-radius', 'padding-top', 'padding-bottom', 'margin-top', 'transform']) },
    intro: { ...box(intro), classes: intro?.className },
    heading: { ...box(heading), text: heading?.textContent.trim(), ...css(heading, type) },
    body: { ...box(body), text: body?.textContent.trim().slice(0, 80), ...css(body, type) },
    block: { ...box(block), classes: block.className },
    cards,
  };
};

const browser = await chromium.launch({ headless: false, channel: 'chrome' });
const result = { read: new Date().toISOString().slice(0, 10), url: URL_HOME, note: 'Live Milo, resting after the scroll motion and with card 2 hovered. y is from the top of the section.', widths: {} };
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
  await p.goto(URL_HOME, { waitUntil: 'load', timeout: 120000 });
  // Scroll down through the page so every section decorates, then to the router.
  await p.evaluate(async () => { for (let y = 0; y < 5000; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });
  await p.locator('.elastic-carousel').first().waitFor({ timeout: 30000 });
  await p.mouse.move(2, 2);
  // Rest: the section's top a fifth of the way down the screen, past where Milo's motion ends.
  await p.evaluate(() => { const s = document.getElementById('everything-you-need-to-make-anything').closest('.section'); scrollTo(0, s.getBoundingClientRect().top + scrollY - 40); });
  await p.waitForTimeout(2500);
  const rest = await p.evaluate(measure);
  const clip = () => p.evaluate(() => { const a = document.getElementById('everything-you-need-to-make-anything').closest('.section').getBoundingClientRect(); const b = document.querySelector('.elastic-carousel').closest('.section').getBoundingClientRect(); return { x: 0, y: a.top + scrollY, width: innerWidth, height: b.bottom - a.top }; });
  await p.screenshot({ path: join(SHOTS, `milo-${width}.png`), fullPage: true, clip: await clip() });
  let hover = null;
  if (!phone) {
    const second = p.locator('.elastic-carousel a').nth(1);
    await second.hover();
    await p.waitForTimeout(1200);
    hover = await p.evaluate(measure);
    await p.screenshot({ path: join(SHOTS, `milo-${width}-hover.png`), fullPage: true, clip: await clip() });
  }
  result.widths[width] = { rest, hover };
  console.log(`${width}: heading section ${rest.headSection.h} + cards section ${rest.section.h}, ${rest.cards.length} cards, heading ${rest.heading.w}x${rest.heading.h} ${rest.heading['font-size']}, radius ${rest.headSection['border-top-left-radius']}`);
  await ctx.close();
}
await browser.close();
writeFileSync(OUT, `${JSON.stringify(result, null, 2)}\n`);
console.log(`Wrote ${OUT.replace(PKG, '')}`);

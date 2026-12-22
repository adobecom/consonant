#!/usr/bin/env node
// Runs the built router marquee in a real browser, on Milo's authored markup
// (blocks/router-marquee/fixtures/default.html), and checks the contract's accessibility
// floor one item at a time, at desktop and phone widths. Run the three builds first.
//   node scripts/check-blocks-browser.mjs            check and exit
//   node scripts/check-blocks-browser.mjs --serve    keep serving the fixture to look at
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  const file = join(PKG, normalize(decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(PKG) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
const port = Number(process.env.PORT ?? 6011);
await new Promise((r) => server.listen(port, r));
const url = `http://localhost:${port}/src/blocks/router-marquee/fixtures/default.html`;
if (process.argv.includes('--serve')) { console.log(`Router marquee: ${url}`); await new Promise(() => {}); }

const { chromium } = await import('playwright');
const floor = JSON.parse(readFileSync(join(PKG, 'contracts/acom/router-marquee/router-marquee.defs.json'), 'utf8')).a11y.floor.map((f) => f.id);
const browser = await chromium.launch();
const problems = [], checked = new Set();
const expect = (id, where, ok, what) => { checked.add(id); if (!ok) problems.push(`${where} ${id}: ${what}`); };

for (const [where, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url);
  await page.waitForSelector('.acom-rm-viewport.is-running');
  const state = () => page.evaluate(() => {
    const q = (s) => [...document.querySelectorAll(s)];
    const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && getComputedStyle(el).visibility !== 'hidden'; };
    return {
      viewports: q('.acom-rm-viewport').length,
      tablist: q('[role=tablist]').length,
      tabs: q('[role=tab]').map((t) => ({ name: t.getAttribute('aria-label'), selected: t.getAttribute('aria-selected'), controls: !!document.getElementById(t.getAttribute('aria-controls')) })),
      panels: q('[role=tabpanel]').map((p) => ({ role: p.getAttribute('aria-roledescription'), inert: p.inert, hidden: p.getAttribute('aria-hidden'), shown: visible(p), named: !!document.getElementById(p.getAttribute('aria-labelledby')) })),
      pause: document.querySelector('.acom-rm-pause-play').getAttribute('aria-label'),
      pauseIsButton: document.querySelector('.acom-rm-pause-play').tagName === 'BUTTON',
      hintHidden: document.querySelector('.acom-rm-sr-hint').hidden,
      hintText: document.querySelector('.acom-rm-sr-hint').textContent,
      running: document.querySelector('.acom-rm-viewport').classList.contains('is-running'),
      timers: q('.acom-rm-card-progress').every((t) => t.getAttribute('aria-hidden') === 'true'),
      icons: q('.acom-rm-card-icon').every((i) => i.alt === ''),
      iconsLoaded: q('.acom-rm-card-icon').map((i) => i.complete && i.naturalWidth > 0),
      ctas: q('.acom-rm-slide.is-active .s2a-button').map((b) => ({ cls: b.className, fill: b.dataset.fillStyle ?? null, treatment: b.dataset.treatment ?? null, shown: visible(b) })),
      eager: q('.acom-rm-slide img').map((i) => !!i.getAttribute('src')),
    };
  });
  const s = await state();
  expect('a11y-tabs', where, s.viewports === 1 && s.tablist === 1 && s.tabs.length === 5 && s.tabs.every((t) => t.controls) && s.panels.every((p) => p.role === 'slide' && p.named), JSON.stringify({ viewports: s.viewports, tablist: s.tablist, tabs: s.tabs.length }));
  expect('a11y-tabs', where, s.tabs.filter((t) => t.selected === 'true').length === 1, 'exactly one tab should be selected');
  expect('a11y-tab-name', where, s.tabs[0].name === 'Creative Cloud Pro, Creativity and design' && s.icons, `first tab is named "${s.tabs[0].name}"`);
  expect('a11y-inactive-inert', where, s.panels.filter((p) => !p.inert && p.hidden === 'false' && p.shown).length === 1 && s.panels.filter((p) => p.inert && p.hidden === 'true' && !p.shown).length === 4, JSON.stringify(s.panels));
  expect('a11y-pause', where, s.pauseIsButton && s.pause === 'Pause' && s.running, `pause control is "${s.pause}"`);
  expect('a11y-sr-hint', where, !s.hintHidden && /Pause/.test(s.hintText), 'the hint should be present while autoplay runs');
  expect('a11y-video', where, s.timers, 'timers must be hidden from assistive technology');
  if (!s.iconsLoaded.every(Boolean)) problems.push(`${where} card icons did not load: ${JSON.stringify(s.iconsLoaded)}`);
  if (s.ctas.length !== 2 || !s.ctas.every((c) => c.shown) || !/acom-rm-cta-primary/.test(s.ctas[0].cls) || s.ctas[0].treatment !== 'cta-solid' || s.ctas[1].fill !== 'outline' || s.ctas[1].treatment !== 'cta') problems.push(`${where} ctas: ${JSON.stringify(s.ctas)}`);
  // The first slide loads; the next is warmed when the browser is idle; the rest wait their turn.
  if (!s.eager[0] || s.eager.at(-1)) problems.push(`${where} performance: slide images loaded up front: ${JSON.stringify(s.eager)}; the last must wait`);

  // The timer is the clock: when it ends, the next slide shows.
  await page.evaluate(() => document.querySelector('.acom-rm-card[aria-selected="true"] .fill').getAnimations()[0].finish());
  await page.waitForFunction(() => document.querySelectorAll('[role=tab]')[1].getAttribute('aria-selected') === 'true');

  // Pause, and it stays paused.
  await page.click('.acom-rm-pause-play');
  const paused = await state();
  expect('a11y-pause', where, paused.pause === 'Play' && !paused.running, `after pausing the control is "${paused.pause}"`);
  expect('a11y-sr-hint', where, paused.hintHidden, 'the hint should go once paused');
  await page.click('.acom-rm-pause-play');
  expect('a11y-pause', where, (await state()).running, 'Play should start the clock again');

  // Keyboard: focus stops autoplay, focusing a card shows its slide, arrows move between cards.
  await page.focus('[role=tab]:nth-of-type(1)');
  const focused = await state();
  expect('a11y-autoplay-stops', where, !focused.running && focused.pause === 'Play' && focused.tabs[0].selected === 'true', JSON.stringify({ running: focused.running, first: focused.tabs[0].selected }));
  await page.keyboard.press('ArrowRight');
  expect('a11y-tabs', where, (await state()).tabs[1].selected === 'true', 'ArrowRight should move to the next card');
  const ring = await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return { w: c.outlineWidth, s: c.outlineStyle }; });
  expect('a11y-focus-ring', where, ring.s === 'solid' && ring.w === '2px', `focus outline is ${ring.w} ${ring.s}`);

  // Contrast of the copy against the darkest and lightest the wash can leave it is the design's call; here: text is white, cards are readable.
  const colors = await page.evaluate(() => ({ title: getComputedStyle(document.querySelector('.acom-rm-slide.is-active .acom-rm-title')).color, active: getComputedStyle(document.querySelector('.acom-rm-card[aria-selected="true"]')).color, activeBg: getComputedStyle(document.querySelector('.acom-rm-card[aria-selected="true"]')).backgroundColor }));
  expect('a11y-contrast', where, colors.title === 'rgb(255, 255, 255)' && colors.active === 'rgb(0, 0, 0)' && colors.activeBg === 'rgb(255, 255, 255)', JSON.stringify(colors));
  if (errors.length) problems.push(`${where} console: ${errors.join(' | ')}`);
  await page.close();

  // Reduced motion: nothing moves and autoplay never starts.
  const calm = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  await calm.goto(url);
  await calm.waitForSelector('.acom-rm-slide.is-active');
  await calm.waitForTimeout(300);
  const r = await calm.evaluate(() => ({ running: document.querySelector('.acom-rm-viewport').classList.contains('is-running'), label: document.querySelector('.acom-rm-pause-play').getAttribute('aria-label'), moving: document.getAnimations().length }));
  expect('a11y-reduced-motion', where, !r.running && r.label === 'Play' && r.moving === 0, JSON.stringify(r));
  await calm.close();
  console.log(`${where.padEnd(8)} checked`);
}
// MAS fields and a promotion slide (fixtures/mas.html, with a stand-in for Milo's merch.js).
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url.replace('default.html', 'mas.html'));
  await page.waitForSelector('.acom-rm-slide.is-active');
  const mas = () => page.evaluate(() => {
    const slides = [...document.querySelectorAll('.acom-rm-slide')];
    const cards = [...document.querySelectorAll('.acom-rm-card')];
    const shown = (n) => getComputedStyle(n).display !== 'none';
    return {
      active: slides.findIndex((s) => s.classList.contains('is-active')),
      selected: cards.findIndex((c) => c.getAttribute('aria-selected') === 'true'),
      shown: cards.map(shown),
      buttons: slides.map((s) => [...s.querySelectorAll('.acom-rm-ctas .s2a-button')].map((b) => `${b.dataset.treatment}:${b.textContent.trim()}`)),
      pendingCta: !!slides[2].querySelector('.acom-rm-ctas mas-field'),
      card1: { label: cards[1].querySelector('.acom-rm-card-label').textContent.trim(), name: cards[1].getAttribute('aria-label') },
    };
  });
  const flag = (ok, what) => { if (!ok) problems.push(`mas ${what}`); };
  let m = await mas();
  flag(m.active === 1 && m.selected === 1 && !m.shown[0] && m.shown.slice(1).every(Boolean), `a pending promotion is skipped and its card hidden: ${JSON.stringify(m)}`);
  flag(JSON.stringify(m.buttons[1]) === '["cta-solid:Save now"]', `split field links make one button: ${JSON.stringify(m.buttons[1])}`);
  flag(m.pendingCta && m.buttons[2].length === 0, `a pending CTA field is kept and waited for: ${JSON.stringify(m.buttons[2])}`);
  // Autoplay steps over the pending promotion when it wraps.
  await page.evaluate(() => window.marquee.show(5));
  await page.evaluate(() => document.querySelector('.acom-rm-card[aria-selected="true"] .fill').getAnimations()[0].finish());
  await page.waitForTimeout(100);
  m = await mas();
  flag(m.active === 1, `after the last slide, the first visible slide shows: ${m.active}`);
  // The fields arrive.
  await page.evaluate(() => window.resolveFields());
  await page.waitForTimeout(150);
  m = await mas();
  flag(JSON.stringify(m.buttons[2]) === '["cta-solid:Buy now"]', `a late CTA field becomes the primary button: ${JSON.stringify(m.buttons[2])}`);
  flag(m.card1.label === 'Creativity and design' && m.card1.name === 'Creative Cloud Pro, Creativity and design', `a late card label names the card: ${JSON.stringify(m.card1)}`);
  // The promotion resolves: it shows, first.
  await page.evaluate(() => window.resolvePromo());
  await page.waitForTimeout(150);
  m = await mas();
  flag(m.active === 0 && m.selected === 0 && m.shown.every(Boolean), `a resolved promotion becomes the first slide: ${JSON.stringify({ active: m.active, selected: m.selected, shown: m.shown })}`);
  if (errors.length) problems.push(`mas console: ${errors.join(' | ')}`);
  await page.close();
  console.log('mas      checked');
}
await browser.close();
server.close();
const missed = floor.filter((id) => !checked.has(id));
for (const id of missed) problems.push(`floor item ${id} has no check`);
if (problems.length) { problems.forEach((p) => console.log(`  PROBLEM ${p}`)); process.exit(1); }
console.log(`Router marquee: all ${floor.length} floor items hold at both widths.`);

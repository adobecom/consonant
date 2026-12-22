// Social Proof as Milo builds it on adobe.com (carousel-c2 + a dark rich-content per slide), measured
// at each width in a headed Chrome (adobe.com refuses headless). The carousel is scroll-driven (the
// slide shrinks from full width to its card, neighbors and arrows slide in), so rest is read with
// reduced motion. Records, per width: the section,
// the active slide and its neighbors (box, radius), the quote, name, title and button (box, type,
// color), the arrows and the slide dots; then one click on "next" (a swipe on phones, which have no arrows) sampled every 50 ms (what moves,
// how far, how long), and the same with reduced motion. Measurement beacons are blocked.
// Writes contracts/acom/social-proof/social-proof.milo.evidence.json. Evidence is read, never typed.
//   node scripts/read-milo-social-proof.mjs
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { WIDTHS, LIVE } from './blocks.mjs';

const OUT = new URL('../contracts/acom/social-proof/social-proof.milo.evidence.json', import.meta.url);
const BEACONS = /(adobedc\.net|demdex|omtrdc|sstats|beacon|analytics|launch-)/;

const MEASURE = () => {
  const el = document.querySelector('.carousel-c2');
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); const top = el.getBoundingClientRect().top; return { x: Math.round(r.x * 10) / 10, y: Math.round((r.y - top) * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 }; };
  const css = (e, keys) => { if (!e) return null; const s = getComputedStyle(e); return Object.fromEntries(keys.map((k) => [k, s.getPropertyValue(k)])); };
  const TYPE = ['font-family', 'font-weight', 'font-size', 'line-height', 'letter-spacing', 'color'];
  const slides = [...el.querySelectorAll('.carousel-wrapper > .section')];
  const active = slides.find((s) => s.classList.contains('active') && !s.hasAttribute('data-cloned')) ?? slides.find((s) => s.classList.contains('active'));
  const ai = slides.indexOf(active);
  const rc = active?.querySelector('.rich-content');
  const q = rc?.querySelector('blockquote :is(h1, h2, h3, h4, h5, h6, p)') ?? rc?.querySelector('blockquote');
  const ps = [...(rc?.querySelectorAll('p') ?? [])];
  const name = ps.find((p) => p.querySelector('strong'));
  const title = ps.find((p) => !p.querySelector('strong, a, em') && p.textContent.trim());
  const cta = rc?.querySelector('a');
  const btns = [...el.querySelectorAll('button')].filter((b) => b.offsetParent);
  const dots = [...el.querySelectorAll('.slide-indicator')];
  const sec = el.closest('.section');
  return {
    section: { ...box(sec), ...css(sec, ['padding-top', 'padding-bottom', 'background-color']) },
    block: box(el),
    slides: { count: slides.length, authored: slides.filter((s) => !s.hasAttribute('data-cloned')).length, active: ai },
    active: { ...box(active), ...css(active, ['border-radius', 'padding-top', 'padding-left', 'clip-path', 'overflow']) },
    prev: box(slides[ai - 1]), next: box(slides[ai + 1]),
    gap: slides[ai + 1] ? Math.round((slides[ai + 1].getBoundingClientRect().x - active.getBoundingClientRect().right) * 10) / 10 : null,
    background: { ...box(active?.querySelector('.section-background')), img: active?.querySelector('.section-background img')?.currentSrc?.split('/').pop()?.split('?')[0] },
    content: box(rc?.querySelector('.foreground') ?? rc),
    quote: { ...box(q), tag: q?.tagName, text: q?.textContent.trim().slice(0, 60), ...css(q, TYPE) },
    name: { ...box(name), ...css(name?.querySelector('strong') ?? name, TYPE) },
    title: { ...box(title), ...css(title, TYPE) },
    cta: { ...box(cta), text: cta?.textContent.trim(), ...css(cta, [...TYPE, 'background-color', 'border-radius', 'padding-left', 'padding-top', 'border', 'backdrop-filter']) },
    buttons: btns.map((b) => ({ label: b.getAttribute('aria-label') ?? b.textContent.trim(), cls: b.className, ...box(b), ...css(b, ['background-color', 'border-radius', 'backdrop-filter', 'color']) })),
    dots: dots.map((d) => ({ ...box(d), active: d.classList.contains('active') || d.getAttribute('aria-current') === 'true', ...css(d, ['background-color', 'opacity']) })),
    aria: { live: el.querySelector('[aria-live]')?.getAttribute('aria-live'), roledesc: el.getAttribute('aria-roledescription'), label: el.getAttribute('aria-label') },
  };
};

const TRACK = () => {
  const el = document.querySelector('.carousel-c2');
  const slides = [...el.querySelectorAll('.carousel-wrapper > .section')];
  const a = slides.findIndex((s) => s.classList.contains('active'));
  const wr = el.querySelector('.carousel-wrapper');
  const r = (e) => { const b = e?.getBoundingClientRect(); return b ? Math.round(b.x) : null; };
  return { active: a, x: r(slides[a]), w: Math.round(slides[a]?.getBoundingClientRect().width ?? 0), wrapperTransform: getComputedStyle(wr).transform, nextX: r(slides[a + 1]), opacity: getComputedStyle(slides[a]).opacity };
};

const SCROLL = () => {
  const el = document.querySelector('.carousel-c2');
  const slides = [...el.querySelectorAll('.carousel-wrapper > .section')];
  const a = slides.find((x) => x.classList.contains('active'));
  const ai = slides.indexOf(a);
  const r = (e) => { const b = e?.getBoundingClientRect(); return b ? { x: Math.round(b.x), w: Math.round(b.width) } : null; };
  const c = a?.querySelector('.content');
  return { top: Math.round(el.getBoundingClientRect().top), active: r(a), prev: r(slides[ai - 1]), next: r(slides[ai + 1]), btnPrev: r(el.querySelector('button.prev')), btnNext: r(el.querySelector('button.next')), content: c ? getComputedStyle(c).transform : null };
};

const out = { $comment: 'Milo carousel-c2 on the live homepage, measured by scripts/read-milo-social-proof.mjs. Rest is the reduced-motion layout (no scroll animation); scroll and click are recorded with motion on. Read, never typed.', url: LIVE, read: new Date().toISOString(), widths: {} };
const browser = await chromium.launch({ headless: false });
async function open(width, reduced) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  await p.route(BEACONS, (r) => r.abort());
  await p.goto(LIVE, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await p.waitForTimeout(3000);
  for (let i = 0; i < 40; i++) { await p.mouse.wheel(0, 500); await p.waitForTimeout(120); if (await p.$('.carousel-c2 .carousel-wrapper')) break; }
  await p.waitForSelector('.carousel-c2 .carousel-wrapper', { timeout: 20000 });
  await p.mouse.move(2, 2);
  return { ctx, p };
}
async function advance(p) {
  const nextBtn = await p.$('.carousel-c2 button.next');
  const visible = nextBtn && await nextBtn.isVisible();
  const samples = [];
  const t0 = Date.now();
  if (visible) { await nextBtn.click(); await p.mouse.move(2, 2); }
  else { // phones: no arrows below 768; swipe left across the active slide
    const b = await p.evaluate(() => { const r = document.querySelector('.carousel-c2 .carousel-wrapper > .section.active').getBoundingClientRect(); return { x: r.x + r.width * 0.8, y: r.y + r.height / 2, w: r.width }; });
    await p.mouse.move(b.x, b.y); await p.mouse.down(); await p.mouse.move(b.x - b.w * 0.6, b.y, { steps: 6 }); await p.mouse.up();
  }
  for (let t = 0; t < 900; t += 50) { samples.push({ t: Date.now() - t0, ...(await p.evaluate(TRACK)) }); await p.waitForTimeout(40); }
  return { how: visible ? 'click next' : 'swipe', samples };
}
// Block top at 100 px from the viewport top: past the animation range (entry 10% to contain 60%).
const settle = (p) => p.evaluate(() => { const el = document.querySelector('.carousel-c2'); window.scrollBy(0, el.getBoundingClientRect().top - 100); });

for (const width of WIDTHS) {
  // Rest: reduced motion turns every carousel animation off, so this is the layout the motion ends on.
  let { ctx, p } = await open(width, true);
  await settle(p); await p.waitForTimeout(1500);
  const rest = await p.evaluate(MEASURE);
  const reducedAdvance = await advance(p);
  const afterAdvance = await p.evaluate(MEASURE);
  await ctx.close();
  // Motion on: scroll the block in from below the fold in 40 px steps, then settle and advance once.
  ({ ctx, p } = await open(width, false));
  await p.evaluate(() => { const el = document.querySelector('.carousel-c2'); window.scrollBy(0, el.getBoundingClientRect().top - innerHeight); });
  await p.waitForTimeout(800);
  const scroll = [];
  for (let i = 0; i < 40; i++) { scroll.push(await p.evaluate(SCROLL)); await p.mouse.wheel(0, 40); await p.waitForTimeout(140); if (scroll.at(-1).top < -200) break; }
  await settle(p); await p.waitForTimeout(1200);
  const settled = await p.evaluate(MEASURE);
  const motionAdvance = await advance(p);
  await ctx.close();
  out.widths[width] = { rest, reducedAdvance, afterAdvance, scroll, settled, motionAdvance };
  const R = rest;
  console.log(`${width}: rest slide ${R.active.w}x${R.active.h} at x ${R.active.x} r ${R.active['border-radius']}, prev ${R.prev?.x}/${R.prev?.w} next ${R.next?.x}, gap ${R.gap}; quote ${R.quote['font-size']}/${R.quote['line-height']} ${R.quote.tag}; name ${R.name['font-size']}; cta ${R.cta.w}x${R.cta.h}; ${R.buttons.length} buttons ${R.buttons.map((b) => b.x + '/' + b.w).join(' ')}; ${R.dots.length} dots | settled slide ${settled.active.w} | scroll ${scroll.length} steps (slide w ${scroll[0]?.active?.w} → ${scroll.at(-1)?.active?.w}) | ${motionAdvance.how}`);
}
await browser.close();
writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log('Wrote', OUT.pathname);

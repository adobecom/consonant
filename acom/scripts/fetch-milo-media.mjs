#!/usr/bin/env node
// Fetch the live homepage hero from adobe.com: each slide's copy, buttons and card, and its
// background media (videos, posters, stills, card icons),
// so the fixture and the Storybook stories can show the real thing.
//
// The files land in src/blocks/router-marquee/fixtures/media/, which is gitignored: they are
// Adobe's marketing assets, large, and change with every campaign. manifest.json beside them
// says which slide each file belongs to and when it was fetched.
//
// adobe.com refuses plain downloads and headless browsers, so this opens real Chrome (a window
// appears for a few seconds) and downloads from inside the page.
//   node scripts/fetch-milo-media.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../src/blocks/router-marquee/fixtures/media/', import.meta.url));
const PAGE = 'https://www.adobe.com/';
const VIEWPORTS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };

/** Runs in the page: every slide of the hero that is on screen at this width, with its media. */
function readSlides() {
  const blocks = [...document.querySelectorAll('.router-marquee')];
  const shown = blocks.find((b) => b.getBoundingClientRect().height > 0 && getComputedStyle(b).display !== 'none') ?? blocks.at(-1);
  if (!shown) return null;
  const abs = (u) => (u ? new URL(u, location.href).href : null);
  // The block holds one set of slides per width (phone, tablet, desktop); keep the set on screen.
  const onScreen = (e) => { for (let n = e; n && n !== shown.parentElement; n = n.parentElement) if (getComputedStyle(n).display === 'none') return false; return true; };
  // Copy as a visitor reads it: screen-reader-only and hidden text left out, non-breaking spaces kept.
  const seen = (e) => { const c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || e.hidden) return false; const r = e.getBoundingClientRect(); return !(c.position === 'absolute' && r.width <= 1 && r.height <= 1) && c.clip === 'auto' || (c.clip === 'auto' ? false : !/rect\(0|rect\(1px/.test(c.clip)); };
  const escT = (t) => t.replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[ch]);
  const html = (n, struck = false) => {
    if (n.nodeType === 3) return escT(n.textContent.replace(/[ \t\r\n]+/g, ' ')).replace(/ /g, '&nbsp;');
    if (n.nodeType !== 1 || !seen(n)) return '';
    if (n.nodeName === 'BR') return '<br>';
    const strike = getComputedStyle(n).textDecorationLine.includes('line-through');
    let inner = [...n.childNodes].map((c) => html(c, struck || strike)).join('');
    if (strike && !struck && inner.trim()) inner = `<s>${inner}</s>`;
    if (n.nodeName === 'A') return `<a href="${abs(n.getAttribute('href'))}">${inner}</a>`;
    if (n.nodeName === 'P') return inner.trim() ? `<p>${inner.trim()}</p>` : '';
    return inner;
  };
  const text = (e) => (e ? html(e).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/ +/g, ' ').trim() : '');
  const cards = [...shown.querySelectorAll('.rm-card')].filter(onScreen);
  return [...shown.querySelectorAll('.rm-slide')].filter(onScreen).map((s, i) => {
    const v = s.querySelector('video');
    const img = s.querySelector('.rm-background img, picture img');
    const title = s.querySelector('.rm-title, h1, h2');
    const card = cards[i];
    return {
      eyebrow: text(s.querySelector('.rm-eyebrow')),
      title: text(title),
      body: text(s.querySelector('.rm-body') ?? [...s.querySelectorAll('p')].find((p) => title && (title.compareDocumentPosition(p) & 4) && !p.querySelector('a') && text(p))),
      bodyHtml: (() => { const b = s.querySelector('.rm-body'); return b ? [...b.childNodes].map((c) => html(c)).join('').trim() : ''; })(),
      ctas: [...s.querySelectorAll('a.con-button, .rm-ctas a, .rm-cta a')].map((a) => ({ label: text(a), href: a.href, primary: /fill|rm-cta-primary/.test(a.className) && !/outline(?!.*fill)/.test(a.className.replace('fill outline', 'fill')) })),
      ctaClasses: [...s.querySelectorAll('a.con-button')].map((a) => a.className),
      card: card ? { label: text(card.querySelector('.rm-card-label') ?? card), href: card.getAttribute('href'), icon: abs(card.querySelector('img')?.getAttribute('src')) } : null,
      video: v ? abs(v.dataset.lazySrc || v.dataset.videoSource || v.currentSrc || v.getAttribute('src')) : null,
      poster: v ? abs(v.dataset.rmPoster || v.getAttribute('poster')) : null,
      image: !v && img ? abs(img.currentSrc || img.dataset.src || img.getAttribute('src')) : null,
    };
  });
}

const browser = await chromium.launch({ channel: 'chrome', headless: false });
mkdirSync(OUT, { recursive: true });
const manifest = { source: PAGE, fetched: new Date().toISOString().slice(0, 10), note: 'Adobe marketing assets from the live homepage. Not committed. Refetch with npm run fetch:media.', viewports: {}, files: {} };
for (const [name, viewport] of Object.entries(VIEWPORTS)) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('.router-marquee .rm-slide', { state: 'attached', timeout: 30000 });
  await page.waitForTimeout(5000);
  const slides = await page.evaluate(readSlides);
  if (!slides) { console.error(`${name}: no router marquee on the page`); continue; }
  for (const slide of slides) for (const kind of ['video', 'poster', 'image', 'icon']) {
    const holder = kind === 'icon' ? slide.card ?? {} : slide;
    const url = holder[kind]; if (!url) continue;
    const file = basename(new URL(url).pathname);
    if (!manifest.files[file]) {
      // Fetched inside the page so the request carries the browser's own identity.
      const got = await page.evaluate(async (u) => {
        const r = await fetch(u); if (!r.ok) return { status: r.status };
        const bytes = new Uint8Array(await r.arrayBuffer()); let s = ''; const step = 0x8000;
        for (let i = 0; i < bytes.length; i += step) s += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
        return { status: r.status, type: r.headers.get('content-type'), b64: btoa(s) };
      }, url);
      if (!got.b64) { console.error(`  ${got.status} ${url}`); holder[kind] = null; continue; }
      const body = Buffer.from(got.b64, 'base64');
      writeFileSync(join(OUT, file), body);
      manifest.files[file] = { url: url.split('?')[0], type: got.type, bytes: body.length };
      console.log(`  ${file.padEnd(58)} ${(body.length / 1e6).toFixed(2)} MB  ${got.type}`);
    }
    holder[kind] = file;
  }
  manifest.viewports[name] = slides;
  console.log(`${name}: ${slides.length} slides`);
  await ctx.close();
}
await browser.close();
writeFileSync(join(OUT, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
// The same slides and each asset's adobe.com address, committed: Storybook's "Live adobe.com" stories
// load the assets from adobe.com itself, so the preview shows the real hero without committing the files.
writeFileSync(join(OUT, '..', 'live-homepage.json'), `${JSON.stringify({ ...manifest, note: 'The live homepage hero: copy, buttons, cards and each asset\'s adobe.com address. Committed; the assets themselves are not. Refresh with npm run fetch:media.' }, null, 2)}\n`);
const total = Object.values(manifest.files).reduce((n, f) => n + f.bytes, 0);
console.log(`\n${Object.keys(manifest.files).length} files, ${(total / 1e6).toFixed(1)} MB, in src/blocks/router-marquee/fixtures/media/`);

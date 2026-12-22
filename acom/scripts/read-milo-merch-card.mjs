#!/usr/bin/env node
// Evidence for the merch card (M@S "pro" variant) as it ships on the live CC Pro plans page.
// The card is not Milo's: it is <merch-card> from the M@S library (adobecom/mas, built with Lit),
// loaded from /mas/libs/, its content fetched as JSON from /mas/io/fragment. This reads, per width:
//   - every visible card's box, and each part's box and type (light-DOM slots and the shadow parts)
//   - the card's own look: background, border, radius, padding, shadow
//   - what the page loads for cards: each /mas/libs file, raw and gzip -9, and the fragment calls
//   - the cards collection's fragment JSON (the authored content of every card), kept as a fixture
// Headed Chrome off screen (adobe.com refuses headless); measurement calls blocked as in live-swap.
//   node scripts/read-milo-merch-card.mjs [--widths=1920,1440,1024,375]
// Writes contracts/acom/merch-card/merch-card.milo.evidence.json and fixtures/plans-collection.fragment.json;
// pictures to test-assets/merch-card/ (gitignored).
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { BEACONS } from '../scorecard/live-swap.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const URL_ = 'https://www.adobe.com/creativecloud/pro/plans.html';
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const WIDTHS = arg('widths', '1920,1440,1024,375').split(',').map(Number);
const DIR = join(PKG, 'contracts/acom/merch-card');
const PICS = join(PKG, 'test-assets/merch-card');
mkdirSync(join(DIR, 'fixtures'), { recursive: true }); mkdirSync(PICS, { recursive: true });

const READ = () => {
  const r = (e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 10) / 10); };
  const type = (e) => { const s = getComputedStyle(e); return { family: s.fontFamily.split(',')[0].replace(/"/g, ''), size: s.fontSize, weight: s.fontWeight, lineHeight: s.lineHeight, color: s.color, letterSpacing: s.letterSpacing }; };
  const look = (e) => { const s = getComputedStyle(e); return { background: s.backgroundColor, border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`, radius: s.borderTopLeftRadius, padding: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].join(' '), gap: s.rowGap, shadow: s.boxShadow }; };
  const cards = [...document.querySelectorAll('merch-card')].filter((c) => c.getBoundingClientRect().width > 0);
  return cards.map((c) => {
    const parts = {};
    for (const el of c.children) {
      const slot = el.getAttribute('slot'); if (!slot) continue;
      parts[slot] = { box: r(el), type: type(el), text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120) };
    }
    const shadow = {};
    for (const cls of ['top-card', 'mnemonic', 'name-description', 'pricing', 'pricing-line', 'footer', 'whats-included', 'body']) {
      const el = c.shadowRoot?.querySelector(`.${cls}`); if (el) shadow[cls] = { box: r(el), look: look(el) };
    }
    const ctas = [...c.querySelectorAll('[slot="footer"] a, [slot="footer"] button')].map((a) => ({ text: a.textContent.trim(), box: r(a), look: look(a), type: type(a), href: (a.getAttribute('href') || '').slice(0, 80) }));
    return { name: c.getAttribute('name'), variant: c.getAttribute('variant'), id: c.id, box: r(c), look: look(c), parts, shadow, ctas, customProps: c.getAttribute('style') };
  });
};

const browser = await chromium.launch({ headless: false, channel: 'chrome', args: ['--window-position=-2400,-2400'] });
const out = { url: URL_, read: new Date().toISOString(), widths: {}, files: {}, fragments: [] };
try {
  for (const w of WIDTHS) {
    const mobile = w < 600;
    const ctx = await browser.newContext({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
    await ctx.route('**/*', (q) => (BEACONS.some((re) => re.test(q.request().url())) ? q.abort() : q.continue()));
    const page = await ctx.newPage();
    const bodies = {};
    page.on('response', async (res) => {
      const u = res.url();
      if (/\/mas\/libs\/.*\.js/.test(u) || /\/mas\/io\/fragment/.test(u)) { const b = await res.body().catch(() => null); if (b) bodies[u] = b; }
    });
    await page.goto(URL_, { waitUntil: 'load', timeout: 90000 });
    await page.waitForTimeout(7000);
    const cards = await page.evaluate(READ);
    out.widths[w] = cards;
    const first = page.locator('merch-card').filter({ visible: true }).first();
    await first.scrollIntoViewIfNeeded().catch(() => {});
    await page.waitForTimeout(600);
    const box = await page.evaluate(() => { const v = [...document.querySelectorAll('merch-card')].filter((c) => c.getBoundingClientRect().width > 0); const r = v.map((c) => c.getBoundingClientRect()); return { x: Math.min(...r.map((b) => b.x)), y: Math.min(...r.map((b) => b.y)) + scrollY, w: Math.max(...r.map((b) => b.right)) - Math.min(...r.map((b) => b.x)), h: Math.max(...r.map((b) => b.bottom)) - Math.min(...r.map((b) => b.y)) }; });
    await page.screenshot({ path: join(PICS, `milo-${w}.png`), fullPage: true, clip: { x: Math.max(0, box.x - 24), y: Math.max(0, box.y - 24), width: Math.min(w, box.w + 48), height: box.h + 48 } }).catch(() => {});
    if (w === WIDTHS[0]) {
      for (const [u, b] of Object.entries(bodies)) {
        if (/\/mas\/libs\//.test(u)) out.files[u.replace(/.*\/mas\/libs\//, '')] = { raw: b.length, gzip: gzipSync(b, { level: 9 }).length };
        else out.fragments.push({ id: new URL(u).searchParams.get('id'), bytes: b.length });
      }
      const lr = Object.entries(bodies).find(([u, b]) => /\/mas\/io\/fragment/.test(u) && b.toString().includes('Lightroom'));
      if (lr) writeFileSync(join(DIR, 'fixtures/plans-collection.fragment.json'), `${JSON.stringify(JSON.parse(lr[1].toString()), null, 1)}\n`);
    }
    console.log(`${w}: ${cards.length} cards visible, first ${cards[0]?.name} ${JSON.stringify(cards[0]?.box)}`);
    await ctx.close();
  }
} finally { await browser.close(); }
writeFileSync(join(DIR, 'merch-card.milo.evidence.json'), `${JSON.stringify(out, null, 1)}\n`);
const tot = Object.values(out.files).reduce((n, f) => n + f.gzip, 0);
console.log('files:', Object.entries(out.files).map(([k, v]) => `${k} ${(v.gzip / 1024).toFixed(1)} KB gz`).join(' · '), `· total ${(tot / 1024).toFixed(1)} KB gz`);
console.log('fragment calls:', out.fragments.length);

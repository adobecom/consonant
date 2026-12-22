#!/usr/bin/env node
// What the redesign (C2) pages are made of (backlog C2-37): every block each page uses, how it is
// authored (the block's name and its variant classes), and which of them we already build.
//
// For each page: opens it in a headed Chrome (adobe.com refuses scripted downloads), reads whether it
// carries the redesign mark (meta foundation=c2), scrolls it through, and lists every block Milo
// loaded (data-block-status), with its classes: the block's name, then how it is authored (variants).
// As a visitor sees it: fragments, autoblocks made from links, and the page's default personalization
// included. The plain.html is not enough: it misses autoblocks, and some pages have none.
//
//   node scripts/inventory-pages.mjs        writes generated/reports/pages.inventory.json
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const SITE = 'https://www.adobe.com';

// The redesign pages, after Chip's count (2026-12-08: about 12 live). Where the address is a
// guess, several are tried and the first that carries the redesign mark is kept.
export const PAGES = [
  { name: 'Homepage', kind: 'home', try: ['/'] },
  { name: 'Acrobat PDP', kind: 'pdp', try: ['/acrobat.html'] },
  { name: 'Photoshop PDP', kind: 'pdp', try: ['/products/photoshop.html'] },
  { name: 'Premiere PDP', kind: 'pdp', try: ['/products/premiere.html'] },
  { name: 'Firefly PDP', kind: 'pdp', try: ['/products/firefly.html'] },
  { name: 'CC Pro offer', kind: 'offer', try: ['/creativecloud/pro.html'] },
  { name: 'Acrobat Studio offer', kind: 'offer', try: ['/acrobat/acrobat-studio.html', '/acrobat/studio.html', '/products/acrobat-studio.html'] },
  { name: 'CC Pro hub', kind: 'hub', try: ['/creativecloud.html', '/creativecloud/pro/hub.html'] },
  { name: 'Business Pro hub', kind: 'hub', try: ['/business.html', '/acrobat/business.html', '/creativecloud/business.html'] },
  { name: 'CC Pro plans', kind: 'plans', try: ['/creativecloud/pro/plans.html'] },
  { name: 'Business Pro plans', kind: 'plans', try: ['/acrobat/plans.html'] },
  { name: 'Creator plans', kind: 'plans', try: ['/creativecloud/creator/plans.html', '/creativecloud/plans/creator.html', '/creativecloud/plans.html'] },
  { name: 'Pricing (all plans, in test)', kind: 'plans', try: ['/pricing.html'] },
];

const browser = await chromium.launch({ headless: false, channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

// Classes Milo or a block adds at run time, not authored: left out of the variants.
const RUNTIME = /^(con-block|has-bg|has-video|block-status|section|hide-block|loaded|in-view|is-|dark-$)/;

async function read() {
  // Through the page in steps, so everything that waits for the screen loads.
  for (let y = 0; y < 40; y++) {
    const done = await page.evaluate(() => { window.scrollBy(0, innerHeight); return innerHeight + scrollY >= document.body.scrollHeight - 2; });
    await page.waitForTimeout(250);
    if (done) break;
  }
  await page.waitForTimeout(1500);
  return page.evaluate(() => {
    const blocks = [...document.querySelectorAll('main [data-block-status], main [data-failed]')].map((el) => {
      const [name, ...variants] = [...el.classList];
      const fragment = el.closest('.fragment, [data-path]')?.getAttribute('data-path') ?? null;
      return { name, variants, fragment, failed: el.dataset.failed ? el.dataset.reason : undefined };
    });
    // Mas cards are custom elements, not blocks: counted by variant.
    const cards = [...document.querySelectorAll('main merch-card')].reduce((m, c) => { const v = c.getAttribute('variant') ?? '(none)'; m[v] = (m[v] ?? 0) + 1; return m; }, {});
    const styles = [...document.querySelectorAll('main > .section, main .fragment > .section')].map((s) => [...s.classList].filter((c) => c !== 'section').join(' ')).filter(Boolean);
    return { blocks, cards, styles };
  });
}

const out = [];
try {
  for (const p of PAGES) {
    let found = null;
    for (const path of p.try) {
      const r = await page.goto(`${SITE}${path}`, { timeout: 60000, waitUntil: 'domcontentloaded' }).catch(() => null);
      if (!r || !r.ok()) continue;
      const meta = await page.evaluate(() => ({
        foundation: document.querySelector('meta[name="foundation"]')?.content ?? null,
        title: document.title,
        path: location.pathname,
      }));
      if (!found || meta.foundation === 'c2') found = { path, ...meta };
      if (meta.foundation === 'c2') break;
    }
    if (!found) { out.push({ ...p, error: 'no address answered' }); console.log(`MISSING ${p.name}`); continue; }
    const got = await read();
    for (const b of got.blocks) b.variants = b.variants.filter((v) => !RUNTIME.test(v)).sort();
    out.push({ name: p.name, kind: p.kind, path: found.path, redesign: found.foundation === 'c2', title: found.title, ...got });
    console.log(`${found.foundation === 'c2' ? 'C2     ' : 'not C2 '} ${p.name.padEnd(30)} ${found.path.padEnd(36)} ${got.blocks.length} blocks, ${Object.values(got.cards).reduce((a, b) => a + b, 0)} merch cards`);
  }
} finally {
  await browser.close();
}
writeFileSync(join(PKG, 'generated/reports/pages.inventory.json'), `${JSON.stringify({ $comment: 'Live redesign pages and the blocks authored on them (scripts/inventory-pages.mjs). As a visitor sees it: fragments, autoblocks and default personalization included.', read: new Date().toISOString().slice(0, 10), pages: out }, null, 2)}\n`);

#!/usr/bin/env node
// Our merch cards inside a Milo page (C2-63): the CC Pro plans page's tabs as authored, each panel's
// Merch at Scale Studio link answered by our card (harness/milo/plans-cards.html), against the live
// page's cards (merch-card.milo.evidence.json, read by read-milo-merch-card.mjs). The card overlays
// (overlay-merch-card*.mjs) set the row's width by hand; here Milo's own page lays the row out, so this
// holds the row: cards per row, each card's left edge and width (within 1 px), and equal heights within
// a row (as M@S's collection draws them). Heights against live are not compared: live opens the
// features at 1920 and 1440, the design keeps them closed (d-mc-features).
// And the tabs' card motion on our cards, with and without reduced motion.
// It also checks that no M@S element is on the page and that every card is priced (commerce stand-in).
//   node scripts/overlay-plans-cards.mjs
// Writes generated/overlays/plans-cards.json. Exits 1 on any failure.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { start } from './serve-milo.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const live = JSON.parse(readFileSync(join(PKG, 'contracts/acom/merch-card/merch-card.milo.evidence.json'), 'utf8')).widths;
const server = await start(Number(process.env.PORT ?? 6032));
const browser = await chromium.launch();
const rows = [];
const row = (width, what, theirs, ours, ok) => rows.push({ width, what, live: theirs, ours, status: ok ? 'match' : 'FAIL' });

for (const width of Object.keys(live).map(Number)) {
  const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
  await page.goto(`http://localhost:${server.address().port}/plans-cards.html`);
  await page.waitForFunction(() => document.querySelectorAll('.acom-merch-card-item').length >= 20, null, { timeout: 30000 });
  await page.waitForTimeout(800);
  const ours = await page.evaluate(() => {
    const open = [...document.querySelectorAll('.acom-merch-card')].find((b) => b.getBoundingClientRect().width > 0);
    const cards = [...open.querySelectorAll('.acom-merch-card-item')].map((c) => {
      const b = c.getBoundingClientRect();
      return { box: [b.x, b.y + scrollY, b.width, b.height].map((v) => Math.round(v)), priced: !!c.querySelector('.acom-price-group .price, .acom-price-group [data-acom-filled]')?.textContent.trim() };
    });
    return { cards, mas: document.querySelectorAll('merch-card, merch-card-collection').length, studioLinks: document.querySelectorAll('a[href*="mas.adobe.com"]').length };
  });
  await page.close();
  const theirs = live[width].map((c) => c.box.map(Math.round));
  const perRow = (boxes) => boxes.filter((b) => b[1] === boxes[0][1]).length;
  row(width, 'cards in the open panel', theirs.length, ours.cards.length, theirs.length === ours.cards.length);
  row(width, 'cards per row', perRow(theirs), perRow(ours.cards.map((c) => c.box)), perRow(theirs) === perRow(ours.cards.map((c) => c.box)));
  theirs.forEach((t, i) => {
    const o = ours.cards[i]?.box;
    row(width, `card ${i + 1}: left, width`, `${t[0]}, ${t[2]}`, o ? `${o[0]}, ${o[2]}` : '-', !!o && Math.abs(o[0] - t[0]) <= 1 && Math.abs(o[2] - t[2]) <= 1);
  });
  const tops = [...new Set(ours.cards.map((c) => c.box[1]))];
  for (const top of tops) {
    const hs = ours.cards.filter((c) => c.box[1] === top).map((c) => c.box[3]);
    if (hs.length > 1) row(width, `row at ${top}: equal heights`, 'equal', hs.join(', '), Math.max(...hs) - Math.min(...hs) <= 1);
  }
  row(width, 'every card priced', 'yes', ours.cards.every((c) => c.priced) ? 'yes' : 'no', ours.cards.every((c) => c.priced));
  row(width, 'M@S elements and Studio links left on the page', 0, ours.mas + ours.studioLinks, ours.mas + ours.studioLinks === 0);
}
// Motion (C2-63): opening another tab, our cards rise in one after another as M@S's do in Milo's tabs
// (staggered-intro-merch-cards); under reduced motion nothing moves.
for (const reducedMotion of ['no-preference', 'reduce']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion });
  await page.goto(`http://localhost:${server.address().port}/plans-cards.html`);
  await page.waitForFunction(() => document.querySelectorAll('.acom-merch-card-item').length >= 20, null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.locator('.acom-tabs [role="tab"]', { hasText: 'Design' }).first().click();
  await page.waitForTimeout(50);
  const delays = await page.evaluate(() => [...document.querySelectorAll('.acom-merch-card-item')].filter((c) => c.getBoundingClientRect().width > 0)
    .map((c) => { const a = c.getAnimations().find((x) => x.animationName === 'acom-tabs-card-in'); return a ? Math.round(a.effect.getTiming().delay) : null; }));
  await page.close();
  if (reducedMotion === 'reduce') row(1440, 'reduced motion: the Design cards are still', 'none', delays.join(', '), delays.every((d) => d === null));
  else row(1440, 'Design tab opened: our cards rise in, 100 ms apart', '0, 100, 200, 300', delays.join(', '), delays.length === 4 && delays.every((d, i) => d === i * 100));
}
await browser.close(); server.close();

mkdirSync(join(PKG, 'generated/overlays'), { recursive: true });
writeFileSync(join(PKG, 'generated/overlays/plans-cards.json'), `${JSON.stringify({ read: new Date().toISOString().slice(0, 10), rows }, null, 1)}\n`);
for (const r of rows.filter((x) => x.status !== 'match')) console.log(`FAIL ${r.width} ${r.what}: live ${r.live}, ours ${r.ours}`);
const fails = rows.filter((r) => r.status === 'FAIL').length;
console.log(`plans cards: ${rows.length - fails} match, ${fails} fail`);
process.exit(fails ? 1 : 0);

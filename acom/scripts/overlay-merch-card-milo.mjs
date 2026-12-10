#!/usr/bin/env node
// The merch card against the live one (M@S's <merch-card variant="pro"> on the CC Pro plans page,
// read by scripts/read-milo-merch-card.mjs into merch-card.milo.evidence.json), at the widths read
// live (1920, 1440, 1024, 375). Ours: harness/merch-card/plain.html with the page's container set to
// the live row's width, so each card is as wide as live's. Parts are paired by M@S's own part names
// (ours keeps them as data-slot): each part's place and size from the card's top-left. The design is
// the target (scripts/overlay-merch-card.mjs), so most differences here are the redesign, named KNOWN.
//   node scripts/overlay-merch-card-milo.mjs [--card=Photoshop]
// Writes generated/overlays/merch-card-milo.json.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const live = JSON.parse(readFileSync(join(PKG, 'contracts/acom/merch-card/merch-card.milo.evidence.json'), 'utf8'));
const CARD = process.argv.find((a) => a.startsWith('--card='))?.slice(7) ?? 'Photoshop';
const SLOTS = ['icons', 'heading-xs', 'body-xs', 'heading-m', 'addon', 'footer', 'whats-included'];
// Why the redesign differs from live, per part (the design is the target: WORKLOG entries 2 and 4).
const KNOWN = {
  card: 'the redesign: a gray shell around a white top card, and features closed behind "See what\'s included" (live opens them at 1920 and 1440: d-mc-features)',
  icons: 'the redesign: the app icon and its label are one lockup (acom.product-lockup); live draws the label as a separate subtitle beside it',
  'heading-xs': 'heading-5 is 24/24 on desktop and 20/20 below 1280 in the design; live is 24/24 everywhere',
  'heading-m': 'the price group: Display 18 on S2\'s 22 line (d-mc-price-line); live is 18/21, with the plan type in the same block',
  addon: 'the redesign: a plain checkbox row, bold label (live: a gray panel with padding)',
  footer: 'S2 Button, size l, two equal halves (d-mc-buttons); live sizes each button to its text',
  'whats-included': 'closed behind the accordion, as designed (d-mc-features)',
};

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  const file = join(PKG, normalize(decodeURIComponent(req.url.split('?')[0])));
  if (!file.startsWith(PKG) || !existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, r));
const browser = await chromium.launch();
const out = { card: CARD, read: new Date().toISOString(), widths: {} };
const rel = (b, o) => [b[0] - o[0], b[1] - o[1], b[2], b[3]].map((v) => Math.round(v));

for (const [w, cards] of Object.entries(live.widths)) {
  const width = Number(w);
  const card = cards.find((c) => c.parts['heading-xs']?.text === CARD);
  if (!card) continue;
  const row = cards.filter((c) => c.box[1] === card.box[1]);
  const container = Math.round(Math.max(...row.map((c) => c.box[0] + c.box[2])) - Math.min(...row.map((c) => c.box[0])));
  const page = await browser.newPage({ viewport: { width, height: 1200 } });
  await page.goto(`http://localhost:${server.address().port}/harness/merch-card/plain.html`);
  await page.addStyleTag({ content: `main { max-inline-size: ${container}px !important; } body { padding-inline: 0 !important; }` });
  await page.waitForFunction(() => document.querySelectorAll('.acom-merch-card-item .acom-price-group .price').length === 4);
  await page.evaluate(() => document.fonts.ready);
  const ours = await page.evaluate(({ name, slots }) => {
    const c = [...document.querySelectorAll('.acom-merch-card-item')].find((x) => x.querySelector('h3')?.textContent === name);
    const box = (e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; };
    return { card: box(c), parts: Object.fromEntries(slots.map((s) => [s, c.querySelector(`[data-slot="${s}"]`)]).filter(([, e]) => e).map(([s, e]) => [s, box(e)])) };
  }, { name: CARD, slots: SLOTS });
  const rows = [{ part: 'card', live: [0, 0, card.box[2], card.box[3]].map(Math.round), ours: [0, 0, ours.card[2], ours.card[3]].map(Math.round) }];
  for (const s of SLOTS) {
    const l = card.parts[s]?.box;
    const o = ours.parts[s];
    if (!l || !o || !l[2]) { rows.push({ part: s, live: l ? 'hidden' : 'none', ours: o ? rel(o, ours.card) : 'none' }); continue; }
    rows.push({ part: s, live: rel(l, card.box), ours: rel(o, ours.card) });
  }
  for (const r of rows) {
    const off = Array.isArray(r.live) && Array.isArray(r.ours) ? r.live.some((v, i) => Math.abs(v - r.ours[i]) > 1) : r.live !== r.ours;
    r.status = off ? 'KNOWN' : 'match';
    if (off) r.why = KNOWN[r.part] ?? 'follows the parts above it';
  }
  out.widths[width] = { container, rows };
  console.log(`\n${width} (card ${Math.round(card.box[2])} wide in a ${container} row): ${rows.filter((r) => r.status === 'match').length} of ${rows.length} parts the same`);
  for (const r of rows.filter((x) => x.status !== 'match')) console.log(`  ${r.part.padEnd(15)} live ${JSON.stringify(r.live)}  ours ${JSON.stringify(r.ours)}`);
  await page.close();
}
await browser.close();
server.close();
mkdirSync(join(PKG, 'generated/overlays'), { recursive: true });
writeFileSync(join(PKG, 'generated/overlays/merch-card-milo.json'), `${JSON.stringify(out, null, 1)}\n`);

#!/usr/bin/env node
// The Pricing filter bar against live Milo, on the live /pricing.html, both arms at rest: reads what
// `node scorecard/pricing-swap.mjs --check` wrote (one load per arm and width, the page's own content,
// beacons blocked) and compares each piece. Pills: width, height, words, selected state, and x from
// the bar's left; the search, the bar and the first card: their boxes. Within 1 px is a match; a
// difference the contract names is KNOWN, with its reason.
//   node scorecard/pricing-swap.mjs --check && node scripts/overlay-pricing-milo.mjs [--file=<check json>]
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const DIR = join(PKG, 'generated/scorecard/pricing-swap');
const named = process.argv.find((a) => a.startsWith('--file='))?.slice(7);
const file = named ?? join(DIR, readdirSync(DIR).filter((f) => f.endsWith('-check.json')).sort().pop());
const run = JSON.parse(readFileSync(file, 'utf8'));
const GAP = { ours: 4, milo: 8 }; // d-pb-pill-gap: the design's 4, Milo's 8.

let unnamed = 0;
console.log(`${file.split('/').pop()} (${run.date})`);
for (const [width, arms] of Object.entries(run.widths)) {
  const m = arms.milo[0].rest;
  const o = arms.ours[0].rest;
  const lines = [];
  const off = (name, a, b, known) => {
    const d = a.map((v, i) => Math.round((b[i] - v) * 10) / 10);
    if (!d.some((v) => Math.abs(v) > 1)) return;
    if (!known) unnamed++;
    lines.push(`  ${known ? 'KNOWN' : 'OFF'} ${name}: ${JSON.stringify(d)}${known ? `  ${known}` : ''}`);
  };
  off('bar', m.bar, o.bar);
  off('search', m.search, o.search);
  off('first card', m.firstCard, o.firstCard);
  if (m.pills.length !== o.pills.length) { unnamed++; lines.push(`  OFF pills: Milo ${m.pills.length}, ours ${o.pills.length}`); }
  // Where each pill would be with Milo's gap: ours, moved by the difference in gaps so far (and, when
  // the row is centered, by half the row's difference).
  const centered = m.pills[0].box[0] - m.bar[0] > 1;
  const shrink = (GAP.milo - GAP.ours) * (o.pills.length - 1);
  m.pills.forEach((p, i) => {
    const q = o.pills[i];
    if (!q) return;
    if (q.text !== p.text || q.on !== p.on) { unnamed++; lines.push(`  OFF pill ${i + 1}: Milo "${p.text}" ${p.on ? 'on' : 'off'}, ours "${q.text}" ${q.on ? 'on' : 'off'}`); }
    off(`pill "${p.text}" size`, p.box.slice(2), q.box.slice(2));
    const expected = (GAP.ours - GAP.milo) * i + (centered ? shrink / 2 : 0);
    const dx = (q.box[0] - o.bar[0]) - (p.box[0] - m.bar[0]);
    off(`pill "${p.text}" x`, [expected], [dx]);
    if (Math.abs(dx) > 1 && Math.abs(dx - expected) <= 1) lines.push(`  KNOWN pill "${p.text}" x ${dx > 0 ? '+' : ''}${Math.round(dx)}: d-pb-pill-gap, the design's 4 between pills, Milo's 8${centered ? ' (row centered, so half each side)' : ''}`);
  });
  console.log(`\n${width}: ${lines.length ? '' : 'every piece within 1 px'}`);
  lines.forEach((l) => console.log(l));
}
console.log(unnamed ? `\n${unnamed} difference(s) nobody has named.` : '\nEvery piece matches live Milo within 1 px or is named KNOWN.');
process.exit(unnamed ? 1 : 0);

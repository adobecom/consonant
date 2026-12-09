#!/usr/bin/env node
// Every acom contract carries the sections its tier needs, and every rule in them names the check
// that proves it. Refuses:
//   - a block without a11y.floor, must-keep, motion or performance; a molecule without a11y; an
//     atom without a11y of its own or from the contract it extends (Spectrum 2's, or S2A's);
//   - a floor or must-keep item without an id, a rule or a check;
//   - a check that names a script which doesn't exist, or doesn't mention the item's id (so the
//     check provably reaches it: check-a11y.mjs and check-blocks-browser.mjs refuse ids they
//     list but never assert);
//   - a 'manual' check without a date (manual items are listed, so they stay visible).
//   node scripts/check-coverage.mjs
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const NEEDS = { block: ['a11y', 'must-keep', 'motion', 'performance'], molecule: ['a11y'] };
const problems = [], manual = [];
const tally = { rules: 0, browser: 0, unit: 0, manual: 0 };

for (const slug of readdirSync(`${PKG}contracts/acom`).sort()) {
  const path = `${PKG}contracts/acom/${slug}/${slug}.defs.json`;
  if (!existsSync(path)) continue;
  const d = json(path);
  const tier = d.tier;
  for (const key of NEEDS[tier] ?? []) if (!d[key]) problems.push(`${slug} (${tier}): no ${key}`);
  if (tier === 'atom') {
    const from = d.extends ? `${PKG}contracts/s2/${d.extends.replace(/^s2\./, '')}/${d.extends.replace(/^s2\./, '')}.contract.json`
      : d.contract ? `${PKG}contracts/acom/${slug}/${d.contract}` : null;
    const inherited = from && existsSync(from) && (json(from).a11y || json(from).accessibility);
    if (!d.a11y && !inherited) problems.push(`${slug} (atom): no a11y, and ${from ? from.replace(PKG, '') : 'nothing it extends'} has none`);
  }
  if (tier !== 'block') continue;
  const floor = Array.isArray(d.a11y?.floor) ? d.a11y.floor : [];
  if (d.a11y && !floor.length) problems.push(`${slug}: a11y has no floor list`);
  for (const [section, items] of [['a11y.floor', floor], ['must-keep', d['must-keep'] ?? []]]) {
    for (const item of items) {
      tally.rules++;
      const where = `${slug} ${section} ${item.id ?? '(no id)'}`;
      if (typeof item !== 'object' || !item.id || !item.rule || !item.check) { problems.push(`${where}: needs an id, a rule and a check`); continue; }
      const m = /^(browser|unit|manual):\s*(.*)$/.exec(item.check);
      if (!m) { problems.push(`${where}: check "${item.check}" is not browser:, unit: or manual:`); continue; }
      const [, kind, rest] = m;
      tally[kind]++;
      if (kind === 'manual') {
        if (!/\d{4}-\d{2}-\d{2}/.test(rest)) problems.push(`${where}: a manual check needs a date`);
        manual.push(`${slug} ${item.id}: ${rest}`);
        continue;
      }
      const file = rest.split(' ')[0];
      if (!existsSync(`${PKG}${file}`)) { problems.push(`${where}: ${file} does not exist`); continue; }
      if (!readFileSync(`${PKG}${file}`, 'utf8').includes(item.id)) problems.push(`${where}: ${file} never mentions ${item.id}`);
    }
  }
}

console.log(`${tally.rules} block rules: ${tally.browser} proven in a browser, ${tally.unit} by unit tests, ${tally.manual} by hand.`);
if (manual.length) { console.log('By hand (no script yet):'); for (const m of manual) console.log(`  - ${m}`); }
for (const p of problems) console.log(`REFUSE ${p}`);
console.log(problems.length ? `\n${problems.length} problem(s).` : 'Every contract has its sections, and every rule names a check that reaches it.');
process.exitCode = problems.length ? 1 : 0;

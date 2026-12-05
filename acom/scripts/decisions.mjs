#!/usr/bin/env node
// Human-in-the-loop decisions. A block contract lists every place the rebuild differs from
// the redesign, from Milo, or from Spectrum 2 (its "drift" list). Where a difference needs a
// person to say yes or no, the entry carries a "decision":
//
//   ask        the question, in plain words, as you would put it to the decider
//   decider    who answers it (a name)
//   recommend  "go" or "no-go", with the reason in "why"
//   status     "pending" until they answer, then "go" or "no-go"
//   date, by   filled in when they answer
//   see        Figma node ids to open side by side (optional)
//   measured   the numbers behind the question (optional)
//
// "go" always means: take the change (Spectrum 2's way, or the rebuild's way).
// "no-go" means: keep what the redesign has; it becomes an adobe.com override.
//
// This script reads every contracts/acom/<slug>/<slug>.defs.json with drift, refuses a malformed decision,
// and writes contracts/acom/<slug>/<slug>.decisions.md, the sheet to walk through with each decider.
// The sheet is generated: change the contract, never the sheet.
//   node scripts/decisions.mjs            write the sheets, list what is pending
//   node scripts/decisions.mjs --strict   also exit 1 while anything is pending
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const STATUSES = ['pending', 'go', 'no-go'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Drift entries that carry a decision, flattened: { id, where, what, fix, ...decision }. */
export function collect(contract) {
  return (contract.drift ?? []).filter((d) => d.decision).map((d) => ({ id: d.id, where: d.where, what: d.what, fix: d.fix, ...d.decision }));
}

/** Everything wrong with a contract's decisions, as sentences. Empty when sound. */
export function problems(contract) {
  const out = [];
  const seen = new Set();
  for (const d of contract.drift ?? []) {
    if (seen.has(d.id)) out.push(`${d.id}: the id is used twice`);
    seen.add(d.id);
    const x = d.decision;
    if (!x) continue;
    for (const k of ['ask', 'decider', 'status']) if (!x[k]) out.push(`${d.id}: decision has no "${k}"`);
    if (x.status && !STATUSES.includes(x.status)) out.push(`${d.id}: status "${x.status}" is not one of ${STATUSES.join(', ')}`);
    if (x.recommend && !['go', 'no-go'].includes(x.recommend)) out.push(`${d.id}: recommend "${x.recommend}" is not go or no-go`);
    if (x.recommend && !x.why) out.push(`${d.id}: a recommendation needs a "why"`);
    if (x.status === 'pending' && (x.date || x.by)) out.push(`${d.id}: pending, but it has a date or a name; set the status`);
    if (x.status && x.status !== 'pending') {
      if (!DATE.test(x.date ?? '')) out.push(`${d.id}: answered, but "date" is not YYYY-MM-DD`);
      if (!x.by) out.push(`${d.id}: answered, but "by" does not say who`);
    }
  }
  // A signed contract cannot still be waiting on anyone.
  const pending = collect(contract).filter((d) => d.status === 'pending');
  if (contract.status === 'signed' && pending.length) out.push(`status is "signed" with ${pending.length} decisions pending: ${pending.map((d) => d.id).join(', ')}`);
  return out;
}

const line = (d) => {
  const rows = [`### ${d.ask}`, '', `- **What differs:** ${d.what}`];
  if (d.measured) rows.push(`- **Measured:** ${d.measured}`);
  if (d.recommend) rows.push(`- **Recommendation:** ${d.recommend}. ${d.why}`);
  if (d.see) rows.push(`- **Open in Figma:** ${[].concat(d.see).join(', ')}`);
  rows.push(d.status === 'pending' ? '- **Answer:** ☐ go ☐ no-go' : `- **Answer:** ${d.status}, ${d.by}, ${d.date}${d.note ? `. ${d.note}` : ''}`);
  rows.push(`- \`${d.id}\``, '');
  return rows.join('\n');
};

/** The sheet for one contract, grouped by who decides, pending first. */
export function sheet(contract) {
  const all = collect(contract);
  const pending = all.filter((d) => d.status === 'pending');
  const out = [
    `# ${contract.slug}: decisions`, '',
    `Generated from \`${contract.slug}.defs.json\` by \`scripts/decisions.mjs\`. Change the contract, not this file.`, '',
    `**${pending.length} waiting, ${all.length - pending.length} answered.** "Go" means take the change. "No-go" means keep what the redesign has, as an adobe.com override.`, '',
  ];
  const deciders = [...new Set(pending.map((d) => d.decider))].sort();
  for (const who of deciders) {
    out.push(`## For ${who}`, '');
    for (const d of pending.filter((x) => x.decider === who)) out.push(line(d));
  }
  const done = all.filter((d) => d.status !== 'pending');
  if (done.length) { out.push('## Answered', ''); for (const d of done) out.push(line(d)); }
  return out.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const BLOCKS = fileURLToPath(new URL('../contracts/acom/', import.meta.url));
  const strict = process.argv.includes('--strict');
  let bad = 0, waiting = 0;
  for (const slug of readdirSync(BLOCKS)) {
    const file = join(BLOCKS, slug, `${slug}.defs.json`);
    if (!existsSync(file)) continue;
    const contract = JSON.parse(readFileSync(file, 'utf8'));
    if (contract.tier !== 'block') continue;
    const found = problems(contract);
    if (found.length) { bad += found.length; console.error(`REFUSED ${slug}\n  - ${found.join('\n  - ')}`); continue; }
    writeFileSync(join(BLOCKS, slug, `${slug}.decisions.md`), sheet(contract));
    const pending = collect(contract).filter((d) => d.status === 'pending');
    waiting += pending.length;
    console.log(`${slug}: ${pending.length} waiting, ${collect(contract).length - pending.length} answered`);
    const by = {};
    for (const d of pending) (by[d.decider] ??= []).push(d.id);
    for (const [who, ids] of Object.entries(by)) console.log(`  ${who}: ${ids.join(', ')}`);
  }
  process.exit(bad || (strict && waiting) ? 1 : 0);
}

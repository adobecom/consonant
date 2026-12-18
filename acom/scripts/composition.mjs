#!/usr/bin/env node
// What every acom molecule and block is composed of, checked.
//
// Each molecule and block defs carries `composition`: one entry per part, the same field the shared
// pipeline uses (packages/components/defs.schema.json), with what acom needs on top:
//
//   name        the part, in plain words ("product lockup", "title")
//   treatment   contract  a component with its own contract; `id` names it (acom.* or s2.*)
//               internal  part of this one, no contract; `role` (a type role) or `why` says what it is
//               icon      an icon or brand asset, not a component
//   id          the contract it is, for treatment contract
//   count       how many (a number, or words such as "one per slide"); default one
//   role        the type role, for a text part
//   why         why it is not a component of its own, for an internal part without a role
//   note        anything else worth knowing (a variant it uses, when it shows)
//
// Checked: every molecule and block has a composition; every contract entry resolves to a contract
// in contracts/acom or contracts/s2; internal parts say what they are; and `usedBy` agrees both
// ways: if A composes B, B's usedBy names A, and the other way round.
//
//   node scripts/composition.mjs          the tree, then the problems; exits 1 if any
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CONTRACTS = fileURLToPath(new URL('../contracts/', import.meta.url));
const TREATMENTS = new Set(['contract', 'internal', 'icon']);
const COMPOSED = new Set(['molecule', 'block']);

/** Every defs in contracts/<system>/<slug>/<slug>.defs.json, by id. */
export function loadDefs(root = CONTRACTS) {
  const out = new Map();
  for (const system of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const slug of readdirSync(`${root}${system.name}`, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      const f = `${root}${system.name}/${slug.name}/${slug.name}.defs.json`;
      if (!existsSync(f)) continue;
      const d = JSON.parse(readFileSync(f, 'utf8'));
      out.set(d.id ?? `${system.name}.${slug.name}`, d);
    }
  }
  return out;
}

/** Everything wrong with the compositions, as sentences. */
export function compositionProblems(defs) {
  const out = [];
  const composers = new Map(); // contract id -> ids that compose it
  for (const [id, d] of defs) {
    if (!id.startsWith('acom.')) continue;
    if (d.builtFrom) out.push(`${id} still has builtFrom; it moved to composition`);
    if (!COMPOSED.has(d.tier)) {
      if (d.composition) for (const e of d.composition) if (e.treatment === 'contract') (composers.get(e.id) ?? composers.set(e.id, []).get(e.id)).push(id);
      continue;
    }
    if (!Array.isArray(d.composition) || !d.composition.length) { out.push(`${id} (${d.tier}) has no composition`); continue; }
    for (const e of d.composition) {
      const at = `${id} composition "${e.name ?? '?'}"`;
      if (!e.name) out.push(`${at}: no name`);
      if (!TREATMENTS.has(e.treatment)) out.push(`${at}: treatment must be contract, internal or icon`);
      if (e.treatment === 'contract') {
        if (!e.id) out.push(`${at}: a contract part names its contract (id)`);
        else if (!defs.has(e.id)) out.push(`${at}: ${e.id} has no contract`);
        else (composers.get(e.id) ?? composers.set(e.id, []).get(e.id)).push(id);
      }
      if (e.treatment === 'internal' && !e.role && !e.why) out.push(`${at}: an internal part says its type role (role) or why it has no contract (why)`);
      if (e.count !== undefined && !(Number.isInteger(e.count) && e.count > 0) && typeof e.count !== 'string') out.push(`${at}: count is a whole number or words`);
    }
  }
  // usedBy, both ways, for acom contracts that keep it.
  for (const [id, d] of defs) {
    if (!id.startsWith('acom.') || !d.usedBy) continue;
    const by = composers.get(id) ?? [];
    for (const u of d.usedBy) if (!by.includes(u)) out.push(`${id} says it is used by ${u}, but ${u}'s composition does not name it`);
    for (const u of by) if (!d.usedBy.includes(u)) out.push(`${id} is composed by ${u}; add it to ${id}'s usedBy`);
  }
  return out;
}

/** The tree under one contract, as indented lines. */
export function tree(defs, id, depth = 0, seen = new Set()) {
  const d = defs.get(id);
  const lines = [];
  if (!d?.composition || seen.has(id)) return lines;
  seen.add(id);
  for (const e of d.composition) {
    const count = e.count === undefined || e.count === 1 ? '' : typeof e.count === 'number' ? ` ×${e.count}` : ` (${e.count})`;
    const what = e.treatment === 'contract' ? e.id : e.treatment === 'icon' ? 'icon' : e.role ? `type role ${e.role}` : 'internal';
    lines.push(`${'  '.repeat(depth + 1)}${e.name}${count}: ${what}`);
    if (e.treatment === 'contract') lines.push(...tree(defs, e.id, depth + 1, new Set(seen)));
  }
  return lines;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const defs = loadDefs();
  for (const [id, d] of defs) if (id.startsWith('acom.') && d.tier === 'block') console.log([id, ...tree(defs, id)].join('\n'), '\n');
  const problems = compositionProblems(defs);
  for (const p of problems) console.log(`PROBLEM  ${p}`);
  console.log(problems.length ? `\n${problems.length} problems.` : 'Every molecule and block says what it is composed of, and usedBy agrees.');
  process.exit(problems.length ? 1 : 0);
}

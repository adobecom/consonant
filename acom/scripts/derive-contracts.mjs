#!/usr/bin/env node
// acom/scripts/derive-contracts.mjs
//
// Derives contracts/acom/<slug>/<slug>.contract.json, in the golden shape
// (packages/spec-dictionary/southleft/contract.schema.json), from each acom atom's defs:
//
//   extends "s2.<slug>"  → S2's derived contract, with our overrides applied
//   kind "own"           → the contract the defs point at (`contract`), re-identified as acom.<slug>
//
// How an override lands in the golden shape. An override is opt-in: a page sets
// data-treatment="<name>" on an atom that already has the override's props. So each atom gains one prop,
// `treatment` (none plus one value per override), and every value the override sets is keyed on
// it: tokens in tokensByProp, raw values in literalsByProp, state values in statesByProp, on the
// part they name. The props an override needs are written into the treatment's description.
//
// What the golden schema has no room for stays in the defs, and is listed under
// `description` so a reader knows to look: the reason for each value, the a11y notes, the
// evidence, and any rule keyed on writing direction (rtl).
//
// Blocks (tier "block") are not derived: the golden schema has no block shape. Their defs are
// the contract.
//
//   node acom/scripts/derive-contracts.mjs           write, and validate every contract
//   node acom/scripts/derive-contracts.mjs --check   validate and compare, write nothing (exit 1 if stale)

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

const PKG = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = join(PKG, '..');
const require = createRequire(import.meta.url);
const Ajv = require('ajv');

const CHECK = process.argv.includes('--check');
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const SCHEMA = json(join(ROOT, 'packages/spec-dictionary/southleft/contract.schema.json'));
const STATES = new Set(['hover', 'active', 'focus-visible', 'disabled']);

// Every Spectrum token name, so an {s2.*} reference that doesn't exist is refused, not guessed.
const S2_TOKENS = new Set();
for (const f of readdirSync(join(PKG, 'source/s2/tokens'))) {
  for (const m of readFileSync(join(PKG, 'source/s2/tokens', f), 'utf8').matchAll(/--swc-([a-z0-9-]+)\s*:/g)) S2_TOKENS.add(m[1]);
}
// Our own tokens: names in tokens/theme.json and tokens/motion.json, as --acom-<name>.
const ACOM_TOKENS = new Set();
const acomCss = existsSync(join(PKG, 'milo/tokens.css')) ? readFileSync(join(PKG, 'milo/tokens.css'), 'utf8') : '';
for (const m of acomCss.matchAll(/--acom-([a-z0-9-]+)\s*:/g)) ACOM_TOKENS.add(m[1]);

/** {s2.font-size-100} → {swc.font.size.100}, the S2 contract's own spelling; {acom.x} stays. */
function ref(value, where, refused) {
  const m = /^\{(s2|acom)\.([a-z0-9.-]+)\}$/.exec(value);
  if (!m) { refused.push(`${where}: ${value} is not a token reference`); return null; }
  const flat = m[2].replace(/\./g, '-');
  if (m[1] === 's2') {
    if (!S2_TOKENS.has(flat)) refused.push(`${where}: --swc-${flat} is not a Spectrum 2 token`);
    return `{swc.${flat.replace(/-/g, '.')}}`;
  }
  if (!ACOM_TOKENS.has(flat)) refused.push(`${where}: --acom-${flat} is not in milo/tokens.css`);
  return `{acom.${flat.replace(/-/g, '.')}}`;
}

/** Find a part by name anywhere under the root. */
function findPart(part, name) {
  for (const [k, v] of Object.entries(part.parts ?? {})) {
    if (k === name) return v;
    const hit = findPart(v, name);
    if (hit) return hit;
  }
  return null;
}

/** Add map[value] = entries to the {prop: 'treatment'} entry of a by-prop list. */
function byProp(part, key, value, entries, state) {
  if (!Object.keys(entries).length) return;
  if (key === 'statesByProp') {
    part.statesByProp ??= [];
    let e = part.statesByProp.find((x) => x.prop === 'treatment' && x.state === state);
    if (!e) part.statesByProp.push((e = { prop: 'treatment', state, map: {} }));
    e.map[value] = { ...(e.map[value] ?? {}), ...entries };
    return;
  }
  // tokensByProp may be one object or a list; normalize to a list.
  if (part[key] && !Array.isArray(part[key])) part[key] = [part[key]];
  part[key] ??= [];
  let e = part[key].find((x) => x.prop === 'treatment');
  if (!e) part[key].push((e = { prop: 'treatment', map: {} }));
  e.map[value] = { ...(e.map[value] ?? {}), ...entries };
}

function deriveExtends(defs, s2, refused, keptInDefs) {
  const c = structuredClone(s2);
  const slug = defs.id.slice('acom.'.length);
  c.id = defs.id;
  c.name = `${s2.name} (adobe.com)`;
  c.description = `adobe.com's ${s2.name.toLowerCase()}: Spectrum 2's ${s2.id} with ${defs.overrides.length} opt-in treatment${defs.overrides.length === 1 ? '' : 's'} (the treatment prop). Every other value is Spectrum's. Derived from contracts/acom/${slug}/${slug}.defs.json; the reasons, evidence and a11y notes for each value are there.`;
  c.props = [...c.props, {
    name: 'treatment',
    description: `adobe.com's opt-in look, added in code as the data attribute data-treatment="<treatment>". ${defs.overrides.map((o) => `${o.name}: ${o.use} Needs ${Object.entries(o.props ?? {}).map(([k, v]) => `${k}=${v}`).join(', ') || 'no other props'}.`).join(' ')}`,
    type: { enum: ['none', ...defs.overrides.map((o) => o.name)] },
    default: 'none',
    bindings: { figma: { kind: 'NONE' }, code: { prop: 'data-treatment', values: Object.fromEntries([['none', null], ...defs.overrides.map((o) => [o.name, o.name])]) } },
  }];
  for (const o of defs.overrides) {
    const targets = [['root', c.anatomy.root, o.set ?? {}], ...Object.entries(o.parts ?? {}).map(([n, s]) => [n, findPart(c.anatomy.root, n), s])];
    for (const [partName, part, states] of targets) {
      const where = `${defs.id} ${o.name} ${partName}`;
      if (!part) { refused.push(`${where}: S2's contract has no part ${partName}`); continue; }
      for (const [state, decls] of Object.entries(states)) {
        if (state !== 'default' && !STATES.has(state)) { keptInDefs.add(`${o.name} ${partName} ${state}`); continue; }
        const tokens = {}, literals = {};
        for (const [prop, v] of Object.entries(decls)) {
          if (v.startsWith('raw:')) literals[prop] = v.slice(4);
          else { const r = ref(v, `${where} ${prop}`, refused); if (r) tokens[prop] = r; }
        }
        if (state === 'default') { byProp(part, 'tokensByProp', o.name, tokens); byProp(part, 'literalsByProp', o.name, literals); }
        else {
          byProp(part, 'statesByProp', o.name, tokens, state);
          if (Object.keys(literals).length) keptInDefs.add(`${o.name} ${partName} ${state} (raw values)`);
        }
      }
    }
  }
  return c;
}

function deriveOwn(defs, dir, refused) {
  if (!defs.contract) { refused.push(`${defs.id}: kind "own" but no contract to point at`); return null; }
  const c = structuredClone(json(join(dir, defs.contract)));
  const slug = defs.id.slice('acom.'.length);
  const was = c.id;
  c.id = defs.id;
  c.description = `${c.description ?? ''} adobe.com's own part: Spectrum 2 has none. Brought over from S2A (${was}) as a copy; derived from contracts/acom/${slug}/${slug}.defs.json.`.trim();
  return c;
}

// ── Molecules ────────────────────────────────────────────────────────────────
// A molecule's defs name its parts by CSS selector and say which atom each part is. Every value
// in its contract is read from the block's CSS by those selectors: evidence is read, not typed.
// A selector the CSS no longer has is refused, so renaming a class in code can't drift silently.

/** CSS → [{ media, selectors, decls: [[prop, value]] }]. Comments and @keyframes are dropped. */
function parseCss(text, media = null, out = []) {
  const src = text.replace(/\/\*[\s\S]*?\*\//g, '');
  let pos = 0;
  while (pos < src.length) {
    const open = src.indexOf('{', pos);
    if (open < 0) break;
    let depth = 1, end = open + 1;
    while (end < src.length && depth) { if (src[end] === '{') depth++; else if (src[end] === '}') depth--; end++; }
    const prelude = src.slice(pos, open).trim();
    const body = src.slice(open + 1, end - 1);
    if (prelude.startsWith('@media')) parseCss(body, prelude.slice(6).trim(), out);
    else if (!prelude.startsWith('@')) {
      const decls = body.split(';').map((d) => d.trim()).filter(Boolean).map((d) => { const i = d.indexOf(':'); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; });
      out.push({ media, selectors: prelude.split(',').map((s) => s.trim().replace(/\s+/g, ' ')), decls });
    }
    pos = end;
  }
  return out;
}

const LAYOUT = {
  display: (v) => (['flex', 'inline-flex', 'grid'].includes(v) ? ['display', v] : null),
  'flex-direction': (v) => ['direction', v],
  'align-items': (v) => { const a = { 'flex-start': 'start', 'flex-end': 'end' }[v] ?? v; return ['start', 'center', 'end', 'stretch', 'baseline'].includes(a) ? ['align', a] : null; },
  'justify-content': (v) => { const j = { 'flex-start': 'start', 'flex-end': 'end' }[v] ?? v; return ['start', 'center', 'end', 'space-between'].includes(j) ? ['justify', j] : null; },
};

/** One rule's declarations → { layout, tokens, literals }. */
function classify(decls, keep, where, refused, local = new Set()) {
  const layout = {}, tokens = {}, literals = {};
  // A padding or margin shorthand made only of tokens becomes one token per side.
  const SIDES = ['block-start', 'inline-end', 'block-end', 'inline-start'];
  const expanded = decls.flatMap(([prop, value]) => {
    const parts = value.split(/\s+(?![^(]*\))/);
    if (!['padding', 'margin'].includes(prop) || parts.length < 2 || !parts.every((v) => /^var\(--[a-z0-9-]+\)$/.test(v))) return [[prop, value]];
    const [t, r = t, b = t, l = r] = parts;
    return [t, r, b, l].map((v, i) => [`${prop}-${SIDES[i]}`, v]);
  });
  for (const [prop, value] of expanded) {
    if (prop.startsWith('-webkit-') || !keep(prop)) continue;
    const l = LAYOUT[prop]?.(value);
    if (l) { layout[l[0]] = l[1]; continue; }
    const m = /^var\(--(s2|acom)-([a-z0-9-]+)\)$/.exec(value);
    if (m) {
      if (m[1] === 's2' && !S2_TOKENS.has(m[2])) refused.push(`${where} ${prop}: --swc-${m[2]} is not a Spectrum 2 token`);
      if (m[1] === 'acom' && local.has(m[2])) { literals[prop] = value; continue; } // a variable the CSS declares itself
      if (m[1] === 'acom' && !ACOM_TOKENS.has(m[2])) refused.push(`${where} ${prop}: --acom-${m[2]} is not in milo/tokens.css`);
      tokens[prop] = `{${m[1] === 's2' ? 'swc' : 'acom'}.${m[2].replace(/-/g, '.')}}`;
    } else literals[prop] = value;
  }
  return { layout, tokens, literals };
}

function deriveMolecule(defs, refused, codeOnly) {
  const cssPath = join(PKG, defs.code.css);
  const rules = parseCss(readFileSync(cssPath, 'utf8'));
  const local = new Set(rules.flatMap((r) => r.decls.map(([p]) => p)).filter((p) => p.startsWith('--acom-')).map((p) => p.slice(7)));
  const rulesFor = (selector, media) => rules.filter((r) => r.media === media && r.selectors.includes(selector));
  const rootSel = defs.anatomy.root.selector;

  const part = (spec, name, path) => {
    const where = `${defs.id} ${path}`;
    const keep = spec.only ? (p) => spec.only.includes(p) : spec.except ? (p) => !spec.except.includes(p) : () => true;
    const out = { description: `${spec.description} Code: ${spec.selector}.` };
    if (spec.element) out.element = spec.element;
    let found = 0;
    const merge = (into, decls) => { const c = classify(decls, keep, where, refused, local); for (const k of ['layout', 'tokens', 'literals']) Object.assign(into[k], c[k]); };
    const base = { layout: {}, tokens: {}, literals: {} };
    for (const r of rulesFor(spec.selector, null)) { found++; merge(base, r.decls); }
    if (Object.keys(base.layout).length) out.layout = base.layout;
    if (Object.keys(base.tokens).length) out.tokens = base.tokens;
    if (Object.keys(base.literals).length) out.literals = base.literals;
    // Pseudo-states on this part's own selector.
    for (const [state, pseudo] of Object.entries(spec.states ?? {})) {
      const st = { layout: {}, tokens: {}, literals: {} };
      for (const r of rulesFor(`${spec.selector}${pseudo}`, null)) { found++; merge(st, r.decls); }
      if (Object.keys(st.tokens).length) (out.states ??= {})[state] = st.tokens;
      if (Object.keys(st.literals).length) codeOnly.add(`${path} ${state}: ${Object.keys(st.literals).join(', ')}`);
    }
    // Prop conditions: an attribute on the root (state=active is [aria-selected="true"]) or a media query (orientation=block).
    for (const [prop, values] of Object.entries(defs.conditions ?? {})) {
      for (const [value, cond] of Object.entries(values)) {
        // `root` names the root's selector in that condition outright, when the CSS writes it on its
        // own (.acom-wn-featured .acom-wn-media) rather than as the root plus a suffix.
        const condRoot = cond.root ?? (cond.selectorSuffix ? `${rootSel}${cond.selectorSuffix}` : null);
        const selector = condRoot ? (path === 'root' ? condRoot : `${condRoot} ${spec.selector}`) : spec.selector;
        const c = { layout: {}, tokens: {}, literals: {} };
        for (const r of rulesFor(selector, cond.media ?? null)) { found++; merge(c, r.decls); }
        const add = (key, entries) => {
          if (!Object.keys(entries).length) return;
          out[key] ??= [];
          let e = out[key].find((x) => x.prop === prop);
          if (!e) out[key].push((e = { prop, map: {} }));
          e.map[value] = entries;
        };
        add('tokensByProp', c.tokens);
        add('literalsByProp', c.literals);
        if (Object.keys(c.layout).length) {
          if (out.layoutByProp && out.layoutByProp.prop !== prop) refused.push(`${where}: layout depends on two props; the golden schema takes one`);
          out.layoutByProp ??= { prop, map: {} };
          out.layoutByProp.map[value] = c.layout;
        }
      }
    }
    if (!found) refused.push(`${where}: ${spec.selector} is not in ${defs.code.css}`);
    for (const k of ['component', 'repeat', 'visibleWhen', 'attrs']) if (spec[k]) out[k] = spec[k];
    if (spec.parts) out.parts = Object.fromEntries(Object.entries(spec.parts).map(([n, p]) => [n, part(p, n, `${path}.${n}`)]));
    return out;
  };

  const css = readFileSync(cssPath);
  const c = {
    id: defs.id,
    name: defs.name,
    version: '0.1.0',
    status: defs.status ?? 'draft',
    description: `${defs.description} Composed of ${defs.composition.filter((e) => e.treatment === 'contract').map((e) => e.id).join(', ') || 'its own parts'}. Derived from contracts/acom/${defs.id.slice(5)}/${defs.id.slice(5)}.defs.json; every value is read from ${defs.code.css}.`,
    archetype: defs.archetype ?? 'none',
    semantics: defs.semantics,
    props: defs.props,
    anatomy: { root: part(defs.anatomy.root, 'root', 'root') },
    a11y: defs.a11y,
    bindings: {
      figma: { anchors: defs.figma ? { fileKey: defs.figma.fileKey, componentSetKey: defs.figma.componentSetKey, nodeId: defs.figma.nodeId } : { fileKey: null, componentSetKey: null } },
      code: { anchors: { importPath: `acom/${defs.code.js}`, export: 'default' } },
    },
  };
  const sha = (s) => `sha256:${createHash('sha256').update(s).digest('hex')}`;
  c.provenance = { version: 1, canonicalRevision: sha(JSON.stringify(c)), source: { kind: 'code', adapter: 'acom-derive-molecule@1', revision: sha(css) } };
  return c;
}

const withoutExtensions = (v) => Array.isArray(v) ? v.map(withoutExtensions)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith('x-')).map(([k, c]) => [k, withoutExtensions(c)]))
  : v;
const ajv = new Ajv({ allErrors: true, strict: false });
const validate = ajv.compile(SCHEMA);
const ACOM = join(PKG, 'contracts/acom');
let failed = 0;
for (const slug of readdirSync(ACOM).sort()) {
  const dir = join(ACOM, slug);
  const defsPath = join(dir, `${slug}.defs.json`);
  if (!existsSync(defsPath)) continue;
  const defs = json(defsPath);
  if (!['atom', 'molecule'].includes(defs.tier)) { console.log(`SKIP   ${defs.id ?? slug} (tier ${defs.tier}: the defs are the contract)`); continue; }
  if (defs.planned) { console.log(`SKIP   ${defs.id ?? slug} (planned by a teardown, built in ${defs.planned.stage ?? 'the build'})`); continue; }
  const refused = [], keptInDefs = new Set();
  let c;
  const codeOnly = new Set();
  if (defs.tier === 'molecule') c = deriveMolecule(defs, refused, codeOnly);
  else if (defs.extends) {
    const base = defs.extends.slice('s2.'.length);
    const s2Path = join(PKG, 'contracts/s2', base, `${base}.contract.json`);
    if (!existsSync(s2Path)) { refused.push(`${defs.id}: extends ${defs.extends}, which has no contract`); }
    else c = deriveExtends(defs, json(s2Path), refused, keptInDefs);
  } else if (defs.kind === 'own') {
    // An own atom whose S2A source is a spec, not a contract (dot pagination): read its contract from
    // the atom's built CSS by its anatomy's selectors, as a molecule's is. Otherwise copy S2A's.
    c = defs.anatomy && defs.code?.css ? deriveMolecule(defs, refused, codeOnly) : deriveOwn(defs, dir, refused);
  }
  else refused.push(`${defs.id}: neither extends an S2 contract nor kind "own"`);

  // x- keys are our extensions (decision 2026-11-04, packages/spec-dictionary/STATUS.md): kept in the
  // contract, removed before the unedited golden schema judges it, as upstream.mjs does.
  if (c && !validate(withoutExtensions(c))) for (const e of validate.errors) refused.push(`${defs.id} schema: ${e.instancePath || '/'} ${e.message}`);
  if (refused.length) { failed++; console.log(`REFUSE ${defs.id ?? slug}`); for (const r of refused) console.log(`       ${r}`); continue; }

  if (codeOnly.size) c.description += ` Raw values in a state stay in the code only (the golden schema has no place for them): ${[...codeOnly].join('; ')}.`;
  if (keptInDefs.size) c.description += ` Kept in the defs only (the golden schema has no place for them): ${[...keptInDefs].join('; ')}.`;
  const out = join(dir, `${slug}.contract.json`);
  const text = JSON.stringify(c, null, 2) + '\n';
  if (CHECK) {
    const same = existsSync(out) && readFileSync(out, 'utf8') === text;
    if (!same) { failed++; console.log(`STALE  ${defs.id}: run node acom/scripts/derive-contracts.mjs`); }
    else console.log(`OK     ${defs.id}`);
  } else {
    writeFileSync(out, text);
    console.log(`WROTE  ${defs.id.padEnd(22)} valid against the golden schema${codeOnly.size ? `; code only: ${[...codeOnly].join('; ')}` : ''}${keptInDefs.size ? `; kept in defs: ${[...keptInDefs].join('; ')}` : ''}`);
  }
}
process.exit(failed ? 1 : 0);

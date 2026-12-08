#!/usr/bin/env node
// Step 2: adobe.com's atoms. Each atom is Spectrum 2's, as the pipeline renders it for
// Milo (acom/generated/s2/<slug>/milo/), plus atoms/<slug>/overrides.json: the overrides
// adobe.com uses, each a set of Spectrum props and the few values adobe.com changes.
//
// Out, per atom, in out/atoms/<slug>/:
//   <slug>.js, <slug>.css, <slug>.tokens.css   copied from the Milo render, unchanged
//   <slug>.overrides.css                           the overrides, and any Spectrum token they
//                                              reach that the atom's tokens don't define
// Exit 1 when anything is refused.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { subsetCss } from '../../packages/spec-dictionary/lib/token-subset.mjs';
import { SYSTEMS } from '../../packages/spec-dictionary/systems.mjs';
import { checkOwnAtom, ownAtomCss, ownAtomJs } from './own-atom.mjs';
import { readSpectrum } from './build-tokens.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const S2_CONTRACTS = join(PKG, 'contracts/s2');
const S2_RENDERS = join(PKG, 'generated/s2');
const ACOM = join(PKG, 'contracts/acom');
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));

// An override restyles a finished atom; motion belongs to the motion tokens and recipes.
const NO_MOTION = /^(transition|animation)/;
const STATES = { default: '', hover: ':hover', 'focus-visible': ':focus-visible', active: ':active', rtl: ':dir(rtl)' };

/** Every part name in an anatomy, nested parts included. */
const partNames = (node, out = new Set()) => { for (const [n, p] of Object.entries(node.parts ?? {})) { out.add(n); partNames(p, out); } return out; };

/** {s2.a.b} -> --s2-a-b, {acom.x-y} -> --acom-x-y. */
export const tokenVar = (ref) => {
  const m = /^\{(s2|acom)\.([a-z0-9.-]+)\}$/.exec(ref);
  return m ? `--${m[1]}-${m[2].replaceAll('.', '-')}` : null;
};

const definedIn = (css) => new Set([...css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]));

/** One atom's overrides as CSS, plus every refusal. */
export function overridesCss(spec, { defs, atomTokens, ourTokens }) {
  const refused = [], rules = [], reachedS2 = new Set();
  const props = new Map(defs.props.map((p) => [p.name, p]));
  for (const override of spec.overrides) {
    const start = rules.length;
    const where = `${spec.atom} override ${override.name}`;
    for (const [name, value] of Object.entries(override.props ?? {})) {
      const p = props.get(name);
      if (!p) { refused.push(`${where}: ${name} is not a prop of ${spec.atom}`); continue; }
      if (p.enum && !p.enum.includes(String(value))) refused.push(`${where}: ${name}=${value} is not one of ${p.enum.join(', ')}`);
    }
    // The atom renders each prop as a data attribute named for it (docs/decisions/milo-props-as-data-attributes.md):
    // data-size="l", and a true flag as a bare data-quiet. The treatment is one more prop: data-treatment="cta".
    const attr = (n) => `data-${n.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
    const attrs = Object.entries(override.props ?? {}).map(([n, v]) => (v === true ? `[${attr(n)}]` : `[${attr(n)}="${v}"]`));
    // The props are part of the selector: an override is defined on those props, and naming them lets
    // it win over the atom's own rule for the same props (.s2a-button[data-variant][data-static-color] is three).
    const sel = `.${spec.class}${attrs.join('')}[data-treatment="${override.name}"]`;
    const parts = partNames(defs.anatomy.root);
    const targets = [[null, override.set ?? {}], ...Object.entries(override.parts ?? {})];
    for (const [part, states] of targets) {
      if (part && !parts.has(part)) { refused.push(`${where}: ${part} is not a part of ${spec.atom}`); continue; }
      for (const [state, decls] of Object.entries(states)) {
        if (!(state in STATES)) { refused.push(`${where}: unknown state ${state}`); continue; }
        const lines = [];
        for (const [prop, value] of Object.entries(decls)) {
          const label = part ? `${part} ${prop}` : prop;
          if (NO_MOTION.test(prop)) { refused.push(`${where}: sets ${label}; motion comes from the motion tokens`); continue; }
          let css;
          if (value.startsWith('raw:')) {
            css = value.slice(4);
            if (/\d(px|ms|s)\b|rgba?\(|#[0-9a-f]{3}/i.test(css.replace(/var\([^)]*\)/g, '')) && !override.why?.[label]) refused.push(`${where}: ${label} is a literal with no reason in why`);
            for (const m of css.matchAll(/var\((--[a-z0-9-]+)/g)) if (!(m[1].startsWith('--acom-') && ourTokens.has(m[1])) && !(spec.inputs ?? []).includes(m[1])) refused.push(`${where}: ${label} uses ${m[1]}, which is neither one of our tokens nor an input the atom declares`);
          } else {
            const v = tokenVar(value);
            if (!v) { refused.push(`${where}: ${label} is "${value}", neither a token reference nor raw:`); continue; }
            if (v.startsWith('--acom-') && !ourTokens.has(v)) refused.push(`${where}: ${label} uses ${v}, which tokens/ doesn't define`);
            if (v.startsWith('--s2-') && !atomTokens.has(v) && !ourTokens.has(v)) reachedS2.add(`--swc-${v.slice(5)}`);
            css = `var(${v})`;
          }
          lines.push(`  ${prop}: ${css};`);
        }
        const root = `${sel}${STATES[state]}`;
        const alt = state === 'default' || state === 'rtl' ? null : `${sel}[data-state="${state === 'focus-visible' ? 'focus' : state}"]`;
        const selector = [root, alt].filter(Boolean).map((x) => (part ? `${x} .${part}` : x)).join(',\n');
        rules.push(`${selector} {\n${lines.join('\n')}\n}`);
      }
    }
    rules.splice(start, 0, `/* ${override.name}: ${override.use} Use on .${spec.class} with ${[...attrs, `[data-treatment="${override.name}"]`].join('')}. */`);
  }
  return { rules, refused, reachedS2 };
}

export function build() {
  const ourTokens = definedIn(readFileSync(join(PKG, 'milo/tokens.css'), 'utf8'));
  const results = [];
  for (const slug of readdirSync(ACOM)) {
    const defsFile = join(ACOM, slug, `${slug}.defs.json`);
    if (!existsSync(defsFile) || json(defsFile).tier !== 'atom') continue;
    // A teardown writes an atom's contract before the build brings it in (`planned`); skip it until then.
    if (json(defsFile).planned) continue;
    // adobe.com's own atoms: an S2A contract's shape, the design's values, Spectrum's tokens (own-atom.mjs).
    if (json(defsFile).kind === 'own') {
      const spec = json(defsFile);
      const { refused, drift } = checkOwnAtom(spec, {
        contract: json(join(ACOM, slug, spec.contract)),
        theme: json(join(PKG, 'tokens/theme.json')),
        spectrum: readSpectrum(readFileSync(join(PKG, 'source/s2/tokens/tokens.primitives.css'), 'utf8')),
        tokensDir: join(PKG, '../packages/tokens/json'),
      });
      const note = `/* ${slug} is adobe.com's own atom: its tokens are in milo/tokens.css. */\n`;
      results.push({ slug, own: true, refused, drift, js: ownAtomJs(spec), css: ownAtomCss(spec), tokensCss: note, overridesCss: note, overrides: [] });
      continue;
    }
    const spec = json(defsFile);
    const milo = join(S2_RENDERS, slug, 'milo');
    const defsPath = join(S2_CONTRACTS, slug, `${slug}.defs.json`);
    if (!existsSync(milo) || !existsSync(defsPath)) { results.push({ slug, refused: [`${slug}: no Spectrum contract or Milo render; build it with scripts/build-s2.mjs first`] }); continue; }
    const atomTokens = definedIn(readFileSync(join(milo, `${slug}.tokens.css`), 'utf8'));
    const { rules, refused, reachedS2 } = overridesCss(spec, { defs: json(defsPath), atomTokens, ourTokens });
    let extra = '';
    if (reachedS2.size) extra = subsetCss(SYSTEMS.spectrum.tokens().files, reachedS2).css.split('\n/* Colours')[0].trim() + '\n\n';
    const css = `/* Generated by acom/scripts/build-atoms.mjs from contracts/acom/${slug}/${slug}.defs.json. Do not edit.\n * Load after ${slug}.css, ${slug}.tokens.css and milo/tokens.css. */\n${extra}${rules.join('\n\n')}\n`;
    results.push({ slug, refused, css, milo, overrides: spec.overrides.map((l) => l.name) });
  }
  return results;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let bad = 0;
  for (const r of build()) {
    if (r.refused.length) { bad++; r.refused.forEach((m) => console.log(`  REFUSED ${m}`)); continue; }
    const dir = join(PKG, 'generated/atoms', r.slug);
    mkdirSync(dir, { recursive: true });
    if (r.own) {
      for (const [f, text] of [[`${r.slug}.js`, r.js], [`${r.slug}.css`, r.css], [`${r.slug}.tokens.css`, r.tokensCss], [`${r.slug}.overrides.css`, r.overridesCss]]) writeFileSync(join(dir, f), text);
      console.log(`BUILT  ${r.slug.padEnd(16)} adobe.com's own atom`);
      r.drift.forEach((m) => console.log(`  S2A DRIFT ${m}`));
      continue;
    }
    for (const f of [`${r.slug}.js`, `${r.slug}.css`, `${r.slug}.tokens.css`]) copyFileSync(join(r.milo, f), join(dir, f));
    writeFileSync(join(dir, `${r.slug}.overrides.css`), r.css);
    console.log(`BUILT  ${r.slug.padEnd(16)} overrides: ${r.overrides.join(', ')}`);
  }
  process.exit(bad ? 1 : 0);
}

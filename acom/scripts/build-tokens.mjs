#!/usr/bin/env node
// Step 1: the token layer. Spectrum 2's shipped tokens stay as they are; this writes only
// what adobe.com changes or adds on top, and refuses anything that can't be checked.
//
//   tokens/theme.json   the adobe.com theme: values under Spectrum's token names
//   tokens/motion.json  motion tokens and scroll recipes
//
// Out: out/tokens.css (load after Spectrum's tokens.css) and out/tokens.report.json.
// Exit 1 when anything is refused.
import { guard, record } from './milo-guard.mjs';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintTheme, split, closeParen } from './theme-lib.mjs';
import { subsetCss } from '../../packages/spec-dictionary/lib/token-subset.mjs';
import { SYSTEMS } from '../../packages/spec-dictionary/systems.mjs';
import { spectrumTiers, checkOurTiers, valueRepeats, unread } from './token-tiers.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const ROOT = join(PKG, '../');
// The vendored copy of @adobe/spectrum-wc's dist/tokens.css (pull-upstream.mjs), committed, so CI needs no install.
const SPECTRUM_CSS = join(PKG, 'source/s2/tokens/tokens.primitives.css');
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));

/** Every --swc-* custom property Spectrum ships, with its raw value. */
export function readSpectrum(css) {
  const map = new Map();
  for (const m of css.matchAll(/(--swc-[a-z0-9_-]+)\s*:\s*([^;]+);/g)) if (!map.has(m[1])) map.set(m[1], m[2].trim());
  return map;
}

const lightDark = (raw) => (raw.startsWith('light-dark(') ? split(raw.slice(11, closeParen(raw, 10))) : [raw, raw]);

/** The theme as CSS lines, plus every refusal. Ours are --acom-*; an override keeps Spectrum's name. */
export function themeLines(theme, spectrum) {
  const refused = [], lines = [], widths = { tablet: [], phone: [] };
  const own = new Set((theme.newTokens ?? []).map((n) => n.name));
  // A target is either one of ours (acom:<name>) or a Spectrum token.
  const ref = (to) => (to.startsWith('acom:') ? (own.has(to.slice(5)) ? `var(--acom-${to.slice(5)})` : null) : (spectrum.has(`--swc-${to}`) ? `var(--swc-${to})` : null));
  for (const n of theme.newTokens ?? []) {
    if (!n.reason) refused.push(`theme: new token ${n.name} has no reason`);
    if (n.name.startsWith('acom-') || n.name.startsWith('theme-')) refused.push(`theme: new token ${n.name} repeats a prefix; the build adds --acom-`);
    const target = n.ref != null ? ref(n.ref) : null;
    if (n.ref != null && !target) { refused.push(`theme: new token ${n.name} points at unknown ${n.ref}`); continue; }
    lines.push(`  --acom-${n.name}: ${n.light != null ? `light-dark(${n.light}, ${n.dark})` : target ?? n.value};`);
    // Per width (the design's breakpoint variable modes): tablet is 768 to 1279, phone under 768.
    for (const at of ['tablet', 'phone']) {
      const v = n[at];
      if (v == null) continue;
      const t = v.ref != null ? ref(v.ref) : v.value;
      if (t == null) { refused.push(`theme: ${n.name} at ${at} points at unknown ${v.ref}`); continue; }
      widths[at].push(`  --acom-${n.name}: ${t};`);
    }
  }
  // Overrides: one line per token; a mode-only override keeps Spectrum's value for the other mode.
  const byName = new Map();
  for (const o of theme.overrides ?? []) {
    if (!spectrum.has(`--swc-${o.name}`)) { refused.push(`theme: override of ${o.name}, which Spectrum does not ship`); continue; }
    if (!o.reason) refused.push(`theme: override of ${o.name} has no reason`);
    const next = o.kind === 'alias' ? ref(o.to) : o.value;
    if (next == null) { refused.push(`theme: ${o.name} aliases unknown ${o.to}`); continue; }
    const cur = byName.get(o.name) ?? lightDark(spectrum.get(`--swc-${o.name}`));
    if (!o.mode) byName.set(o.name, [next, next]);
    else { cur[o.mode === 'light' ? 0 : 1] = next; byName.set(o.name, cur); }
  }
  for (const [name, [l, d]] of byName) lines.push(`  --swc-${name}: ${l === d ? l : `light-dark(${l}, ${d})`};`);
  // The value lint is the proof of concept's; it reads role from names written theme-<part>-*.
  const lint = lintTheme({ ...theme, newTokens: (theme.newTokens ?? []).map((n) => ({ ...n, name: `theme-${n.name}` })) });
  for (const f of lint) if (f.level === 'BLOCK') refused.push(`theme: ${f.check}: ${f.what.replace(/theme-/g, '')}`);
  return { lines, widths, refused, review: lint.filter((f) => f.level !== 'BLOCK').map((f) => ({ ...f, what: f.what.replace(/theme-/g, '') })) };
}

// What a recipe may animate. Compositor-only properties are free; paint-only ones are allowed
// but reported; anything else redoes layout every frame and is refused.
export const COMPOSITED = new Set(['transform', 'translate', 'scale', 'rotate', 'opacity']);
export const PAINT = new Set(['filter', 'clip-path', 'background-color', 'color', 'border-color', 'box-shadow']);

/** Motion tokens and recipes as CSS, plus every refusal. */
export function motionCss(motion, spectrum) {
  const refused = [], notes = [], root = [], blocks = [];
  const p = motion.prefix;
  const tokenNames = new Set();
  for (const t of [...motion.durations, ...motion.easings]) {
    tokenNames.add(t.name);
    if (!t.reason) refused.push(`motion: ${t.name} has no reason`);
    if (t.alias) {
      if (!spectrum.has(`--swc-${t.alias}`)) { refused.push(`motion: ${t.name} aliases ${t.alias}, which Spectrum does not ship`); continue; }
      root.push(`  --${p}-${t.name}: var(--swc-${t.alias});`);
    } else if (t.value) root.push(`  --${p}-${t.name}: ${t.value};`);
    else refused.push(`motion: ${t.name} has neither alias nor value`);
  }
  // The Motion Design System's ladder, value for value: a primitive, and the semantic token that points at it.
  const sys = motion.system ?? {};
  for (const [kind, table] of [['duration', sys.durations ?? {}], ['easing', sys.easings ?? {}]]) {
    for (const [step, value] of Object.entries(table)) {
      const name = `motion-${kind}-${step}`;
      if (tokenNames.has(name)) { refused.push(`motion: ${name} is both on the ladder and one of ours`); continue; }
      tokenNames.add(name);
      root.push(`  --${p}-motion-primitive-${kind}-${step}: ${value};`, `  --${p}-${name}: var(--${p}-motion-primitive-${kind}-${step});`);
    }
  }
  // Use recipes: one token that carries a duration and an easing, for transition and animation shorthands.
  for (const u of motion.uses ?? []) {
    const [d, e] = [`motion-duration-${u.duration}`, `motion-easing-${u.easing}`];
    if (!u.reason) refused.push(`motion use ${u.name}: has no reason`);
    if (!tokenNames.has(d)) { refused.push(`motion use ${u.name}: duration ${u.duration} is not a motion token`); continue; }
    if (!tokenNames.has(e)) { refused.push(`motion use ${u.name}: easing ${u.easing} is not a motion token`); continue; }
    root.push(`  --${p}-motion-use-${u.name}: var(--${p}-${d}) var(--${p}-${e});`);
  }
  for (const r of motion.recipes) {
    const where = `motion recipe ${r.name}`;
    const cls = `${p}-${r.name}`;
    const v = (s) => s.replaceAll('--P-', `--${cls}-`);
    if (!r.reducedMotion) refused.push(`${where}: says nothing about reduced motion`);
    if (!tokenNames.has(r.easing)) refused.push(`${where}: easing ${r.easing} is not a motion token`);
    for (const prop of r.animates ?? []) {
      if (PAINT.has(prop)) notes.push(`${where}: animates ${prop}, which repaints every frame`);
      else if (!COMPOSITED.has(prop)) refused.push(`${where}: animates ${prop}, which redoes layout every frame`);
    }
    // The keyframes may touch only what the recipe says it animates.
    for (const frame of Object.values(r.keyframes)) for (const prop of Object.keys(frame)) {
      if (!(r.animates ?? []).includes(prop)) refused.push(`${where}: keyframes change ${prop}, which is not in animates`);
    }
    const params = Object.entries(r.params ?? {}).map(([k, val]) => `  --${cls}-${k}: ${val};`);
    const kf = Object.entries(r.keyframes).map(([at, decl]) => `  ${at} { ${Object.entries(decl).map(([k, val]) => `${k}: ${v(val)};`).join(' ')} }`).join('\n');
    const anim = [
      `animation-name: ${cls};`,
      `animation-timing-function: var(--${p}-${r.easing});`,
      'animation-fill-mode: both;',
      r.viewTimeline ? `animation-timeline: ${v(r.viewTimeline.name)};` : `animation-timeline: ${r.timeline};`,
      `animation-range: ${r.range};`,
      `will-change: ${r.animates.join(', ')};`,
    ];
    let rule;
    if (r.appliesTo === 'children') {
      rule = `.${cls} {\n${params.join('\n')}\n  view-timeline: ${v(r.viewTimeline.name)} ${r.viewTimeline.axis};\n  view-timeline-inset: ${r.viewTimeline.inset};\n}\n.${cls} > * {\n  ${anim.join('\n  ')}\n}`;
    } else {
      rule = `.${cls} {\n${params.join('\n')}\n  ${anim.join('\n  ')}\n}`;
    }
    const variants = Object.entries(r.variants ?? {}).map(([name, vals]) => `.${cls}-${name} {\n${Object.entries(vals).map(([k, val]) => `  --${cls}-${k}: ${val};`).join('\n')}\n}`);
    blocks.push({ name: r.name, css: `${rule}\n${variants.join('\n')}${variants.length ? '\n' : ''}@keyframes ${cls} {\n${kf}\n}`, cls, children: r.appliesTo === 'children' });
  }
  const selectors = blocks.flatMap((b) => [`.${b.cls}`, `[class*="${b.cls}-"]`, ...(b.children ? [`.${b.cls} > *`] : [])]);
  const css = [
    `:root {\n${root.join('\n')}\n}`,
    '@supports (animation-timeline: view()) {',
    blocks.map((b) => `/* ${b.name} */\n${b.css}`).join('\n\n'),
    '}',
    `@media (prefers-reduced-motion: reduce) {\n  ${selectors.join(',\n  ')} {\n    animation: none !important;\n  }\n}`,
  ].join('\n');
  return { css, refused, notes };
}

/** Hardcoded motion in our own stylesheets: an easing curve or duration that isn't a token. */
export function motionLiterals(files) {
  const found = [];
  for (const f of files) {
    const css = readFileSync(f, 'utf8');
    css.split('\n').forEach((line, i) => {
      if (/^\s*--/.test(line)) return;
      if (/cubic-bezier\(/.test(line) || /(transition|animation)(-duration)?\s*:[^;]*\b\d+(\.\d+)?m?s\b/.test(line)) found.push(`${f}:${i + 1}: ${line.trim()}`);
    });
  }
  return found;
}

const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? (['out', 'node_modules', 'tokens', 'scripts'].includes(n) ? [] : walk(p)) : [p]; });

export function build() {
  const spectrumCss = readFileSync(SPECTRUM_CSS, 'utf8');
  const spectrum = readSpectrum(spectrumCss);
  const theme = themeLines(json(join(PKG, 'tokens/theme.json')), spectrum);
  const motion = motionCss(json(join(PKG, 'tokens/motion.json')), spectrum);
  const literals = motionLiterals(walk(join(PKG, 'src')).filter((f) => f.endsWith('.css')));
  // Three tiers, no repeats (token-tiers.mjs): every token of ours has a tier, none points up a
  // tier, none re-types a value Spectrum ships, and no component token sits unread.
  const themeJson = json(join(PKG, 'tokens/theme.json'));
  const atoms = readdirSync(join(PKG, 'generated/atoms'));
  const codeText = [...walk(join(PKG, 'src')), ...walk(join(PKG, 'generated/atoms'))].filter((f) => /\.(css|js)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n') + readFileSync(join(PKG, 'tokens/motion.json'), 'utf8');
  const { dead, waiting } = unread(themeJson, codeText);
  const tiers = [
    ...checkOurTiers(themeJson, spectrumTiers(), { atoms }).map((r) => `tiers: ${r}`),
    ...valueRepeats(themeJson, spectrum).map((r) => `repeat: ${r}`),
    ...dead.map((n) => `unread: component token ${n} is read by nothing; remove it`),
  ];
  const refused = [...theme.refused, ...motion.refused, ...literals.map((l) => `hardcoded motion: ${l}`), ...tiers];
  // Written for Milo. The pipeline's Milo atoms read Spectrum's tokens renamed
  // to --s2-*, each with only the tokens it reaches, so ours use the same names
  // and carry every Spectrum token they point at. Load after the atoms' tokens.
  const atWidth = [['tablet', '(768px <= width < 1280px)'], ['phone', '(width < 768px)']]
    .filter(([k]) => theme.widths?.[k]?.length).map(([k, q]) => `@media ${q} {\n  :root {\n${theme.widths[k].map((l) => `  ${l}`).join('\n')}\n  }\n}`);
  const ours = [`:root {\n${theme.lines.join('\n')}\n}`, ...atWidth, motion.css].join('\n');
  // A token we override in both modes is defined by the theme below; carrying Spectrum's value too
  // would ship a dead declaration and whatever it leans on (default-font-family would bring back
  // the Spectrum variable font's name).
  const replaced = new Set(json(join(PKG, 'tokens/theme.json')).overrides.filter((o) => !o.mode).map((o) => `--swc-${o.name}`));
  const reached = new Set([...ours.matchAll(/var\(\s*(--swc-[a-z0-9_-]+)/g)].map((m) => m[1]).filter((t) => !replaced.has(t)));
  const base = subsetCss(SYSTEMS.spectrum.tokens().files, reached).css.split('\n/* Colours')[0].trim();
  const css = [
    '/* Generated by acom/scripts/build-tokens.mjs. Do not edit; change tokens/*.json. */',
    '/* For Milo: Spectrum 2 tokens are --s2-*, as the pipeline\'s Milo atoms read them. Load after each atom\'s tokens.css. */',
    `/* The ${reached.size} Spectrum tokens ours point at, and what they lean on. */`,
    base,
    '/* Theme: adobe.com values in Spectrum 2 slots, and tokens of our own (--acom-*). */',
    ours.replaceAll('--swc-', '--s2-'),
    '',
  ].join('\n');
  const size = (s) => ({ bytes: Buffer.byteLength(s), gzip: gzipSync(s).length });
  const report = {
    refused,
    review: [...theme.review.map((f) => `theme: ${f.check}: ${f.what}`), ...motion.notes, ...(waiting.length ? [`semantic tokens no block reads yet (waiting for their block): ${waiting.join(", ")}`] : [])],
    counts: { themeLines: theme.lines.length, motionRecipes: json(join(PKG, 'tokens/motion.json')).recipes.length, spectrumTokens: spectrum.size },
    size: { ours: size(css), spectrumTokensCss: size(spectrumCss) },
  };
  return { css, report };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { css, report } = build();
  guard(['milo/tokens.css'], { script: 'build-tokens' });
  mkdirSync(join(PKG, 'milo'), { recursive: true });
  mkdirSync(join(PKG, 'generated/reports'), { recursive: true });
  writeFileSync(join(PKG, 'milo/tokens.css'), css);
  record(['milo/tokens.css']);
  writeFileSync(join(PKG, 'generated/reports/tokens.report.json'), JSON.stringify(report, null, 2) + '\n');
  const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
  console.log(`milo/tokens.css: ${report.counts.themeLines} theme tokens, ${report.counts.motionRecipes} motion recipes, ${kb(report.size.ours.bytes)} (${kb(report.size.ours.gzip)} gzip)`);
  console.log(`Spectrum's tokens.css, for scale: ${kb(report.size.spectrumTokensCss.bytes)} (${kb(report.size.spectrumTokensCss.gzip)} gzip)`);
  for (const r of report.review) console.log(`  review  ${r}`);
  for (const r of report.refused) console.log(`  REFUSED ${r}`);
  if (report.refused.length) process.exit(1);
  console.log('Nothing refused.');
}

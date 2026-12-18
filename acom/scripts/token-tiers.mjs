// Three tiers for every token adobe.com ships: primitive, semantic, component.
//
// Spectrum's tiers are read from its own token source (@adobe/spectrum-tokens/src), never decided
// here:
//   component  the token names a component (its "component" field), e.g. button-*, progress-bar-*
//   semantic   it points at another token ({blue-900}), in one value or in every light/dark/scale set
//   primitive  it holds a raw value (8px, rgb(…), 700)
// Spectrum skips the semantic tier for spacing and type sizes by design: its components use
// spacing-100 or font-size-200 (primitives) directly. We follow Spectrum there, so primitives are
// allowed for size and space; color must go through a semantic token.
//
// Ours (tokens/theme.json newTokens) carry their tier explicitly: "semantic" (a role adobe.com
// names, like a type role) or "component" with "part" (the atom or block that owns it).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(PKG, 'source/s2/node_modules/@adobe/spectrum-tokens/src');
export const RANK = { primitive: 0, semantic: 1, component: 2 };

const isAlias = (v) => typeof v === 'string' && /^\{[^}]+\}$/.test(v.trim());
const allAliases = (t) => {
  if (t.value !== undefined) return isAlias(t.value);
  if (t.sets) return Object.values(t.sets).every((s) => allAliases(s));
  return false;
};

/** name (without --swc-) -> { tier, file, component } for every token in Spectrum's source. */
export function spectrumTiers(dir = SRC) {
  const map = new Map();
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const doc = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    for (const [name, t] of Object.entries(doc)) {
      const tier = t.component ? 'component' : allAliases(t) ? 'semantic' : 'primitive';
      map.set(name, { tier, file: f, component: t.component ?? null });
    }
  }
  // Tokens the web components ship that the token source doesn't have (their animation timings,
  // the button's pill corners in tokens.layer.css, a font stack). Tiered the same way, from the CSS.
  const cssDir = join(PKG, 'source/s2/tokens');
  for (const f of readdirSync(cssDir).filter((x) => x.endsWith('.css'))) {
    const css = readFileSync(join(cssDir, f), 'utf8');
    for (const m of css.matchAll(/(--swc-([a-z0-9-]+))\s*:\s*([^;]+);/g)) {
      const name = m[2];
      if (map.has(name) || name.startsWith('theme-')) continue;
      const tier = f === 'tokens.layer.css' ? 'component' : /^var\(--swc-[a-z0-9-]+\)$/.test(m[3].trim()) ? 'semantic' : 'primitive';
      map.set(name, { tier, file: `@adobe/spectrum-wc ${f}`, component: null });
    }
  }
  return map;
}

/** Is this token a color? Read from Spectrum's schema name, or from the value for ours. */
export function spectrumKinds(dir = SRC) {
  const kinds = new Map();
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const doc = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    for (const [name, t] of Object.entries(doc)) {
      const schema = t.$schema ?? Object.values(t.sets ?? {})[0]?.$schema ?? '';
      kinds.set(name, /color/.test(schema) || /^color-/.test(f) || /color-palette/.test(f) ? 'color' : 'other');
    }
  }
  return kinds;
}

/**
 * Check our tokens: each has a tier (and a part when it is a component token), and none points
 * up a tier. A semantic token may point at a primitive or a semantic token; a component token at
 * anything below or beside it, but a component token of another part only if that part is shared
 * (an atom). Spectrum's own tokens are not judged: they are Adobe's.
 */
export function checkOurTiers(theme, spectrum, { atoms = [] } = {}) {
  const refused = [];
  const ours = new Map((theme.newTokens ?? []).map((t) => [t.name, t]));
  const tierOf = (ref) => {
    if (ref.startsWith('acom:')) return ours.get(ref.slice(5))?.tier ?? null;
    return spectrum.get(ref)?.tier ?? null;
  };
  for (const t of theme.newTokens ?? []) {
    if (!['primitive', 'semantic', 'component'].includes(t.tier)) { refused.push(`${t.name}: tier must be primitive, semantic or component`); continue; }
    if (t.tier === 'primitive' && t.ref != null) refused.push(`${t.name}: a primitive holds a value; one that points at another token is semantic or component`);
    if (t.tier === 'component' && !t.part) refused.push(`${t.name}: a component token names its part`);
    if (t.tier === 'semantic' && t.part) refused.push(`${t.name}: a semantic token belongs to no single part`);
    if (t.ref == null) continue;
    const target = tierOf(t.ref);
    if (target == null) { refused.push(`${t.name}: points at ${t.ref}, whose tier is unknown`); continue; }
    if (RANK[target] > RANK[t.tier]) refused.push(`${t.name} (${t.tier}) points up at ${t.ref} (${target})`);
    if (t.tier === 'component' && target === 'component' && t.ref.startsWith('acom:')) {
      const other = ours.get(t.ref.slice(5));
      if (other.part !== t.part && !atoms.includes(other.part)) refused.push(`${t.name} (${t.part}) borrows ${t.ref}, a component token of ${other.part}`);
    }
  }
  return refused;
}

/** Every custom property a stylesheet defines, with how many times. */
export function definitions(css) {
  const counts = new Map();
  const flat = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of flat.matchAll(/(?:^|[{;\s])(--[a-zA-Z0-9_-]+)\s*:/g)) counts.set(m[1], (counts.get(m[1]) ?? 0) + 1);
  return counts;
}

/** Names defined in more than one of the files a page loads: the repeats the shared layer forbids. */
export function repeats(files) {
  const where = new Map();
  for (const [file, css] of Object.entries(files)) for (const name of definitions(css).keys()) where.set(name, [...(where.get(name) ?? []), file]);
  return [...where].filter(([, fs]) => fs.length > 1).map(([name, fs]) => ({ name, files: fs }));
}

const norm = (v) => String(v).toLowerCase().replace(/\s+/g, '').replace(/^rgba\(/, 'rgb(');
const pairOf = (raw) => {
  const m = /^light-dark\(([\s\S]+)\)$/.exec(raw.trim());
  if (!m) return null;
  let depth = 0;
  for (let i = 0; i < m[1].length; i++) {
    const ch = m[1][i];
    if (ch === '(') depth++; else if (ch === ')') depth--; else if (ch === ',' && depth === 0) return [m[1].slice(0, i), m[1].slice(i + 1)].map(norm);
  }
  return null;
};

/**
 * Our values that Spectrum's shipped CSS already has under a name of its own: a whole value, or
 * the same light and dark pair. Compared against what ships (@adobe/spectrum-wc), not the token
 * source, because the two are different releases and differ in places.
 */
export function valueRepeats(theme, shipped) {
  const single = new Map(), pairs = new Map();
  // A number only repeats a Spectrum token of the same kind: 56px is no repeat of bar-panel-width.
  // Colors compare against every color; type sizes against the type scale; space against spacing.
  const kindOfOurs = (n) => (/(^type-.*-size|title-size)/.test(n) ? 'font-size' : /(^type-.*-line|title-line)/.test(n) ? 'line-height' : /(gap|pad|clearance|controls-bottom)/.test(n) ? 'spacing' : 'other');
  const kindOfSpectrum = (n) => (/^font-size-\d+$/.test(n) ? 'font-size' : /^line-height-font-size-\d+$/.test(n) ? 'line-height' : /^spacing-\d+$/.test(n) ? 'spacing' : 'other');
  const isColor = (v) => /^(rgb|#|light-dark\(\s*(rgb|#))/.test(String(v).trim());
  for (const [name, raw0] of shipped) {
    const raw = /var\(--swc-theme--sizeM\s*,\s*([^)]+)\)/.exec(raw0)?.[1] ?? raw0;
    if (/var\(/.test(raw)) continue;
    const kind = isColor(raw) ? 'color' : kindOfSpectrum(name.slice(6));
    if (kind === 'other') continue;
    const pair = pairOf(raw);
    if (pair) { const k = pair.join('|'); if (!pairs.has(k)) pairs.set(k, name.slice(6)); }
    else if (!single.has(`${kind}|${norm(raw)}`)) single.set(`${kind}|${norm(raw)}`, name.slice(6));
  }
  const out = [];
  for (const t of theme.newTokens ?? []) {
    if (t.light != null && t.dark != null) { const hit = pairs.get([t.light, t.dark].map(norm).join('|')); if (hit) out.push(`${t.name}: its light and dark values are Spectrum's ${hit}; point at it`); }
    else if (t.value != null && t.ref == null) { const hit = single.get(`${isColor(t.value) ? 'color' : kindOfOurs(t.name)}|${norm(t.value)}`); if (hit) out.push(`${t.name}: ${t.value} is Spectrum's ${hit}; point at it`); }
  }
  for (const o of theme.overrides ?? []) {
    if (o.kind === 'value' && /^(rgb|#)/.test(o.value)) { const hit = single.get(`color|${norm(o.value)}`); if (hit) out.push(`override ${o.name}${o.mode ? ` (${o.mode})` : ''}: ${o.value} is Spectrum's ${hit}; alias it`); }
  }
  return out;
}

/** Component tokens nothing reads are dead; semantic ones may wait for the block that will use them. */
export function unread(theme, codeText) {
  const ours = theme.newTokens ?? [];
  const refs = new Set([...(theme.overrides ?? []), ...ours].flatMap((o) => [o.to, o.ref]).filter((v) => v?.startsWith('acom:')).map((v) => v.slice(5)));
  const read = (n) => refs.has(n) || new RegExp(`--acom-${n.replace(/[-]/g, '\\-')}(?![\\w-])`).test(codeText);
  return {
    dead: ours.filter((t) => t.tier !== 'semantic' && !read(t.name)).map((t) => t.name),
    waiting: ours.filter((t) => t.tier === 'semantic' && !read(t.name)).map((t) => t.name),
  };
}

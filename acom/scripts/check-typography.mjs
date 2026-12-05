#!/usr/bin/env node
// Hold adobe.com's type roles to the design. For each role in contracts/acom/typography/
// typography.defs.json, resolve its --acom-type-* tokens through tokens/theme.json and Spectrum 2's
// tokens to plain values, then compare them with every place the design uses that role's text style
// (typography.figma.evidence.json). Exit 1 when a role differs from the design.
//
// Also reports, without failing: text styles the design uses that no role claims (the defs' drift
// list says what we do about each).
//   node scripts/check-typography.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSpectrum } from './build-tokens.mjs';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const json = (p) => JSON.parse(readFileSync(join(PKG, p), 'utf8'));

/** Resolve one of our tokens to its final value, following refs, our overrides and Spectrum's vars. */
export function resolver(theme, spectrum) {
  const ours = new Map((theme.newTokens ?? []).map((t) => [t.name, t]));
  const overridden = new Map((theme.overrides ?? []).filter((o) => !o.mode && o.kind !== 'alias').map((o) => [o.name, o.value]));
  const swc = (name, depth = 0) => {
    if (depth > 10) return null;
    const raw = overridden.get(name) ?? spectrum.get(`--swc-${name}`);
    return raw == null ? null : expand(raw, depth + 1);
  };
  // Spectrum writes a scaled value once per scale: var(--swc-theme--sizeM, 20px) var(--swc-theme--sizeL, 24px).
  // adobe.com runs Spectrum's medium (desktop) scale, so the sizeM value is the one that applies.
  const expand = (raw, depth) => {
    const scaled = /var\(--swc-theme--sizeM\s*,\s*([^)]+)\)/.exec(raw);
    if (scaled) return scaled[1].trim();
    const m = /^var\(--swc-([a-z0-9_-]+)(?:\s*,\s*(.+))?\)$/.exec(raw.trim());
    if (!m) return raw.trim();
    return swc(m[1], depth) ?? (m[2] != null ? expand(m[2], depth) : null);
  };
  const acom = (name, depth = 0) => {
    const t = ours.get(name);
    if (!t || depth > 10) return null;
    if (t.ref == null) return t.value;
    return t.ref.startsWith('acom:') ? acom(t.ref.slice(5), depth + 1) : swc(t.ref);
  };
  return acom;
}

const px = (v) => (v == null ? null : Number(String(v).replace(/px$/, '')));
const firstFamily = (stack) => (stack == null ? null : stack.split(',')[0].trim().replace(/^["']|["']$/g, ''));

/** Compare every role with the evidence. Pure: returns refusals, matches and unclaimed styles. */
export function checkTypography(defs, evidence, resolve) {
  const refused = [], matched = [], unclaimed = [];
  const byStyle = new Map(Object.entries(defs.roles).map(([role, r]) => [r.figmaStyle, role]));
  for (const [role, r] of Object.entries(defs.roles)) {
    for (const [prop, token] of Object.entries(r.tokens)) if (resolve(token) == null) refused.push(`${role}: token ${token} does not resolve`);
  }
  for (const [section, widths] of Object.entries(evidence.sections)) {
    for (const [width, frame] of Object.entries(widths)) {
      for (const s of frame.styles) {
        const role = byStyle.get(s.style);
        if (!role) { unclaimed.push(`${section} ${width}: ${s.style} (${s.size}/${s.line}, ${s.tracking}) on ${s.nodes.length} layer(s), e.g. "${s.samples[0]}"`); continue; }
        const t = defs.roles[role].tokens;
        const ours = {
          family: firstFamily(resolve(t.family)),
          weight: px(resolve(t.weight)),
          size: px(resolve(t.size)),
          line: px(resolve(t.line)),
          tracking: t.tracking ? px(resolve(t.tracking)) : 0,
        };
        const where = `${section} ${width} ${role}`;
        // A value we cannot read is a refusal, never a match.
        const off = Object.entries(ours).filter(([k, v]) => (typeof v === 'number' ? !Number.isFinite(v) || Math.abs(v - s[k]) > 0.01 : v !== s[k]));
        if (off.length) refused.push(`${where}: ${off.map(([k, v]) => `${k} is ${v}, the design is ${s[k]}`).join('; ')}`);
        else matched.push(where);
      }
    }
  }
  return { refused, matched, unclaimed };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const defs = json('contracts/acom/typography/typography.defs.json');
  const evidence = json(`contracts/acom/typography/${defs.evidence}`);
  const theme = json('tokens/theme.json');
  const dir = join(PKG, 'source/s2/tokens');
  const spectrum = readSpectrum(readdirSync(dir).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(dir, f), 'utf8')).join('\n'));
  const { refused, matched, unclaimed } = checkTypography(defs, evidence, resolver(theme, spectrum));
  console.log(`Type roles: ${Object.keys(defs.roles).length}. Matches the design in ${matched.length} places.`);
  for (const u of unclaimed) console.log(`  NOT A ROLE ${u}`);
  for (const r of refused) console.log(`  REFUSED ${r}`);
  console.log(refused.length ? `${refused.length} refused.` : 'Every role matches the design.');
  process.exit(refused.length ? 1 : 0);
}

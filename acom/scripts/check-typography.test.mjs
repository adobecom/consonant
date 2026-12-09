import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { checkTypography, resolver } from './check-typography.mjs';
import { readSpectrum } from './build-tokens.mjs';

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const defs = read('contracts/acom/typography/typography.defs.json');
const evidence = read('contracts/acom/typography/typography.figma.evidence.json');
const theme = read('tokens/theme.json');
const dir = new URL('../source/s2/tokens/', import.meta.url);
const spectrum = readSpectrum(readdirSync(dir).filter((f) => f.endsWith('.css')).map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n'));

test('every type role matches the design wherever the design uses it', () => {
  const r = checkTypography(defs, evidence, resolver(theme, spectrum));
  assert.deepEqual(r.refused, []);
  assert.ok(r.matched.length > 0);
});

test('role tokens resolve through our overrides and Spectrum to plain values', () => {
  const resolve = resolver(theme, spectrum);
  assert.equal(resolve('type-body-lg-size'), '20px');
  assert.equal(resolve('type-label-weight'), '700');
  assert.match(resolve('type-eyebrow-family'), /^"Adobe Clean"/);
  assert.match(resolve('type-heading-2-family'), /^"Adobe Clean Display"/);
});

test('a role that drifts from the design is refused, naming the value', () => {
  const bent = structuredClone(theme);
  bent.newTokens.find((t) => t.name === 'type-body-md-size').ref = 'font-size-300';
  const r = checkTypography(defs, evidence, resolver(bent, spectrum));
  assert.ok(r.refused.some((x) => /body-md: size is 18, the design is 16/.test(x)));
});

test('styles no role claims are reported, not refused', () => {
  const r = checkTypography(defs, evidence, resolver(theme, spectrum));
  assert.ok(r.unclaimed.some((x) => x.includes('s2c/typography/body-sm')));
});

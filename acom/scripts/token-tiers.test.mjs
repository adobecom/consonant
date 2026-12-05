import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spectrumTiers, checkOurTiers, valueRepeats, unread, repeats } from './token-tiers.mjs';
import { readSpectrum } from './build-tokens.mjs';

const theme = JSON.parse(readFileSync(new URL('../tokens/theme.json', import.meta.url), 'utf8'));
const tiers = spectrumTiers();
const shipped = readSpectrum(['primitives', 'semantic', 'layer'].map((f) => readFileSync(new URL(`../source/s2/tokens/tokens.${f}.css`, import.meta.url), 'utf8')).join('\n'));
const atoms = ['button', 'action-button', 'progress-bar', 'product-lockup'];

test("Spectrum's tiers come from its own source", () => {
  assert.equal(tiers.get('blue-900').tier, 'primitive');
  assert.equal(tiers.get('accent-color-900').tier, 'semantic');
  assert.equal(tiers.get('progress-bar-thickness-medium').tier, 'component');
  assert.equal(tiers.get('button-corner-radius-m').tier, 'component'); // tokens.layer.css
});

test('our theme passes: every token tiered, nothing points up, no repeats', () => {
  assert.deepEqual(checkOurTiers(theme, tiers, { atoms }), []);
  assert.deepEqual(valueRepeats(theme, shipped), []);
});

test('a semantic token pointing at a component token is refused', () => {
  const t = { newTokens: [{ name: 'x', tier: 'semantic', ref: 'progress-bar-thickness-medium' }] };
  assert.match(checkOurTiers(t, tiers).join(), /points up/);
});

test("a component token borrowing another block's component token is refused; an atom's is allowed", () => {
  const t = { newTokens: [
    { name: 'a', tier: 'component', part: 'router-marquee', value: '1px' },
    { name: 'b', tier: 'component', part: 'news', ref: 'acom:a' },
    { name: 'c', tier: 'component', part: 'button', value: '2px' },
    { name: 'd', tier: 'component', part: 'news', ref: 'acom:c' },
  ] };
  const r = checkOurTiers(t, tiers, { atoms });
  assert.equal(r.length, 1);
  assert.match(r[0], /b \(news\) borrows acom:a/);
});

test("a color or a spacing Spectrum already ships is a repeat; a number of another kind isn't", () => {
  const t = { newTokens: [
    { name: 'glass', tier: 'component', part: 'x', light: 'rgba(0, 0, 0, 0.64)', dark: 'rgba(255, 255, 255, 0.64)' },
    { name: 'card-gap', tier: 'component', part: 'x', value: '24px' },
    { name: 'type-hero-size', tier: 'semantic', value: '56px' },
  ] };
  const r = valueRepeats(t, shipped);
  assert.ok(r.some((x) => /glass: .*transparent-neutral-800/.test(x)));
  assert.ok(r.some((x) => /card-gap: 24px is Spectrum's spacing-400/.test(x)));
  assert.ok(!r.some((x) => x.startsWith('type-hero-size')));
});

test('an unread component token is dead; an unread semantic one is waiting', () => {
  const t = { newTokens: [{ name: 'p', tier: 'component', part: 'x', value: '1px' }, { name: 'q', tier: 'semantic', value: '2px' }, { name: 'r', tier: 'component', part: 'x', value: '3px' }] };
  assert.deepEqual(unread(t, '.a { gap: var(--acom-r); }'), { dead: ['p'], waiting: ['q'] });
});

test('a name defined in two files a page loads is a repeat', () => {
  assert.deepEqual(repeats({ 'shared.css': ':root{--a:1px;--b:2px}', 'block.css': ':root{--b:2px;--c:3px}' }), [{ name: '--b', files: ['shared.css', 'block.css'] }]);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { overridesCss, tokenVar, build } from './build-atoms.mjs';

const defs = { props: [{ name: 'size', enum: ['s', 'm', 'l'] }], anatomy: { root: { parts: { track: { parts: { fill: {} } } } } } };
const ctx = { defs, atomTokens: new Set(['--s2-gray-100']), ourTokens: new Set(['--acom-red']) };
const one = (override) => overridesCss({ atom: 'spectrum.x', class: 's2a-x', overrides: [{ name: 'l', ...override }] }, ctx);

test('the real atoms build with nothing refused', () => {
  for (const r of build()) assert.deepEqual(r.refused, [], r.slug);
});

test('token references', () => {
  assert.equal(tokenVar('{s2.gray.100}'), '--s2-gray-100');
  assert.equal(tokenVar('{acom.media-control-blur}'), '--acom-media-control-blur');
  assert.equal(tokenVar('#fff'), null);
});

test('refusals', () => {
  const r = (override) => one(override).refused.join(' | ');
  assert.match(r({ props: { size: 'xxl' } }), /not one of/);
  assert.match(r({ props: { tone: 'x' } }), /not a prop/);
  assert.match(r({ set: { default: { color: '{acom.missing}' } } }), /doesn't define/);
  assert.match(r({ set: { default: { color: 'red' } } }), /neither a token/);
  assert.match(r({ set: { default: { width: 'raw:40px' } } }), /no reason/);
  assert.match(r({ set: { default: { transition: 'raw:all 1s' } } }), /motion comes from/);
  assert.match(r({ parts: { nope: { default: { color: '{acom.red}' } } } }), /not a part/);
  assert.match(r({ set: { pressed: { color: '{acom.red}' } } }), /unknown state/);
});

test('a nested part and a right-to-left rule', () => {
  const { rules, refused } = one({ parts: { fill: { default: { color: '{acom.red}' }, rtl: { color: '{acom.red}' } } } });
  assert.deepEqual(refused, []);
  assert.ok(rules.some((x) => x.startsWith('.s2a-x[data-treatment="l"] .fill {')));
  assert.ok(rules.some((x) => x.startsWith('.s2a-x[data-treatment="l"]:dir(rtl) .fill {')));
});

test('a Spectrum token the atom does not carry is brought along', () => {
  assert.deepEqual([...one({ set: { default: { 'border-radius': '{s2.corner.radius.full}' } } }).reachedS2], ['--swc-corner-radius-full']);
});

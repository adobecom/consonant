import { test } from 'node:test';
import assert from 'node:assert/strict';
import { themeLines, motionCss, build } from './build-tokens.mjs';

const spectrum = new Map([
  ['--swc-gray-1000', 'light-dark(rgb(0, 0, 0), rgb(255, 255, 255))'],
  ['--swc-accent-background-color-default', 'light-dark(var(--swc-accent-color-900), var(--swc-accent-color-800))'],
  ['--swc-animation-duration-600', '300ms'],
]);
const recipe = (over = {}) => ({ name: 'r', params: {}, animates: ['transform'], keyframes: { from: { transform: 'none' }, to: { transform: 'none' } }, timeline: 'view()', range: 'entry 0% entry 100%', easing: 'motion-easing-x', reducedMotion: 'none', ...over });
const motion = (recipes, extra = {}) => ({ prefix: 'acom', durations: [], easings: [{ name: 'motion-easing-x', value: 'linear', reason: 'test' }], recipes, ...extra });

test('the real tokens build with nothing refused', () => {
  const { report } = build();
  assert.deepEqual(report.refused, []);
});

test('a mode-only override keeps Spectrum\'s value for the other mode', () => {
  const { lines } = themeLines({ overrides: [{ kind: 'value', name: 'accent-background-color-default', mode: 'dark', value: 'red', reason: 'x' }] }, spectrum);
  assert.ok(lines.includes('  --swc-accent-background-color-default: light-dark(var(--swc-accent-color-900), red);'));
});

test('ours are --acom-*, overrides keep Spectrum names', () => {
  const { lines } = themeLines({ newTokens: [{ name: 'hover', value: 'red', reason: 'x' }], overrides: [{ kind: 'alias', name: 'gray-1000', to: 'acom:hover', reason: 'x' }] }, spectrum);
  assert.deepEqual(lines, ['  --acom-hover: red;', '  --swc-gray-1000: var(--acom-hover);']);
});

test('theme refusals', () => {
  const r = (theme) => themeLines(theme, spectrum).refused;
  assert.match(r({ overrides: [{ kind: 'value', name: 'not-shipped', value: '1px', reason: 'x' }] })[0], /does not ship/);
  assert.match(r({ overrides: [{ kind: 'alias', name: 'gray-1000', to: 'nowhere', reason: 'x' }] })[0], /aliases unknown/);
  assert.match(r({ newTokens: [{ name: 'acom-x', value: '#000', reason: 'x' }] })[0], /repeats a prefix/);
  assert.match(r({ overrides: [{ kind: 'alias', name: 'gray-1000', to: 'acom:missing', reason: 'x' }] })[0], /aliases unknown/);
  assert.match(r({ overrides: [{ kind: 'value', name: 'gray-1000', value: '#000' }] })[0], /no reason/);
});

test('a recipe that animates layout is refused', () => {
  const { refused } = motionCss(motion([recipe({ animates: ['margin-left'], keyframes: { from: { 'margin-left': '0' }, to: { 'margin-left': '10px' } } })]), spectrum);
  assert.ok(refused.some((m) => /margin-left, which redoes layout/.test(m)));
});

test('keyframes may only change what the recipe declares', () => {
  const { refused } = motionCss(motion([recipe({ keyframes: { from: { width: '0' }, to: { transform: 'none' } } })]), spectrum);
  assert.ok(refused.some((m) => /keyframes change width/.test(m)));
});

test('a recipe must say what reduced motion does, and use a motion token', () => {
  const { refused } = motionCss(motion([recipe({ reducedMotion: undefined, easing: 'ease' })]), spectrum);
  assert.ok(refused.some((m) => /reduced motion/.test(m)));
  assert.ok(refused.some((m) => /not a motion token/.test(m)));
});

test('a motion token aliasing something Spectrum lacks is refused', () => {
  const { refused } = motionCss(motion([], { durations: [{ name: 'd', alias: 'animation-duration-123', reason: 'x' }] }), spectrum);
  assert.match(refused[0], /does not ship/);
});

test('animating a paint-only property is allowed but reported', () => {
  const { refused, notes } = motionCss(motion([recipe({ animates: ['filter'], keyframes: { from: { filter: 'none' }, to: { filter: 'none' } } })]), spectrum);
  assert.deepEqual(refused, []);
  assert.match(notes[0], /repaints/);
});

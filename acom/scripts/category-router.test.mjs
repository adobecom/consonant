import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitAlt } from '../src/blocks/category-router/category-router.js';
import { sharedSheet } from './build-blocks.mjs';

test('the video URL in a poster alt is split off and never kept as text', () => {
  assert.deepEqual(splitAlt('https://a.test/v/x.mp4 | A woman runner'), { video: 'https://a.test/v/x.mp4', text: 'A woman runner' });
  assert.deepEqual(splitAlt('A plain description'), { video: null, text: 'A plain description' });
  assert.deepEqual(splitAlt(''), { video: null, text: '' });
});

test('the shared sheet keeps each rule once and refuses one name with two values', () => {
  const a = ':root {\n  --x: 1px;\n}\n.a { color: red; }';
  const b = ':root {\n  --x: 1px;\n}\n.a { color: red; }\n.b { color: blue; }';
  const ok = sharedSheet([a, b]);
  assert.equal(ok.refused.length, 0);
  assert.equal(ok.css.match(/\.a \{/g).length, 1);
  const bad = sharedSheet([a, ':root {\n  --x: 2px;\n}']);
  assert.match(bad.refused[0], /--x is 1px .* and 2px/);
});

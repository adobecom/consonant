import { test } from 'node:test';
import assert from 'node:assert/strict';
import { altVideo } from '../src/blocks/category-router/category-router.js';
import { sharedSheet } from './build-blocks.mjs';

test('the video URL in a poster alt is split off and never kept as text', () => {
  assert.equal(altVideo('https://a.test/v/x.mp4 | A woman runner'), 'https://a.test/v/x.mp4');
  assert.equal(altVideo(' https://a.test/v/x.mp4?w=1 | A | B'), 'https://a.test/v/x.mp4?w=1');
  assert.equal(altVideo('https://a.test/v/x.mp4'), 'https://a.test/v/x.mp4');
  assert.equal(altVideo('A plain description'), null);
  assert.equal(altVideo('A runner | https://a.test/v/x.mp4'), null);
  assert.equal(altVideo(''), null);
  assert.equal(altVideo(undefined), null);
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

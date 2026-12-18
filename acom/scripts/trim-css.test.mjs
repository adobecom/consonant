import test from 'node:test';
import assert from 'node:assert/strict';
import { trim, parse, decls } from './trim-css.mjs';

const keep = (...names) => (t) => names.includes(t);

test('a selector that needs a class the block never sets is dropped, its neighbors stay', () => {
  const { css, dropped } = trim([{ css: '.b { color: red; } .b.xl, .b.l { gap: 1px; } .b.xl:hover { gap: 2px; }', keep: keep('.b', '.l') }]);
  assert.match(css, /\.b\.l \{/);
  assert.doesNotMatch(css, /xl/);
  assert.deepEqual([dropped.selectors, dropped.rules], [2, 1]);
});

test('a custom property stays only when something reads it, down a chain', () => {
  const { css } = trim([{ css: ':root { --a: var(--b); --b: 1px; --c: 2px; --d: var(--c); } .b { gap: var(--a); }', keep: keep('.b') }]);
  assert.match(css, /--a: var\(--b\)/); assert.match(css, /--b: 1px/);
  assert.doesNotMatch(css, /--c|--d/);
});

test('a property only a dropped rule read goes with it; one JavaScript reads stays', () => {
  const { css } = trim([{ css: ':root { --x: 1px; --js: 2px; } .b.xl { gap: var(--x); } .b { color: red; }', keep: keep('.b') }], { roots: ['--js'] });
  assert.doesNotMatch(css, /--x/); assert.match(css, /--js: 2px/);
});

test('media and supports blocks are trimmed inside, and go when empty', () => {
  const { css } = trim([{ css: '@media (width > 1px) { .b.xl { gap: 1px; } .b { gap: 2px; } } @supports (x: y) { .gone { gap: 1px; } }', keep: keep('.b') }]);
  assert.match(css, /@media \(width > 1px\) \{\n  \.b \{/);
  assert.doesNotMatch(css, /@supports|xl/);
});

test('keyframes and values with semicolons inside brackets survive whole', () => {
  const { css } = trim([{ css: '@keyframes k { from { opacity: 0; } to { opacity: 1; } } .b { background: url("a;b.svg"); animation: k 1s; }', keep: keep('.b') }]);
  assert.match(css, /@keyframes k/); assert.match(css, /url\("a;b\.svg"\)/);
  assert.equal(decls('a: light-dark( var(--x), var(--y) ); b: 1').length, 2);
  assert.equal(parse('@import "x"; .a { b: c; }').length, 1);
});

test('later :root blocks fold into the first, and the later value wins', () => {
  const { css } = trim([{ css: ':root { --a: 1px; } .b { gap: var(--a); } :root { --a: 2px; }', keep: keep('.b') }]);
  assert.equal(css.match(/:root/g).length, 1);
  assert.match(css, /--a: 2px/); assert.doesNotMatch(css, /--a: 1px/);
});

test('a token read only inside keyframes stays', () => {
  const { css } = trim([{ css: ':root { --k: 60px; --gone: 1px; } @keyframes k { from { transform: translateX(var(--k)); } }', keep: keep() }]);
  assert.match(css, /--k: 60px/); assert.doesNotMatch(css, /--gone/);
});

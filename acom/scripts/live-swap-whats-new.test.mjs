// The live swap's What's New is a drop-in (C2-6): Milo's base-card files are answered with ours,
// the page's content is never rewritten.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WN_FILES, WN_JS } from '../scorecard/live-swap.mjs';

test('only Milo\'s base-card files are swapped for ours', () => {
  assert.ok(WN_FILES.test('https://www.adobe.com/libs/c2/blocks/base-card/base-card.js'));
  assert.ok(WN_FILES.test('https://www.adobe.com/libs/c2/blocks/base-card/base-card.css?v=1'));
  assert.ok(!WN_FILES.test('https://www.adobe.com/libs/c2/blocks/rich-content/rich-content.js'));
  assert.ok(!WN_FILES.test('https://www.adobe.com/blocks/acom-whats-new/acom-whats-new.js'));
});

test('the swapped script has one default export, which marks the block as ours and builds the card', () => {
  assert.equal(WN_JS.match(/export default/g).length, 1);
  assert.match(WN_JS, /export default function __acomInit\(el\) \{ el\.classList\.add\('acom-whats-new'\); return \w+\(el\); \}/);
});

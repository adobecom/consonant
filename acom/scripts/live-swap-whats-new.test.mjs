import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withWhatsNew } from '../scorecard/live-swap.mjs';

const live = readFileSync(new URL('../src/blocks/whats-new/fixtures/live-fragment.plain.html', import.meta.url), 'utf8');

test('live swap: the live fragment becomes one What\'s New block, authored as ours', () => {
  const out = withWhatsNew(live);
  assert.equal((out.match(/class="acom-whats-new"/g) ?? []).length, 1);
  assert.doesNotMatch(out, /rich-content|base-card|parallax|Three-up/i);
  assert.equal((out.match(/class="section-metadata"/g) ?? []).length, 1);
  assert.match(out, /spacing-3xl</);
  // Every card's copy is still there, in order.
  const titles = [...out.matchAll(/<h3 id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(titles, ['make-it-unmistakably-yours-in-firefly', 'enter-a-new-world-of-color', 'more-time-to-make-it-your-own', 'generate-on-your-own-timeline']);
  assert.equal((out.match(/<picture>/g) ?? []).length, (live.match(/<picture>/g) ?? []).length);
  // Balanced: as many opening divs as closing.
  assert.equal((out.match(/<div\b/g) ?? []).length, (out.match(/<\/div>/g) ?? []).length);
});

test('live swap: anything else is passed on unchanged', () => {
  assert.equal(withWhatsNew('<div><div class="marquee"></div></div>'), '<div><div class="marquee"></div></div>');
});

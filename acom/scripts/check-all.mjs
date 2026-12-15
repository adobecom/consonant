#!/usr/bin/env node
// Every acom check, in order, with a one-line result each. Run npm run build first.
// Storybook checks run only when Storybook answers on 6006 (npm run storybook at the repo root);
// otherwise they are listed as skipped, never as passing.
//   node scripts/check-all.mjs           all of them (about 15 minutes)
//   node scripts/check-all.mjs --fast    the ones without a browser (seconds)
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const fast = process.argv.includes('--fast');
const CHECKS = [
  // No browser: contracts, rules and their coverage, unit tests.
  ['unit tests', 'node --test scripts/*.test.mjs'],
  ['contracts derive', 'node scripts/derive-contracts.mjs --check'],
  ['composition', 'node scripts/composition.mjs'],
  ['rules have checks', 'node scripts/check-coverage.mjs'],
  ['open decisions', 'node scripts/decisions.mjs'],
  ['every built piece has a story', 'node scripts/check-stories.mjs'],
  // Browser: tokens, atoms, type, accessibility floors, motion, trim.
  ['tokens', 'node scripts/check-tokens-browser.mjs', 'browser'],
  ['atoms', 'node scripts/check-atoms-browser.mjs', 'browser'],
  ['typography', 'node scripts/check-typography.mjs', 'browser'],
  ['router marquee floor', 'node scripts/check-blocks-browser.mjs', 'browser'],
  ['a11y floors, must-keeps', 'node scripts/check-a11y.mjs', 'browser'],
  ['motion recipes', 'node scripts/check-motion.mjs', 'browser'],
  ['category router motion', 'node scripts/check-category-router-motion.mjs', 'browser'],
  ["What's New motion", 'node scripts/check-whats-new-motion.mjs', 'browser'],
  ['Social Proof motion', 'node scripts/check-social-proof-motion.mjs', 'browser'],
  ['News motion', 'node scripts/check-news-motion.mjs', 'browser'],
  ['Products motion', 'node scripts/check-products-motion.mjs', 'browser'],
  ['Category router against the design', 'node scripts/overlay-category-router.mjs', 'browser'],
  ['News against the design', 'node scripts/overlay-news.mjs', 'browser'],
  ['Products against the design', 'node scripts/overlay-products.mjs', 'browser'],
  ['Pricing bar against the design', 'node scripts/overlay-pricing.mjs', 'browser'],
  ['Milo trim', 'node scripts/check-milo-trim.mjs', 'browser'],
  // Storybook on 6006.
  ['stories in Storybook', 'node scripts/check-storybook.mjs', 'storybook'],
  ['stories hold when the shared sheet loads last', 'node scripts/check-sheet-order.mjs', 'storybook'],
  ['category router story', 'node scripts/check-category-router-storybook.mjs', 'storybook'],
  ["What's New story", 'node scripts/check-whats-new-storybook.mjs', 'storybook'],
  ['Pricing bar story', 'node scripts/check-pricing-storybook.mjs', 'storybook'],
];
const storybook = !fast && await fetch('http://localhost:6006/iframe.html').then((r) => r.ok, () => false);
let failed = 0, skipped = 0;
for (const [name, cmd, needs] of CHECKS) {
  if ((fast && needs) || (needs === 'storybook' && !storybook)) { skipped++; console.log(`skip ${name}${needs === 'storybook' ? ' (Storybook not on 6006)' : ''}`); continue; }
  const t = Date.now();
  const r = spawnSync('sh', ['-c', cmd], { cwd: PKG, encoding: 'utf8', maxBuffer: 1 << 26 });
  const out = `${r.stdout}${r.stderr}`.trim().split('\n').filter((l) => l.trim());
  const ok = r.status === 0;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(26)} ${String(Math.round((Date.now() - t) / 1000)).padStart(4)}s  ${out.at(-1)?.slice(0, 110) ?? ''}`);
  if (!ok) for (const l of out.filter((l) => /REFUS|FAIL|OFF|✖|not ok|problem|^\s+-/.test(l)).slice(0, 8)) console.log(`       ${l.trim().slice(0, 150)}`);
}
console.log(`\n${CHECKS.length - failed - skipped} passed, ${failed} failed, ${skipped} skipped.`);
process.exitCode = failed ? 1 : 0;

#!/usr/bin/env node
// Every acom check, in order, with a one-line result each. Run npm run build first.
// Storybook checks run only when Storybook answers on 6006 (npm run storybook at the repo root);
// otherwise they are listed as skipped, never as passing.
//   node scripts/check-all.mjs           all of them (about 15 minutes)
//   node scripts/check-all.mjs --fast    the ones without a browser (seconds)
//   --live      also the checks on live adobe.com (headed browser; one at a time, never in parallel)
//   --engines   also Safari's and Firefox's engines (about 6 minutes; needs npx playwright install webkit firefox)
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const fast = process.argv.includes('--fast');
const live = process.argv.includes('--live');
const engines = process.argv.includes('--engines');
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
  ['merch card floor, both outputs', 'node scripts/check-merch-card.mjs --no-timing', 'browser'],
  ['a11y floors, must-keeps', 'node scripts/check-a11y.mjs', 'browser'],
  ['motion recipes', 'node scripts/check-motion.mjs', 'browser'],
  ['category router motion', 'node scripts/check-category-router-motion.mjs', 'browser'],
  ["What's New motion", 'node scripts/check-whats-new-motion.mjs', 'browser'],
  ['Social Proof motion', 'node scripts/check-social-proof-motion.mjs', 'browser'],
  ['News motion', 'node scripts/check-news-motion.mjs', 'browser'],
  ['Products motion', 'node scripts/check-products-motion.mjs', 'browser'],
  ['Router marquee against the design', 'node scripts/overlay-router-marquee.mjs', 'browser'],
  ['Category router against the design', 'node scripts/overlay-category-router.mjs', 'browser'],
  ['News against the design', 'node scripts/overlay-news.mjs', 'browser'],
  ['Products against the design', 'node scripts/overlay-products.mjs', 'browser'],
  ['Pricing bar against the design', 'node scripts/overlay-pricing.mjs', 'browser'],
  ['Merch card against the design', 'node scripts/overlay-merch-card.mjs', 'browser'],
  ['Merch card (Lit) against the design', 'node scripts/overlay-merch-card.mjs --arm=lit', 'browser'],
  ['rich-content against the design', 'node scripts/overlay-rich-content.mjs', 'browser'],
  ['Product-page headings against the design', 'node scripts/overlay-pdp-headings.mjs', 'browser'],
  ['Tabs (CC Pro plans) against the design', 'node scripts/overlay-tabs.mjs', 'browser'],
  ['Our merch cards in the plans page (C2-63) against live', 'node scripts/overlay-plans-cards.mjs', 'browser'],
  ['Tabs motion against Milo', 'node scripts/check-tabs-motion.mjs', 'browser'],
  ['Social Proof against the design', 'node scripts/overlay-social-proof.mjs', 'browser'],
  ["What's New against the design", 'node scripts/overlay-whats-new.mjs', 'browser'],
  ['Milo trim', 'node scripts/check-milo-trim.mjs', 'browser'],
  ['Wiring parity (en-US, de, kr)', 'node scripts/check-wiring-parity.mjs', 'browser'],
  // Storybook on 6006.
  ['stories in Storybook', 'node scripts/check-storybook.mjs', 'storybook'],
  ['stories hold when the shared sheet loads last', 'node scripts/check-sheet-order.mjs', 'storybook'],
  ['category router story', 'node scripts/check-category-router-storybook.mjs', 'storybook'],
  ["What's New story", 'node scripts/check-whats-new-storybook.mjs', 'storybook'],
  ['Pricing bar story', 'node scripts/check-pricing-storybook.mjs', 'storybook'],
  // Opt-in: live adobe.com (--live), other browser engines (--engines).
  ['Pricing bar on live /pricing.html', 'node scripts/check-pricing.mjs', 'live'],
  ['Safari and Firefox engines', 'node scripts/check-browsers.mjs', 'engines'],
];
const storybook = !fast && await fetch('http://localhost:6006/iframe.html').then((r) => r.ok, () => false);
let failed = 0, skipped = 0;
for (const [name, cmd, needs] of CHECKS) {
  const why = needs === 'storybook' && !storybook ? ' (Storybook not on 6006)' : needs === 'live' && !live ? ' (--live)' : needs === 'engines' && !engines ? ' (--engines)' : null;
  if ((fast && needs) || why) { skipped++; console.log(`skip ${name}${why ?? ''}`); continue; }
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

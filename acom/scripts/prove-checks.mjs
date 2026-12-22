#!/usr/bin/env node
// Proves the checks can fail. A check that has only ever passed may be checking nothing: each case
// below plants one known-bad change in the file that check reads, runs the check, and expects a
// refusal (a non-zero exit). The file is put back afterwards, whatever happens; a run killed midway
// is put right by the next run (the backups wait in generated/prove-checks/, gitignored). What the
// check wrote meanwhile (overlay results, story pictures) is put back too. A check that crashes
// proves nothing and counts as not proven.
//
// The checks they prove are in check-all.mjs; this file does not prove they pass (check-all does).
//   node scripts/prove-checks.mjs                 every case (about 10 minutes; Storybook on 6006 for the story cases)
//   node scripts/prove-checks.mjs --only=a11y,derive
// Run npm run build first. Never run alongside check-all: both serve the same test pages.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const REPO = join(PKG, '..');
const BACKUPS = join(PKG, 'generated/prove-checks');
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');

// One planted change: a file (from the repo root), and what to do to it. `append` adds text to the
// end; `replace` swaps one exact string (refused if the string is missing, so a stale case can't
// pass by changing nothing); `create` writes a new file, removed afterwards; `edit` runs a function
// over the text.
const css = (rule) => ({ append: `\n/* prove-checks: planted */\n${rule}\n` });
const nudge = (sel) => css(`${sel} { margin-block-start: 6px !important; }`);
const milo = (slug) => `acom/milo/blocks/acom-${slug}/acom-${slug}.css`;
const built = (slug) => `acom/generated/blocks/${slug}/${slug}.css`;
// Motion off, on every element of ours: each motion check must notice its block stopped moving.
const still = css('[class*="acom-"], [class*="acom-"] * { animation: none !important; transition: none !important; }');
// One named difference moved 6px off its pin: the overlay must refuse it (overlay-pins.mjs).
const pinsOf = (slug) => `acom/src/blocks/${slug}/fixtures/overlay-pins.json`;
const shiftPin = { edit: (text) => {
  const p = JSON.parse(text);
  const w = Object.keys(p).find((k) => Object.values(p[k]).some((v) => typeof v === 'number'));
  const k = Object.keys(p[w]).find((key) => typeof p[w][key] === 'number');
  p[w][k] += 6;
  return `${JSON.stringify(p, null, 2)}\n`;
} };
const PINNED = [['router-marquee', 'overlay-router-marquee.mjs'], ['category-router', 'overlay-category-router.mjs'], ['news', 'overlay-news.mjs'], ['products', 'overlay-products.mjs'],
  ['pricing', 'overlay-pricing.mjs'], ['merch-card', 'overlay-merch-card.mjs'], ['rich-content', 'overlay-rich-content.mjs'],
  ['social-proof', 'overlay-social-proof.mjs'], ['whats-new', 'overlay-whats-new.mjs']];
const MOTION = [['motion', 'check-motion.mjs', 'router-marquee'], ['category-router-motion', 'check-category-router-motion.mjs', 'category-router'],
  ['whats-new-motion', 'check-whats-new-motion.mjs', 'whats-new'], ['social-proof-motion', 'check-social-proof-motion.mjs', 'social-proof'],
  ['news-motion', 'check-news-motion.mjs', 'news'], ['products-motion', 'check-products-motion.mjs', 'products']];

const CASES = [
  { id: 'derive', check: 'node scripts/derive-contracts.mjs --check', why: 'a contract that no longer matches its CSS',
    plant: [['acom/src/blocks/pricing/pricing.css', { replace: ['  background: var(--s2-gray-75);', '  background: var(--s2-gray-100);'] }]] },
  { id: 'coverage', check: 'node scripts/check-coverage.mjs', why: 'a rule whose check names a script that does not exist',
    plant: [['acom/contracts/acom/news/news.defs.json', { replace: ['"check": "browser: scripts/check-a11y.mjs"', '"check": "browser: scripts/no-such-check.mjs"'] }]] },
  { id: 'stories', check: 'node scripts/check-stories.mjs', why: 'a story that names a contract that does not exist',
    plant: [['apps/storybook/stories/dotcom/ProveChecks.stories.js', { create: "export default { title: 'adobe.com/Atoms/Prove checks', parameters: { contract: 'acom.does-not-exist' } };\nexport const Planted = { render: () => document.createElement('div') };\n" }]] },
  { id: 'a11y-tabs-hidden', check: 'node scripts/check-a11y.mjs --slug=tabs', why: 'tab panels not selected drawn anyway',
    plant: [[milo('tabs'), css('.acom-tabs .acom-tabs-panel[hidden] { display: block !important; }')]] },
  { id: 'a11y-tabs-fallback', check: 'node scripts/check-a11y.mjs --slug=tabs', why: "a set with no look class built by ours, not handed back to Milo's tabs",
    plant: [['acom/milo/blocks/acom-tabs/acom-tabs.js', { replace: ["return c.contains('quiet') || c.contains('radio') || c.contains('dark');", 'return true;'] }]] },
  { id: 'a11y', check: 'node scripts/check-a11y.mjs --slug=social-proof', why: 'Social Proof arrows with no name',
    plant: [['acom/milo/blocks/acom-social-proof/acom-social-proof.js', { replace: ["'Previous slide'", "''"] }]] },
  { id: 'overlay-router-marquee', check: 'node scripts/overlay-router-marquee.mjs', why: 'buttons moved 6px',
    plant: [[milo('router-marquee'), nudge('.acom-rm-ctas')]] },
  { id: 'overlay-category-router', check: 'node scripts/overlay-category-router.mjs', why: 'cards moved 6px',
    plant: [[milo('category-router'), nudge('.acom-cr-card')]] },
  { id: 'overlay-news', check: 'node scripts/overlay-news.mjs', why: 'eyebrows moved 6px',
    plant: [[milo('news'), nudge('.acom-news-eyebrow')]] },
  { id: 'overlay-products', check: 'node scripts/overlay-products.mjs', why: 'cards moved 6px',
    plant: [[milo('products'), nudge('.acom-product-card')]] },
  { id: 'overlay-pricing', check: 'node scripts/overlay-pricing.mjs', why: 'a taller search field',
    plant: [['acom/generated/blocks/pricing/pricing.css', css('.acom-search-field { block-size: 46px !important; }')]] },
  { id: 'overlay-merch-card', check: 'node scripts/overlay-merch-card.mjs', why: 'a wider app icon',
    plant: [[milo('merch-card'), css('.acom-merch-card .acom-product-lockup-icon { inline-size: 30px !important; }')]] },
  { id: 'overlay-tabs', check: 'node scripts/overlay-tabs.mjs', why: 'the tab row moved 6px',
    plant: [[milo('tabs'), nudge('.acom-tabs .s2a-radio-group, .acom-tabs .s2a-picker')]] },
  { id: 'overlay-tabs-dark', check: 'node scripts/overlay-tabs.mjs', why: "the dark set on Milo's #131313 band, not the section's black",
    plant: [[milo('tabs'), css('.acom-tabs.dark { background-color: #131313 !important; }')]] },
  { id: 'overlay-tabs-panel-covered', check: 'node scripts/overlay-tabs.mjs', why: "a panel section's background covers its cards (Milo's z-index left out)",
    plant: [[milo('tabs'), css('.acom-tabs-panel .section > .content { position: static !important; z-index: auto !important; }')]] },
  { id: 'overlay-rc-dark-fill', check: 'node scripts/overlay-tabs.mjs', why: "the heading on Milo's #131313, not the section's black",
    plant: [[milo('rich-content'), css('.rich-content.dark { background-color: #131313 !important; }')]] },
  { id: 'plans-cards-row', check: 'node scripts/overlay-plans-cards.mjs', why: 'our cards in the plans page 40 px apart (live: 8)',
    plant: [[milo('merch-card'), css('.acom-merch-card { gap: 40px !important; }')]] },
  { id: 'plans-cards-motion', check: 'node scripts/overlay-plans-cards.mjs', why: 'our cards appear at once when a tab opens (the motion only finds M@S cards)',
    plant: [[milo('tabs'), css('.acom-tabs .acom-tabs-panel.acom-tabs-entering .section .acom-merch-card-item { animation: none !important; }')]] },
  { id: 'motion-tabs', check: 'node scripts/check-tabs-motion.mjs', why: 'the cards rise together, no stagger',
    plant: [[milo('tabs'), css('.acom-tabs .acom-tabs-panel.acom-tabs-entering .section merch-card { animation-delay: 0s !important; }')]] },
  { id: 'motion-tabs-reduced', check: 'node scripts/check-tabs-motion.mjs', why: 'the cards move under reduced motion',
    plant: [[milo('tabs'), css('.acom-tabs .acom-tabs-panel .section merch-card { animation: acom-tabs-card-in 0.5s ease both !important; }')]] },
  { id: 'pin-tabs', check: 'node scripts/overlay-tabs.mjs', why: 'a named difference 6px off its pin',
    plant: [[pinsOf('tabs'), shiftPin]] },
  { id: 'overlay-pdp-headings', check: 'node scripts/overlay-pdp-headings.mjs', why: 'product-page paragraphs moved 6px',
    plant: [[milo('rich-content'), nudge('.rich-content.narrow .acom-rc-body')]] },
  { id: 'pin-pdp-headings', check: 'node scripts/overlay-pdp-headings.mjs', why: 'a named difference 6px off its pin',
    plant: [['acom/src/blocks/rich-content/fixtures/overlay-pins-pdp.json', shiftPin]] },
  { id: 'overlay-rich-content', check: 'node scripts/overlay-rich-content.mjs', why: 'headings moved 6px',
    plant: [[milo('rich-content'), nudge('.acom-rc-heading')]] },
  { id: 'overlay-social-proof', check: 'node scripts/overlay-social-proof.mjs', why: 'names moved 6px',
    plant: [[milo('social-proof'), nudge('.acom-sp-name')]] },
  { id: 'overlay-whats-new', check: 'node scripts/overlay-whats-new.mjs', why: 'cards moved 6px',
    plant: [[milo('whats-new'), nudge('.acom-wn-card')]] },
  ...PINNED.map(([slug, script]) => ({ id: `pin-${slug}`, check: `node scripts/${script}`, why: 'a named difference 6px off its pin',
    plant: [[pinsOf(slug), shiftPin]] })),
  ...MOTION.map(([id, script, slug]) => ({ id, check: `node scripts/${script}`, why: 'the block stopped moving',
    plant: [[milo(slug), still], [built(slug), still]] })),
  { id: 'milo-trim', check: 'node scripts/check-milo-trim.mjs', why: 'a rule in the shipped (trimmed) sheet that the block\'s source lacks',
    plant: [[milo('router-marquee'), css('.acom-rm-viewport { outline: 3px solid red; }')]] },
  { id: 'milo-guard', check: 'node scripts/build-tokens.mjs', why: 'a hand edit (a hotfix) to a built file, which the build would overwrite',
    plant: [['acom/milo/tokens.css', css(':root { --acom-prove-hotfix: 1; }')]] },
  { id: 'milo-guard-blocks', check: 'node scripts/build-blocks.mjs', why: 'a hand edit to a built block file, which the build would overwrite',
    plant: [[milo('news'), css('.acom-news-item { color: red; }')]] },
  { id: 'milo-libs-relative', check: 'node scripts/build-blocks.mjs', why: "Milo's helpers reached by a path relative to the block (C2-64)",
    plant: [['acom/src/blocks/tabs/tabs.js', { replace: ['`${miloLibs()}/martech/attributes.js`', '`${dir}../../../martech/attributes.js`'] }]] },
  { id: 'decisions-format', check: 'node scripts/decisions.mjs', why: 'a decision answered with no "by" (C2-67)',
    plant: [['acom/contracts/acom/rich-content/rich-content.defs.json', { replace: ['"by": "owner (Matt), Dec 17 (recorded', '"by-was": "owner (Matt), Dec 17 (recorded'] }]] },
  { id: 'wiring-kr', check: 'node scripts/check-wiring-parity.mjs', why: "Korea's free-trial rule not run on /kr (C2-65)",
    plant: [['acom/milo/styles/acom-milo-rules.js', { replace: ['shouldBlockFreeTrialLinks?.(b)', 'void b'] }]] },
  { id: 'wiring-mep', check: 'node scripts/check-wiring-parity.mjs', why: 'a block that sets its own link address, so a personalized link never shows (C2-69)',
    plant: [['acom/milo/blocks/acom-news/acom-news.js', { replace: ["link.className = 'acom-news-link';", "link.className = 'acom-news-link'; link.href = '/news.html';"] }]] },
  { id: 'wiring-labels', check: 'node scripts/check-wiring-parity.mjs', why: "the router marquee's card labels under our own prefix, so reports split (C2-70)",
    plant: [['acom/milo/blocks/acom-router-marquee/acom-router-marquee.js', { replace: ['`rm-nav-${index + 1}--', '`acom-rm-nav-${index + 1}--'] }]] },
  { id: 'wiring-events', check: 'node scripts/check-wiring-parity.mjs', why: "the router marquee's slide-seen event never sent (C2-70)",
    plant: [['acom/milo/blocks/acom-router-marquee/acom-router-marquee.js', { replace: ['a.send(`${user', 'void (`${user'] }]] },
  { id: 'storybook', check: 'node scripts/check-storybook.mjs', why: 'Social Proof arrows with no name, in the story', storybook: true,
    plant: [['acom/generated/blocks/social-proof/social-proof.js', { replace: ["'Previous slide'", "''"] }]] },
  { id: 'sheet-order', check: 'node scripts/check-sheet-order.mjs', why: "a one-class rule on an atom (the router card lockup bug of 2026-12-15)", storybook: true,
    plant: [['acom/generated/blocks/router-marquee/router-marquee.css', css('.s2a-progress-bar { max-inline-size: 120px; }')]] },
  { id: 'story-category-router', check: 'node scripts/check-category-router-storybook.mjs', why: 'the story drawn 6px off its test page', storybook: true,
    plant: [['acom/generated/blocks/category-router/category-router.css', nudge('.acom-cr-card')]] },
  { id: 'story-whats-new', check: 'node scripts/check-whats-new-storybook.mjs', why: 'the story drawn 6px off its test page', storybook: true,
    plant: [['acom/generated/blocks/whats-new/whats-new.css', nudge('.acom-wn-card')]] },
  { id: 'story-pricing', check: 'node scripts/check-pricing-storybook.mjs', why: 'the story drawn off the live page', storybook: true,
    plant: [['acom/generated/blocks/pricing/pricing.css', css('.acom-search-field { block-size: 46px !important; }')]] },
];

// Put back anything a killed run left planted.
function restoreAll() {
  if (!existsSync(BACKUPS)) return;
  for (const f of readdirSync(BACKUPS)) {
    const { file, text } = JSON.parse(readFileSync(join(BACKUPS, f), 'utf8'));
    if (text === null) rmSync(join(REPO, file), { force: true });
    else writeFileSync(join(REPO, file), text);
    rmSync(join(BACKUPS, f));
  }
}

function plant(cases) {
  mkdirSync(BACKUPS, { recursive: true });
  cases.forEach(([file, change], i) => {
    const path = join(REPO, file);
    const was = existsSync(path) ? readFileSync(path, 'utf8') : null;
    writeFileSync(join(BACKUPS, `${i}.json`), JSON.stringify({ file, text: was }));
    if (change.create) { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, change.create); return; }
    if (was === null) throw new Error(`${file} does not exist`);
    if (change.append) { writeFileSync(path, was + change.append); return; }
    if (change.edit) { writeFileSync(path, change.edit(was)); return; }
    const [from, to] = change.replace;
    if (!was.includes(from)) throw new Error(`${file} no longer contains ${JSON.stringify(from)}: update this case`);
    writeFileSync(path, was.replace(from, to));
  });
}

// What the checks write while they run (overlay results, story pictures, reports). A planted run
// would leave them holding the planted fault, so each case puts them back as they were.
const OUTPUTS = ['acom/generated/overlays', 'acom/generated/storybook', 'acom/generated/reports', 'acom/generated/blocks'];
const outputFiles = () => OUTPUTS.flatMap((d) => (existsSync(join(REPO, d)) ? readdirSync(join(REPO, d), { recursive: true }) : [])
  .map((f) => join(d, String(f))).filter((f) => /\.(json|png)$/.test(f) && (!f.startsWith('acom/generated/blocks') || f.endsWith('.overlay.json'))));
const snapshot = () => new Map(outputFiles().map((f) => [f, readFileSync(join(REPO, f))]));
function putBack(snap) {
  for (const f of outputFiles()) {
    const was = snap.get(f);
    if (!was) rmSync(join(REPO, f));
    else if (!was.equals(readFileSync(join(REPO, f)))) writeFileSync(join(REPO, f), was);
  }
}

restoreAll();
process.on('SIGINT', () => { restoreAll(); process.exit(130); });
const storybook = await fetch('http://localhost:6006/iframe.html').then((r) => r.ok, () => false);
let unproven = 0, skipped = 0;
for (const c of CASES) {
  if (only && !only.includes(c.id)) continue;
  if (c.storybook && !storybook) { skipped++; console.log(`skip   ${c.id.padEnd(24)} (Storybook not on 6006)`); continue; }
  const t = Date.now();
  let r;
  const snap = snapshot();
  try {
    plant(c.plant);
    // Storybook serves the planted file on its next request; give its watcher a moment.
    if (c.storybook) await new Promise((res) => setTimeout(res, 2500));
    r = spawnSync('sh', ['-c', c.check], { cwd: PKG, encoding: 'utf8', maxBuffer: 1 << 26 });
  } catch (e) {
    r = { status: null, stdout: '', stderr: e.message };
  } finally {
    restoreAll();
    putBack(snap);
  }
  const out = `${r.stdout}${r.stderr}`.trim().split('\n').filter((l) => l.trim());
  // A crash also exits non-zero; it proves nothing, so it counts as not proven.
  const crashed = /^\s+at |EADDRINUSE|Cannot find module|Unhandled|TimeoutError/m.test(out.join('\n'));
  const proven = r.status !== 0 && r.status !== null && !crashed;
  if (!proven) unproven++;
  const s = String(Math.round((Date.now() - t) / 1000)).padStart(4);
  console.log(`${proven ? 'proven' : 'NOT PROVEN'} ${c.id.padEnd(24)} ${s}s  planted: ${c.why}`);
  if (!proven) console.log(`       ${r.status === null ? 'could not plant: ' : crashed ? 'the check crashed: ' : 'the check passed anyway: '}${(crashed ? out.find((l) => /Error|EADDRINUSE|Cannot/.test(l)) : out.at(-1))?.slice(0, 140) ?? ''}`);
}
if (storybook) await new Promise((res) => setTimeout(res, 2500)); // let Storybook reload the restored files
console.log(`\n${unproven ? `${unproven} check(s) passed with a planted fault.` : 'Every check refused its planted fault.'}${skipped ? ` ${skipped} skipped.` : ''}`);
process.exitCode = unproven ? 1 : 0;

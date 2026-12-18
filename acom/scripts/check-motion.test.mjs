import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkFigma, readTokens, tokenValue, resolveTracks } from './check-motion.mjs';

const dir = new URL('../contracts/acom/router-marquee/', import.meta.url);
const read = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
const tokens = readTokens(readFileSync(new URL('../milo/tokens.css', import.meta.url), 'utf8'));
const contract = read('router-marquee.defs.json').motion.checks;
const checks = { ...contract, tracks: resolveTracks(contract.tracks, tokens) };
const snap = () => read('evidence/figma-motion.json');
const run = (s) => checkFigma(checks.tracks, checks.figma.layers, s);
const by = (id) => checks.tracks.find((t) => t.id === id);

test('the contract’s token names resolve to the numbers the block runs on', () => {
  const expressive = 'cubic-bezier(0.42, 0, 0, 1)';
  for (const [id, from] of [['copy-eyebrow', 60], ['copy-title', 80], ['copy-body', 100], ['copy-ctas', 120]]) {
    assert.deepEqual([by(id).from, by(id).start, by(id).duration, by(id).easing], [from, 0, 1000, expressive], id);
  }
  assert.deepEqual([by('timer').start, by('timer').duration], [0, 5000]);
  assert.match(by('timer').easing, /linear|cubic-bezier\(0, 0, 1, 1\)/);
  assert.deepEqual([by('slide-out').start, by('slide-out').duration, by('slide-out').easing, by('slide-out').to], [5000, 300, expressive, '-100%']);
});

test('a token change moves the contract with it', () => {
  const changed = new Map(tokens); changed.set('--acom-marquee-stagger-step', '30px');
  assert.equal(resolveTracks(contract.tracks, changed).find((t) => t.id === 'copy-ctas').from, 150);
});

test('a token the built tokens do not define is refused, not guessed', () => {
  assert.throws(() => resolveTracks([{ id: 'x', from: '{acom-no-such-token}' }], tokens), /names --acom-no-such-token, which the built tokens do not define/);
  assert.throws(() => tokenValue('acom-no-such-token', tokens), /do not define/);
});

test('the Figma evidence holds to the contract', () => {
  assert.deepEqual(run(snap()).filter((r) => !r.ok), []);
});

test('a timer cut short by its timeline fails (the 2-second bug)', () => {
  const s = snap(); s.tracks.find((t) => t.name === '.fill').timelineDuration = 2;
  assert.match(run(s).find((r) => r.id === 'timer').detail, /stops before 5000ms/);
});

test('a wrong distance, duration or curve fails', () => {
  const s = snap(); const t = s.tracks.find((x) => x.name === 'Headline 3');
  t.keyframes[0].value = 40; t.keyframes[1].t = 0.5; t.keyframes[1].easing = 'linear';
  const d = run(s).find((r) => r.id === 'copy-title').detail;
  assert.match(d, /from 40/); assert.match(d, /runs 500ms/); assert.match(d, /curve linear/);
});

test('a layer with no keyframes fails', () => {
  const s = snap(); s.tracks = s.tracks.filter((t) => t.name !== 'Copy');
  assert.equal(run(s).find((r) => r.id === 'slide-out').ok, false);
});

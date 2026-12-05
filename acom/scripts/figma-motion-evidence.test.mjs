import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { problems } from './figma-motion-evidence.mjs';

const read = (f) => JSON.parse(readFileSync(new URL(`../contracts/acom/router-marquee/${f}`, import.meta.url), 'utf8'));
const { layers } = read('router-marquee.defs.json').motion.checks.figma;
const snap = () => read('evidence/figma-motion.json');

test('the saved evidence has every layer the contract names', () => {
  assert.deepEqual(problems(snap(), layers), []);
});

test('evidence missing a layer, the stage or the active card is refused', () => {
  const s = snap(); s.tracks = s.tracks.filter((t) => t.name !== 'Copy'); delete s.activeCard;
  const p = problems(s, layers);
  assert.ok(p.some((x) => /slide-out/.test(x)));
  assert.ok(p.some((x) => /active card/.test(x)));
  assert.deepEqual(problems({}, {}), ['no stage', 'no active card holding the timer', 'no keyframe tracks']);
});

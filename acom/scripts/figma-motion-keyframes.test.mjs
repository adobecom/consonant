import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readTokens, resolveTracks } from './check-motion.mjs';
import { params, buildKeyframes, figmaScript } from './figma-motion-keyframes.mjs';

const { checks } = JSON.parse(readFileSync(new URL('../contracts/acom/router-marquee/router-marquee.defs.json', import.meta.url), 'utf8')).motion;
const tokens = readTokens(readFileSync(new URL('../milo/tokens.css', import.meta.url), 'utf8'));
const plan = (map = tokens) => buildKeyframes(params(resolveTracks(checks.tracks, map)), { slides: 6, W: 1440, card: 200, componentWidth: 220 });

test('the one-slide study gets the keyframes the check expects', () => {
  const { stage } = plan();
  assert.equal(stage.duration, 5.3);
  assert.deepEqual(stage.tracks.find((t) => t.role === 'copy-title').keyframes, [[0, 80, 'linear'], [1, 0, 'cubic-bezier(0.42, 0, 0, 1)']]);
  assert.deepEqual(stage.tracks.find((t) => t.role === 'slide-out').keyframes, [[5, 0, 'linear'], [5.3, -1440, 'cubic-bezier(0.42, 0, 0, 1)']]);
  assert.deepEqual(stage.component.keyframes, [[0, 1, 'linear'], [5, 220, 'cubic-bezier(0, 0, 1, 1)']]);
});

test('the six-slide loop hands over every 5 seconds and runs 30.3', () => {
  const { timeline } = plan();
  assert.equal(timeline.duration, 30.3);
  const get = (slide, role, field) => timeline.tracks.find((t) => t.slide === slide && t.role === role && t.field === field).keyframes;
  assert.deepEqual(get(2, 'slide', 'TRANSLATION_X').map((k) => k.slice(0, 2)), [[0, 1440], [5, 1440], [5.3, 0], [10, 0], [10.3, -1440]]);
  assert.deepEqual(get(3, 'copy-ctas', 'TRANSLATION_X').map((k) => k.slice(0, 2)), [[0, 120], [10, 120], [11, 0]]);
  assert.deepEqual(get(6, 'timer', 'WIDTH').map((k) => k.slice(0, 2)), [[0, 1], [25, 1], [30, 200], [30.001, 1]]);
  assert.equal(timeline.tracks.length, 6 * 8);
});

test('a token change reaches the Figma keyframes', () => {
  const slower = new Map(tokens); slower.set('--acom-motion-duration-dwell', '6000ms');
  const { timeline } = plan(slower);
  assert.equal(timeline.duration, 36.3);
  const step = new Map(tokens); step.set('--acom-marquee-stagger-step', '30px');
  assert.equal(plan(step).stage.tracks.find((t) => t.role === 'copy-ctas').keyframes[0][1], 150);
});

test('the printed script carries the plan and a dry-run switch', () => {
  const s = figmaScript(checks, resolveTracks(checks.tracks, tokens), { dryRun: true });
  assert.match(s, /"dryRun":true/);
  assert.match(s, /"copy-ctas":120/);
  assert.doesNotThrow(() => new Function(`return (async () => { ${s} })`));
});

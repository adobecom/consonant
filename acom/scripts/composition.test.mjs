import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compositionProblems, loadDefs, tree } from './composition.mjs';

const defs = (entries) => new Map(entries.map((d) => [d.id, d]));
const atom = { id: 'acom.lockup', tier: 'atom', usedBy: ['acom.card'] };
const card = { id: 'acom.card', tier: 'molecule', usedBy: ['acom.block'], composition: [{ name: 'lockup', treatment: 'contract', id: 'acom.lockup' }, { name: 'title', treatment: 'internal', role: 'heading-5' }] };
const block = { id: 'acom.block', tier: 'block', composition: [{ name: 'cards', treatment: 'contract', id: 'acom.card', count: 3 }] };

test('composition: a consistent tree has no problems', () => {
  assert.deepEqual(compositionProblems(defs([atom, card, block])), []);
  assert.deepEqual(tree(defs([atom, card, block]), 'acom.block'), ['  cards ×3: acom.card', '    lockup: acom.lockup', '    title: type role heading-5']);
});

test('composition: a molecule or block without one is a problem', () => {
  assert.match(compositionProblems(defs([atom, { ...card, composition: undefined }, block])).join('\n'), /acom.card \(molecule\) has no composition/);
});

test('composition: a contract part must resolve', () => {
  const p = compositionProblems(defs([atom, card, { ...block, composition: [{ name: 'x', treatment: 'contract', id: 'acom.nope' }] }]));
  assert.match(p.join('\n'), /acom.nope has no contract/);
});

test('composition: an internal part says what it is', () => {
  const p = compositionProblems(defs([atom, { ...card, composition: [{ name: 'media', treatment: 'internal' }] }, block]));
  assert.match(p.join('\n'), /says its type role \(role\) or why/);
});

test('composition: usedBy must agree both ways', () => {
  const p = compositionProblems(defs([{ ...atom, usedBy: [] }, card, block]));
  assert.match(p.join('\n'), /acom.lockup is composed by acom.card; add it/);
  const q = compositionProblems(defs([atom, { ...card, usedBy: ['acom.block', 'acom.other'] }, block]));
  assert.match(q.join('\n'), /used by acom.other, but acom.other's composition does not name it/);
});

test('composition: builtFrom is gone', () => {
  assert.match(compositionProblems(defs([atom, { ...card, builtFrom: ['acom.lockup'] }, block])).join('\n'), /still has builtFrom/);
});

test('composition: the repo is consistent', () => {
  assert.deepEqual(compositionProblems(loadDefs()), []);
});

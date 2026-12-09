import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pieceProblems, unproven } from './pieces.mjs';

const proof = { 'looked-for': 'icon plus name', where: 'S2 / Web', date: '2026-12-01', checked: 144, 'ruled-out': [{ component: 'Avatar', why: 'a person' }], recheck: 'S2 ships a lockup' };
const card = { part: 'rm-card', bucket: 3, 'built-from': ['rm-lockup'] };
const lockup = { part: 'rm-lockup', bucket: 3, 'flattened-into': 'rm-card', 'flattened-why': 'no wrapper element', 'no-s2-match': proof };
const code = '.rm-card { }';

test('a named piece must be in the code', () => {
  assert.deepEqual(pieceProblems([{ part: 'rm-card' }], code), []);
  assert.match(pieceProblems([{ part: 'rm-gone' }], code)[0], /rm-gone is not in the code/);
});

test('a flattened piece need not be in the code, but must point at a piece and say why', () => {
  assert.deepEqual(pieceProblems([card, lockup], code), []);
  assert.match(pieceProblems([lockup], code).join('|'), /flattened into rm-card, which is not a piece/);
  assert.match(pieceProblems([card, { ...lockup, 'flattened-why': '' }], code)[0], /does not say why/);
});

test('a piece marked flattened that the code does name is refused', () => {
  assert.match(pieceProblems([card, lockup], code + ' .rm-lockup { }')[0], /marked flattened, but the code names it/);
});

test('built-from must name pieces', () => {
  assert.match(pieceProblems([card], code)[0], /built from rm-lockup, which is not a piece/);
});

test('a proof needs every field and belongs only on our own pieces', () => {
  const bad = { ...lockup, 'no-s2-match': { ...proof, date: 'Dec 1', checked: 0, recheck: '', 'ruled-out': [{ component: 'Avatar' }] } };
  const found = pieceProblems([card, bad], code).join('|');
  assert.match(found, /no "recheck"/); assert.match(found, /not YYYY-MM-DD/); assert.match(found, /how many components/); assert.match(found, /component and a why/);
  assert.match(pieceProblems([card, { ...lockup, bucket: 1 }], code)[0], /bucket 1; only adobe\.com's own/);
});

test('our own pieces without a proof are listed', () => {
  assert.deepEqual(unproven([card, lockup, { part: 'rm-icon', bucket: 1 }]), ['rm-card']);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collect, problems, sheet } from './decisions.mjs';

const pending = { ask: 'Bigger label OK?', decider: 'Chip', recommend: 'go', why: 'It is Spectrum 2.', status: 'pending' };
const contract = (drift, status = 'draft') => ({ slug: 'demo', status, drift });

test('only drift entries with a decision are collected', () => {
  const c = contract([{ id: 'a', what: 'x' }, { id: 'b', what: 'y', decision: pending }]);
  assert.deepEqual(collect(c).map((d) => d.id), ['b']);
});

test('a sound decision has no problems', () => {
  assert.deepEqual(problems(contract([{ id: 'b', what: 'y', decision: pending }])), []);
  assert.deepEqual(problems(contract([{ id: 'b', what: 'y', decision: { ...pending, status: 'no-go', date: '2026-12-04', by: 'Chip' } }])), []);
});

test('a decision needs a question, a decider and a status', () => {
  const found = problems(contract([{ id: 'b', what: 'y', decision: { recommend: 'go', why: 'z' } }]));
  assert.equal(found.length, 3);
});

test('an answer needs a date and a name; a pending one has neither', () => {
  assert.match(problems(contract([{ id: 'b', decision: { ...pending, status: 'go' } }])).join('|'), /not YYYY-MM-DD.*does not say who/);
  assert.match(problems(contract([{ id: 'b', decision: { ...pending, by: 'Chip' } }]))[0], /pending, but/);
});

test('unknown status, bare recommendation and duplicate ids are refused', () => {
  assert.match(problems(contract([{ id: 'b', decision: { ...pending, status: 'maybe' } }])).join('|'), /not one of/);
  assert.match(problems(contract([{ id: 'b', decision: { ...pending, why: undefined } }]))[0], /needs a "why"/);
  assert.match(problems(contract([{ id: 'b' }, { id: 'b' }]))[0], /used twice/);
});

test('a signed contract cannot have a pending decision', () => {
  assert.match(problems(contract([{ id: 'b', decision: pending }], 'signed'))[0], /signed.*1 decisions pending: b/);
});

test('the sheet groups pending by decider and lists answers after', () => {
  const md = sheet(contract([
    { id: 'a', what: 'label size', decision: pending },
    { id: 'b', what: 'padding', decision: { ask: 'Side padding?', decider: 'Will', status: 'pending' } },
    { id: 'c', what: 'timer', decision: { ask: 'Red timer?', decider: 'Chip', status: 'no-go', date: '2026-12-04', by: 'Chip', note: 'Keep red.' } },
  ]));
  assert.match(md, /\*\*2 waiting, 1 answered\.\*\*/);
  assert.ok(md.indexOf('## For Chip') < md.indexOf('## For Will'));
  assert.ok(md.indexOf('## For Will') < md.indexOf('## Answered'));
  assert.match(md, /☐ go ☐ no-go/);
  assert.match(md, /\*\*Answer:\*\* no-go, Chip, 2026-12-04\. Keep red\./);
});

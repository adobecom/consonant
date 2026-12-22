#!/usr/bin/env node
// The AI residue pass: design, offline self-test of its gate, token and cost estimate, and (only if
// ANTHROPIC_API_KEY is set in the environment) a small live trial.
//   node ai-residue.mjs <corpus-dir> [--trial=30] [--model=claude-haiku-5-5]
//
// The pattern: for a residue block, give the model the block's contract schemas (every shape, its
// JSON schema, the variant words the block knows) and the authored HTML. It must answer with JSON
// { shape, variants, fields } or { refuse: "<reason>" }. The answer is accepted only if
//   1. it parses and names a shape of that block;
//   2. variants equal the authored class words exactly, and every word is one the block knows
//      (a look word is a design decision, never the model's);
//   3. fields validate against the shape's schema;
//   4. the fields write back to a table that reads back to the same fields (round trip);
//   5. that table says exactly what the authored one said (same text, links, images: nothing
//      dropped, nothing invented).
// Anything else is rejected and goes to a person. The gate is the same code the deterministic
// converter uses (lib/convert.mjs check()).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseHtml } from './lib/dom.mjs';
import { BLOCKS } from './lib/blocks.mjs';
import { check, convertDocument } from './lib/convert.mjs';

const [corpus, ...flags] = process.argv.slice(2);
const opt = Object.fromEntries(flags.map((f) => f.replace(/^--/, '').split('=')));
const out = join(corpus, 'out');
const residue = JSON.parse(readFileSync(join(out, 'residue.json'), 'utf8'));

// ---------- the prompt
const SYSTEM = `You convert one authored adobe.com block (Milo's table HTML) into typed JSON for a design-system contract.
Rules:
- Answer with one JSON object and nothing else.
- Either {"shape": <one of the shape names given>, "variants": [<the block's class words after its name, exactly as authored>], "fields": <an object that conforms to that shape's JSON schema>}
- or {"refuse": "<one sentence: why no shape can hold this block without dropping or inventing content>"}.
- Copy text exactly; inline HTML may use only a, strong, em, b, i, u, s, sup, sub, br, code. Image src without its query string.
- Never drop, reword or invent content. Never drop or rename a class word. If a class word is not in the allowed list, refuse.`;

function promptFor(r) {
  const def = BLOCKS[r.block];
  const shapes = def.shapes.map((s) => ({ name: s.name, schema: s.schema }));
  return {
    system: SYSTEM,
    user: `Block: ${r.block} (contract ${def.contract})\nAllowed class words (regex): ${def.variant.source}\nShapes:\n${JSON.stringify(shapes)}\nSection metadata: ${JSON.stringify(r.sectionMeta ?? {})}\nAuthored HTML:\n${r.html.replace(/<source[^>]*>\s*/g, '')}`,
  };
}

/** The gate. Returns { ok, why }. */
export function accept(r, answerText) {
  let a;
  try { a = JSON.parse(answerText.trim().replace(/^```(json)?\s*|\s*```$/g, '')); } catch { return { ok: false, why: 'not JSON' }; }
  if (a.refuse) return { ok: false, why: `refused: ${a.refuse}`, refused: true };
  const def = BLOCKS[r.block];
  const shape = def.shapes.find((s) => s.name === a.shape);
  if (!shape) return { ok: false, why: `unknown shape ${a.shape}` };
  const el = parseHtml(r.html).firstElementChild;
  const authored = [...el.classList].slice(1);
  if (JSON.stringify(a.variants) !== JSON.stringify(authored)) return { ok: false, why: 'variants differ from the authored class words' };
  const unknown = authored.filter((v) => !def.variant.test(v));
  if (unknown.length) return { ok: false, why: `class words the contract does not know: ${unknown.join(' ')}` };
  const res = check(def, shape, el, authored, a.fields, { block: r.block, variants: authored }, { section: { meta: r.sectionMeta } });
  return res.status === 'converted' ? { ok: true } : { ok: false, why: `${res.reason}: ${res.detail}` };
}

// ---------- offline self-test of the gate (no model): it must accept a faithful answer and
// reject a dropped word, a dropped paragraph and an invented sentence.
const selfTest = { faithfulAccepted: 0, faithfulTotal: 0, droppedWordRejected: 0, droppedWordTotal: 0, droppedFieldRejected: 0, inventedRejected: 0, mutatedTotal: 0 };
const manifest = JSON.parse(readFileSync(join(corpus, 'manifest.json'), 'utf8'));
let jsonChars = 0, htmlChars = 0;
for (const kind of ['pages', 'fragments']) for (const e of Object.values(manifest[kind])) {
  if (e.status !== 200) continue;
  const doc = convertDocument(readFileSync(join(corpus, 'files', e.file), 'utf8'));
  for (const s of doc.sections) for (const it of s.items) {
    if (it.type !== 'block' || it.status !== 'converted') continue;
    const html = it.source.outerHTML;
    jsonChars += JSON.stringify({ shape: it.shape, variants: it.variants, fields: it.fields }).length;
    htmlChars += html.replace(/<source[^>]*>\s*/g, '').length;
    const r = { block: it.block, html, sectionMeta: s.meta };
    selfTest.faithfulTotal++;
    if (accept(r, JSON.stringify({ shape: it.shape, variants: it.variants, fields: it.fields })).ok) selfTest.faithfulAccepted++;
    // Mutations: drop the last string found anywhere in fields; invent text in the first string.
    const strings = [];
    const walk = (o, path) => { if (typeof o === 'string' && o.length > 3) strings.push(path); else if (o && typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], [...path, k]); };
    walk(it.fields, []);
    if (!strings.length) continue;
    selfTest.mutatedTotal++;
    const set = (f, path, v) => { const c = structuredClone(f); let o = c; for (const k of path.slice(0, -1)) o = o[k]; o[path.at(-1)] = v; return c; };
    const last = strings.at(-1);
    if (!accept(r, JSON.stringify({ shape: it.shape, variants: it.variants, fields: set(it.fields, last, '') })).ok) selfTest.droppedFieldRejected++;
    const first = strings[0];
    const orig = first.reduce((o, k) => o[k], it.fields);
    if (!accept(r, JSON.stringify({ shape: it.shape, variants: it.variants, fields: set(it.fields, first, `${orig} Now with AI.`) })).ok) selfTest.inventedRejected++;
  }
}
// A "helpful" model that drops unknown class words: the deterministic structure read, minus the words.
for (const r of residue.filter((x) => x.reason === 'unknown-variant' && x.structure)) {
  const def = BLOCKS[r.block];
  const known = r.variants.filter((v) => def.variant.test(v));
  const shape = def.shapes.find((s) => s.name === r.structure);
  const fields = shape.read(parseHtml(r.html).firstElementChild, { variants: known, section: { meta: r.sectionMeta } });
  selfTest.droppedWordTotal++;
  if (!accept(r, JSON.stringify({ shape: shape.name, variants: known, fields })).ok) selfTest.droppedWordRejected++;
}

// ---------- token and cost estimate (inferred: 1 token per 3.5 characters of HTML/JSON; the
// real count needs the API's count_tokens, which needs a key).
const CHARS_PER_TOKEN = 3.5;
const unique = [...new Map(residue.map((r) => [r.html, r])).values()];
const prompts = unique.map((r) => { const p = promptFor(r); return { r, p, inTok: Math.ceil((p.system.length + p.user.length) / CHARS_PER_TOKEN), outTok: Math.ceil((r.html.replace(/<source[^>]*>\s*/g, '').length * (jsonChars / htmlChars)) / CHARS_PER_TOKEN) + 40 }; });
const avgIn = prompts.reduce((a, x) => a + x.inTok, 0) / prompts.length;
const avgOut = prompts.reduce((a, x) => a + x.outTok, 0) / prompts.length;
// Prices per million tokens (Anthropic API list prices, cached in the claude-api skill 2026-11-03).
const PRICES = { 'claude-haiku-5-5': { in: 0.10, out: 0.50 }, 'claude-sonnet-5-5': { in: 2.0, out: 10.0 } };
const perCall = Object.fromEntries(Object.entries(PRICES).map(([m, p]) => [m, (avgIn * p.in + avgOut * p.out) / 1e6]));

const estimate = {
  method: `tokens estimated at ${CHARS_PER_TOKEN} characters per token (inferred, not counted); output size from the measured JSON/HTML ratio of converted blocks (${(jsonChars / htmlChars).toFixed(2)})`,
  uniqueResidueBlocks: unique.length,
  avgInputTokens: Math.round(avgIn), avgOutputTokens: Math.round(avgOut),
  costPerCallUSD: perCall,
  note: 'Message Batches halve these; prompt caching of the per-block schema prefix cuts input further.',
};

// ---------- live trial (only with a key in the environment; the key is never printed)
let trial = null;
if (process.env.ANTHROPIC_API_KEY) {
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic();
  const model = opt.model ?? 'claude-haiku-5-5';
  const n = Math.min(Number(opt.trial ?? 30), 30, prompts.length);
  trial = { model, calls: 0, accepted: 0, refused: 0, rejected: 0, inputTokens: 0, outputTokens: 0, results: [] };
  for (const { r, p } of prompts.slice(0, n)) {
    // Haiku 5.5 rejects non-default temperature; effort low keeps it short. No sampling params sent.
    const res = await client.messages.create({ model, max_tokens: 8000, output_config: { effort: 'low' }, system: p.system, messages: [{ role: 'user', content: p.user }] });
    trial.calls++;
    trial.inputTokens += res.usage.input_tokens;
    trial.outputTokens += res.usage.output_tokens;
    const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    const verdict = accept(r, text);
    if (verdict.ok) trial.accepted++; else if (verdict.refused) trial.refused++; else trial.rejected++;
    trial.results.push({ block: r.block, reason: r.reason, verdict });
  }
  const p = PRICES[model] ?? PRICES['claude-haiku-5-5'];
  trial.costUSD = (trial.inputTokens * p.in + trial.outputTokens * p.out) / 1e6;
}

const report = { selfTest, estimate, trial, samplePrompt: promptFor(unique[0]) };
writeFileSync(join(out, 'ai-residue.json'), JSON.stringify(report, null, 1));
console.log(JSON.stringify({ selfTest, estimate, trial: trial && { ...trial, results: undefined } }, null, 1));
if (!trial) console.log('No ANTHROPIC_API_KEY in the environment: no live trial run.');

#!/usr/bin/env node
// Convert a fetched corpus and measure it.
//   node run.mjs <corpus-dir> <out-dir> [stratum=paths.txt ...]
// <corpus-dir> is what fetch-corpus.mjs wrote. Each stratum file names the pages in that stratum.
// Writes <out-dir>/report.json (numbers), <out-dir>/residue.json (every residue block, with its
// authored HTML, the AI pass's input) and <out-dir>/typed/<page>.json (the typed documents).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { convertDocument } from './lib/convert.mjs';
import { BLOCKS } from './lib/blocks.mjs';
import { parseHtml } from './lib/dom.mjs';

const [corpus, out, ...strataArgs] = process.argv.slice(2);
const manifest = JSON.parse(readFileSync(join(corpus, 'manifest.json'), 'utf8'));
const strata = Object.fromEntries(strataArgs.map((a) => { const [k, f] = a.split('='); return [k, readFileSync(f, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)]; }));
mkdirSync(join(out, 'typed'), { recursive: true });

const docCache = new Map();
function convertPath(kind, path) {
  const key = `${kind}:${path}`;
  if (docCache.has(key)) return docCache.get(key);
  const entry = manifest[kind][path];
  let result;
  if (!entry) result = { status: 'not-fetched' };
  else if (entry.status !== 200) result = { status: `http-${entry.status}` };
  else {
    const html = readFileSync(join(corpus, 'files', entry.file), 'utf8');
    result = { status: 'ok', html, doc: convertDocument(html) };
  }
  docCache.set(key, result);
  return result;
}

/** A page and every fragment it pulls in (depth-first, each fragment once per page). */
function walk(kind, path, seen = new Set(), depth = 0) {
  const r = convertPath(kind, path);
  const docs = [{ kind, path, depth, ...r }];
  if (r.status !== 'ok') return docs;
  for (const s of r.doc.sections) for (const it of s.items) {
    if (it.type === 'default' && it.kind === 'fragment' && !seen.has(it.path)) {
      seen.add(it.path);
      docs.push(...walk('fragments', it.path, seen, depth + 1));
    }
  }
  return docs;
}

const inc = (o, k, n = 1) => { o[k] = (o[k] ?? 0) + n; };
const residueOut = [];
const pages = [];
for (const [stratum, paths] of Object.entries(strata)) {
  for (const path of paths) {
    const docs = walk('pages', path);
    const top = docs[0];
    if (top.status !== 'ok') { pages.push({ path, stratum, status: top.status }); continue; }
    const p = { path, stratum, status: 'ok', foundation: null, blocks: 0, inScope: 0, converted: 0, config: 0, mas: 0, defaultItems: 0, defaultResidue: 0, residue: {}, residueInScope: {}, words: {}, variantOnly: 0, fragments: { ok: 0, missing: 0, notFetched: 0 }, byBlock: {} };
    for (const d of docs) {
      if (d.depth > 0) { if (d.status === 'ok') p.fragments.ok++; else if (d.status === 'not-fetched') p.fragments.notFetched++; else p.fragments.missing++; }
      if (d.status !== 'ok') continue;
      for (const [si, s] of d.doc.sections.entries()) for (const it of s.items) {
        if (it.type === 'default') {
          if (it.kind === 'mas') { p.mas++; p.blocks++; p.inScope++; p.converted++; inc(p.byBlock, `mas:${it.masType}`); continue; }
          if (it.kind === 'fragment') continue;
          p.defaultItems++;
          if (it.status === 'residue') p.defaultResidue++;
          continue;
        }
        if (it.block === 'metadata' && it.status === 'config') { const f = it.fields.entries.find((e) => e.key.toLowerCase() === 'foundation'); if (f && d.depth === 0) p.foundation = f.values[0]?.text ?? null; }
        if (it.status === 'config') { p.config++; continue; }
        p.blocks++;
        const scoped = !!BLOCKS[it.block];
        if (scoped) p.inScope++;
        inc(p.byBlock, it.block);
        if (it.status === 'converted') { p.converted++; continue; }
        inc(p.residue, it.reason);
        if (scoped) {
          inc(p.residueInScope, it.reason);
          if (it.reason === 'unknown-variant') { for (const w of it.words) inc(p.words, `${it.block}:${w}`); if (it.structure) p.variantOnly++; }
        }
        // Keep the authored HTML of in-scope residue for the AI pass.
        if (scoped) {
          const el = parseHtml(d.html).children[si];
          const blockEls = [...el.children].filter((n) => n.tagName === 'DIV' && n.classList.length);
          const idx = s.items.filter((x) => x.type === 'block').indexOf(it);
          residueOut.push({ page: path, doc: d.path, stratum, block: it.block, variants: it.variants, reason: it.reason, detail: it.detail, structure: it.structure ?? null, sectionMeta: s.meta, html: blockEls[idx]?.outerHTML ?? null });
        }
      }
    }
    p.fully = p.blocks === p.converted && p.defaultResidue === 0 && p.fragments.notFetched === 0;
    p.inScopeFully = p.inScope > 0 && Object.keys(p.residueInScope).length === 0 && p.fragments.notFetched === 0;
    pages.push(p);
    writeFileSync(join(out, 'typed', `${path.replace(/[^a-z0-9]+/gi, '_')}.json`), JSON.stringify(docs.filter((d) => d.status === 'ok').map((d) => ({ doc: d.path, sections: d.doc.sections })), null, 1));
  }
}

// Aggregate per stratum and overall.
function sum(list) {
  const a = { pages: list.length, fetched: 0, blocks: 0, converted: 0, inScope: 0, inScopeConverted: 0, mas: 0, config: 0, defaultItems: 0, defaultResidue: 0, fully: 0, pagesWithInScope: 0, inScopeFully: 0, notFetchedFragments: 0, variantOnly: 0, residue: {}, residueInScope: {}, words: {}, byBlock: {} };
  for (const p of list) {
    if (p.status !== 'ok') continue;
    a.fetched++;
    for (const k of ['blocks', 'converted', 'inScope', 'mas', 'config', 'defaultItems', 'defaultResidue']) a[k] += p[k];
    a.inScopeConverted += p.inScope - Object.values(p.residueInScope).reduce((x, y) => x + y, 0);
    if (p.fully) a.fully++;
    if (p.inScope) a.pagesWithInScope++;
    if (p.inScopeFully) a.inScopeFully++;
    a.notFetchedFragments += p.fragments.notFetched;
    a.variantOnly += p.variantOnly;
    for (const [k, v] of Object.entries(p.words)) inc(a.words, k, v);
    for (const [k, v] of Object.entries(p.residue)) inc(a.residue, k, v);
    for (const [k, v] of Object.entries(p.residueInScope)) inc(a.residueInScope, k, v);
    for (const [k, v] of Object.entries(p.byBlock)) inc(a.byBlock, k, v);
  }
  a.byBlock = Object.fromEntries(Object.entries(a.byBlock).sort((x, y) => y[1] - x[1]));
  a.words = Object.fromEntries(Object.entries(a.words).sort((x, y) => y[1] - x[1]));
  a.residueInScope = Object.fromEntries(Object.entries(a.residueInScope).sort((x, y) => y[1] - x[1]));
  return a;
}
// Per in-scope block: instances, converted, residue reasons (blocks are counted once per page).
const perBlock = {};
for (const d of docCache.values()) if (d.status === 'ok') for (const s of d.doc.sections) for (const it of s.items) {
  if (it.type !== 'block' || !BLOCKS[it.block]) continue;
  const b = (perBlock[it.block] ??= { docsInstances: 0, converted: 0, shapes: {}, residue: {} });
  b.docsInstances++;
  if (it.status === 'converted') { b.converted++; inc(b.shapes, it.shape); } else inc(b.residue, `${it.reason}: ${it.detail}`.slice(0, 120));
}

const report = {
  generated: new Date().toISOString(),
  strata: Object.fromEntries(Object.keys(strata).map((k) => [k, sum(pages.filter((p) => p.stratum === k))])),
  all: sum(pages),
  perBlock,
  pages,
};
writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 1));
writeFileSync(join(out, 'residue.json'), JSON.stringify(residueOut, null, 1));
const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : 'n/a');
for (const [k, a] of Object.entries({ ...report.strata, all: report.all })) {
  console.log(`${k}: ${a.fetched}/${a.pages} pages; blocks ${a.converted}/${a.blocks} (${pct(a.converted, a.blocks)}); in-scope ${a.inScopeConverted}/${a.inScope} (${pct(a.inScopeConverted, a.inScope)}); pages fully ${a.fully} (${pct(a.fully, a.fetched)}); pages w/ in-scope ${a.pagesWithInScope}, in-scope fully ${a.inScopeFully}`);
}
console.log('residue (all):', report.all.residue);
console.log('residue (in scope):', report.all.residueInScope, 'variant-only (structure converts):', report.all.variantOnly);
console.log('unknown words:', Object.keys(report.all.words).length, report.all.words);
console.log('per block:', JSON.stringify(Object.fromEntries(Object.entries(perBlock).map(([k, v]) => [k, `${v.converted}/${v.docsInstances} ${JSON.stringify(v.shapes)}`])), null, 1));

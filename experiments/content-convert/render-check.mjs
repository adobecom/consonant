#!/usr/bin/env node
// Render check: run the original authored table and the converted one (typed JSON written back to a
// table) through the same acom block code, in jsdom, and compare what comes out: the element tree
// (tag and class, <source> left out), the text, link targets and image sources.
//   node render-check.mjs <corpus-dir> [out.json]
// Only blocks the converter converted, and only blocks whose code runs without a Milo page around
// it (rich-content's heading and hero, news, explore-card, elastic-carousel, base-card).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM, squash } from './lib/dom.mjs';
import { convertDocument } from './lib/convert.mjs';

const [corpus, outFile] = process.argv.slice(2);
const manifest = JSON.parse(readFileSync(join(corpus, 'manifest.json'), 'utf8'));

// A browser-ish global scope for the block code.
const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://www.adobe.com/' });
const { window } = dom;
for (const k of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'NodeFilter', 'MutationObserver', 'CSS', 'getComputedStyle', 'customElements', 'location', 'navigator', 'requestAnimationFrame', 'cancelAnimationFrame', 'sessionStorage', 'localStorage', 'CustomEvent', 'Event']) {
  if (window[k] !== undefined) Object.defineProperty(globalThis, k, { value: window[k], configurable: true, writable: true });
}
globalThis.matchMedia = window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
globalThis.IntersectionObserver = window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
globalThis.ResizeObserver = window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 0);

const ROOT = new URL('../../acom/src/blocks/', import.meta.url);
const CODE = {
  'rich-content': 'rich-content/rich-content.js',
  news: 'news/news.js',
  'explore-card': 'products/products.js',
  'elastic-carousel': 'category-router/category-router.js',
  'base-card': 'whats-new/whats-new.js',
};
const modules = {};
for (const [name, file] of Object.entries(CODE)) modules[name] = (await import(new URL(file, ROOT))).default;
const RUN_SHAPES = new Set(['heading', 'hero', 'headline-and-items', 'card', 'cards']);

/** What a rendered block shows: its tree, its text, its links and images. */
function snapshot(el) {
  const tree = [];
  const walk = (n, d) => {
    for (const c of n.children) {
      if (c.tagName === 'SOURCE') continue;
      tree.push(`${d}:${c.tagName.toLowerCase()}${[...c.classList].filter((x) => !/^acom-(rich-content|news|products|category-router|whats-new)$/.test(x)).sort().map((x) => `.${x}`).join('')}`);
      walk(c, d + 1);
    }
  };
  walk(el, 0);
  return {
    tree,
    text: el.textContent.replace(/\s+/g, ''), // whitespace between tags is the file's formatting, not content
    links: [...el.querySelectorAll('a')].map((a) => a.getAttribute('href')),
    images: [...el.querySelectorAll('img, video')].map((i) => `${(i.getAttribute('src') ?? i.dataset.src ?? '').split('?')[0]}|${i.getAttribute('alt') ?? ''}`),
  };
}

async function render(name, html) {
  const section = window.document.createElement('div');
  section.className = 'section';
  section.innerHTML = html;
  window.document.body.replaceChildren(section);
  const block = section.firstElementChild;
  await modules[name](block);
  return snapshot(block);
}

const results = { checked: 0, same: 0, differ: [], skipped: {} };
const seen = new Set();
for (const kind of ['pages', 'fragments']) {
  for (const [path, entry] of Object.entries(manifest[kind])) {
    if (entry.status !== 200) continue;
    const doc = convertDocument(readFileSync(join(corpus, 'files', entry.file), 'utf8'));
    for (const s of doc.sections) for (const it of s.items) {
      if (it.type !== 'block' || it.status !== 'converted') continue;
      if (!modules[it.block] || !RUN_SHAPES.has(it.shape)) { results.skipped[`${it.block}/${it.shape}`] = (results.skipped[`${it.block}/${it.shape}`] ?? 0) + 1; continue; }
      const key = it.source.outerHTML;
      if (seen.has(key)) continue; // a shared fragment, counted once
      seen.add(key);
      const a = await render(it.block, it.source.outerHTML);
      const b = await render(it.block, it.html);
      results.checked++;
      const diffs = ['tree', 'text', 'links', 'images'].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
      if (!diffs.length) results.same++;
      else results.differ.push({ doc: path, block: it.block, shape: it.shape, diffs, a: Object.fromEntries(diffs.map((k) => [k, a[k]])), b: Object.fromEntries(diffs.map((k) => [k, b[k]])) });
    }
  }
}
console.log(`render check: ${results.same}/${results.checked} identical after the block code ran; skipped`, results.skipped);
for (const d of results.differ.slice(0, 5)) console.log(JSON.stringify(d).slice(0, 600));
if (outFile) writeFileSync(outFile, JSON.stringify(results, null, 1));

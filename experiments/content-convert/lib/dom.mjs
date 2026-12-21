// DOM helpers shared by the parser, the writers and the checks. jsdom comes from the repo root's
// node_modules (no new dependency).
import { createRequire } from 'node:module';

const require = createRequire(new URL('../../../package.json', import.meta.url));
export const { JSDOM } = require('jsdom');

const shared = new JSDOM('<!doctype html><body></body>');
export const doc = shared.window.document;

/** Parse an authored document (.plain.html: a list of section divs) into a <body>. */
export function parseHtml(html) {
  const body = doc.createElement('body');
  body.innerHTML = html;
  return body;
}

/** A rejection the converter records as residue: a reason code and a short detail. */
export class Residue extends Error {
  constructor(reason, detail = '') { super(`${reason}${detail ? `: ${detail}` : ''}`); this.reason = reason; this.detail = detail; }
}
export const fail = (reason, detail) => { throw new Residue(reason, detail); };

export const kids = (node) => [...(node?.children ?? [])];
export const rows = (block) => kids(block);
export const cells = (row) => kids(row);
export const squash = (s) => (s ?? '').replace(/\s+/g, ' ').trim();
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escAttr = (s) => esc(s).replaceAll('"', '&quot;');
export { esc, escAttr };

// Inline formatting an author can put in a Word/Google doc and Milo passes through. Anything else
// inside a text field (a picture, a list, a div) is not inline text and is refused by the caller.
const INLINE = new Set(['A', 'STRONG', 'EM', 'B', 'I', 'U', 'S', 'DEL', 'SUP', 'SUB', 'BR', 'CODE', 'SPAN']);

/** An element's content as normalized inline HTML (only INLINE tags, only href on links). */
export function inline(node, top = true) {
  let out = '';
  for (const n of node.childNodes) {
    if (n.nodeType === 3) { out += esc(n.textContent.replace(/\s+/g, ' ')); continue; }
    if (n.nodeType !== 1) continue;
    if (!INLINE.has(n.tagName)) fail('shape', `<${n.tagName.toLowerCase()}> inside text`);
    const tag = n.tagName.toLowerCase();
    if (tag === 'br') { out += '<br>'; continue; }
    if (tag === 'span' && !n.attributes.length) { out += inline(n, false); continue; }
    if (tag === 'span') fail('shape', 'span with attributes inside text');
    const attr = tag === 'a' ? ` href="${escAttr(n.getAttribute('href') ?? '')}"` : '';
    out += `<${tag}${attr}>${inline(n, false)}</${tag}>`;
  }
  return top ? out.replace(/^ +| +$/g, '') : out;
}

/** <picture> or <img> -> { src, alt, width, height }; the query (delivery options) is dropped. */
export function image(node) {
  const img = node.tagName === 'IMG' ? node : node.querySelector('img');
  if (!img) fail('shape', 'picture without img');
  const out = { src: (img.getAttribute('src') ?? '').split('?')[0], alt: img.getAttribute('alt') ?? '' };
  if (img.getAttribute('width')) out.width = Number(img.getAttribute('width'));
  if (img.getAttribute('height')) out.height = Number(img.getAttribute('height'));
  return out;
}
export const writeImage = (i) => `<picture><img src="${escAttr(i.src)}" alt="${escAttr(i.alt)}"${i.width ? ` width="${i.width}"` : ''}${i.height ? ` height="${i.height}"` : ''}></picture>`;

/** A paragraph that holds only one link (possibly wrapped in em/strong): { href, text, wrap }. */
export function linkPara(p) {
  if (p.tagName !== 'P') return null;
  const a = p.querySelectorAll('a');
  if (a.length !== 1 || squash(p.textContent) !== squash(a[0].textContent)) return null;
  const wraps = [];
  for (let n = a[0].parentElement; n !== p; n = n.parentElement) wraps.unshift(n.tagName.toLowerCase());
  if (!wraps.every((w) => w === 'em' || w === 'strong')) return null;
  return { href: a[0].getAttribute('href') ?? '', text: inline(a[0]), wrap: wraps.join('>') || null };
}
export function writeLinkPara(l) {
  let html = `<a href="${escAttr(l.href)}">${l.text}</a>`;
  for (const w of (l.wrap ? l.wrap.split('>') : []).reverse()) html = `<${w}>${html}</${w}>`;
  return `<p>${html}</p>`;
}

export const isHeading = (n) => /^H[1-6]$/.test(n?.tagName ?? '');
export const heading = (n) => ({ level: Number(n.tagName[1]), text: inline(n) });
export const writeHeading = (h) => `<h${h.level}>${h.text}</h${h.level}>`;
export const para = (n) => { if (n.tagName !== 'P') fail('shape', `<${n.tagName.toLowerCase()}> where a paragraph was expected`); return inline(n); };
export const writePara = (t) => `<p>${t}</p>`;

/** An icon paragraph: p > a to an .svg ("<url> | <name>" text), or p > picture. */
export function iconPara(p) {
  if (p?.tagName !== 'P') return null;
  const l = linkPara(p);
  if (l && /\.svg([?#]|$)/i.test(l.href)) return { kind: 'svg-link', href: l.href, text: l.text };
  const pics = p.querySelectorAll('picture, img');
  if (pics.length === 1 && !squash(p.textContent)) return { kind: 'picture', image: image(pics[0]) };
  return null;
}
export const writeIcon = (i) => (i.kind === 'svg-link' ? `<p><a href="${escAttr(i.href)}">${i.text}</a></p>` : `<p>${writeImage(i.image)}</p>`);

/** Table HTML from rows of cell HTML strings. */
export const writeTable = (name, variants, rowList) => `<div class="${[name, ...variants].join(' ')}">${rowList.map((r) => `<div>${r.map((c) => `<div>${c}</div>`).join('')}</div>`).join('')}</div>`;

/**
 * What a block says, as a multiset: the text of every text-bearing element, every link target and
 * every image (source and alt). Used to prove a conversion dropped nothing: the original block and
 * the block written back from the typed JSON must have the same signature (order-free: the typed
 * model keeps roles, and the writer emits them in the contract's order).
 */
export function signature(node) {
  const out = [];
  const leaves = node.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, blockquote, div');
  for (const el of leaves) {
    // A leaf: an element whose text is not all inside child leaves.
    let own = '';
    for (const c of el.childNodes) if (c.nodeType === 3 || (c.nodeType === 1 && !/^(P|H[1-6]|LI|UL|OL|BLOCKQUOTE|DIV|PICTURE)$/.test(c.tagName))) own += c.textContent;
    // A screen-size row's spelling ('tablet-viewport (center)' or 'tablet-viewport(center)') is syntax, not content.
    const t = squash(own).replace(/^((mobile|tablet|desktop)(-viewport)?)\s*\(\s*(.*?)\s*\)$/i, (m, a, b, c, v) => `${a}(${v.split(/\s*,\s*/).join(', ')})`);
    if (t) out.push(`t:${t}`);
  }
  for (const a of node.querySelectorAll('a')) out.push(`a:${a.getAttribute('href')}`);
  for (const i of node.querySelectorAll('img')) out.push(`i:${(i.getAttribute('src') ?? '').split('?')[0]}|${i.getAttribute('alt') ?? ''}`);
  return out.sort();
}
export function diffSig(a, b) {
  const count = (l) => l.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map());
  const ca = count(a), cb = count(b);
  const lost = [], added = [];
  for (const [k, n] of ca) if ((cb.get(k) ?? 0) < n) lost.push(k);
  for (const [k, n] of cb) if ((ca.get(k) ?? 0) < n) added.push(k);
  return { lost, added };
}

// The deterministic converter: an authored document (.plain.html) -> sections -> typed blocks.
// Every block either converts (typed fields that validate, write back to a table, read back to the
// same fields, and say everything the original said) or is residue with a reason.
import { isDeepStrictEqual } from 'node:util';
import {
  parseHtml, Residue, kids, rows, cells, squash, inline, image, writeImage, isHeading, heading, writeHeading,
  linkPara, writeTable, signature, diffSig, esc,
} from './dom.mjs';
import { BLOCKS, MAS, masId } from './blocks.mjs';
import { validate } from './schema.mjs';

const isFragmentHref = (href) => { try { const u = new URL(href, 'https://www.adobe.com'); return u.pathname.includes('/fragments/') && /adobe\.com$|\.aem\.(page|live)$|\.hlx\.(page|live)$/.test(u.host); } catch { return false; } };
const fragmentPath = (href) => new URL(href, 'https://www.adobe.com').pathname.replace(/\.html$/, '');

/** Key-value tables (section-metadata, metadata, *-metadata): typed as entries, one value per
 * cell after the key (Milo allows a value per screen size). A value is text, pictures, or, when it
 * holds other markup, its HTML kept as is: config, not content, so nothing is interpreted. */
function cellValue(v) {
  const pics = [...v.querySelectorAll('picture')];
  if (pics.length && !squash(v.textContent) && kids(v).every((n) => n.tagName === 'PICTURE' || (n.tagName === 'P' && kids(n).every((c) => c.tagName === 'PICTURE')))) return { images: pics.map(image) };
  if (!v.querySelector('*')) return { text: squash(v.textContent) };
  return { html: v.innerHTML.replace(/<source[^>]*>/g, '').replace(/\s+/g, ' ').trim() };
}
const writeCell = (c) => (c.images ? c.images.map(writeImage).join('') : c.text != null ? esc(c.text) : c.html);
function readKeyValue(block) {
  return rows(block).map((r) => {
    const [k, ...vs] = cells(r);
    if (!k) throw new Residue('shape', 'empty key-value row');
    return { key: squash(k.textContent), values: vs.map(cellValue) };
  });
}
const writeKeyValue = (entries) => entries.map((e) => [esc(e.key), ...e.values.map(writeCell)]);
const metaValue = (e) => (e.values.length === 1 && e.values[0].text != null ? e.values[0].text : e.values);

/** One authored block -> a typed block or residue. */
export function convertBlock(el, ctx) {
  const [name, ...variants] = [...el.classList];
  const base = { block: name, variants };
  // Milo's structural markers carry no content of their own.
  if (/^block-group-(start|end)$/.test(name) && !el.textContent.trim()) return { ...base, status: 'config', fields: { entries: [] } };
  if (/(^|-)metadata$/.test(name)) {
    try {
      const entries = readKeyValue(el);
      const back = readKeyValue(parseHtml(writeTable(name, variants, writeKeyValue(entries))).firstElementChild);
      if (!isDeepStrictEqual(entries, back)) return { ...base, status: 'residue', reason: 'roundtrip', detail: 'key-value' };
      return { ...base, status: 'config', fields: { entries } };
    } catch (e) {
      if (!(e instanceof Residue)) throw e;
      return { ...base, status: 'residue', reason: e.reason, detail: `${name}: ${e.detail}` };
    }
  }
  const def = BLOCKS[name];
  if (!def) return { ...base, status: 'residue', reason: 'no-contract', detail: name };
  const unknown = variants.filter((v) => !def.variant.test(v));
  if (unknown.length) {
    // Would the table convert if each unknown word had a decided mapping? Read it with the known
    // words only: that splits "a look word to decide once" from "a shape ours doesn't build".
    const known = variants.filter((v) => def.variant.test(v));
    let structure = null;
    for (const shape of def.shapes) {
      try { const f = shape.read(el, { ...ctx, variants: known }); if (check(def, shape, el, known, f, base, ctx).status === 'converted') { structure = shape.name; break; } } catch (e) { if (!(e instanceof Residue)) throw e; }
    }
    return { ...base, status: 'residue', reason: 'unknown-variant', detail: unknown.join(' '), words: unknown, structure };
  }
  const tried = [];
  for (const shape of def.shapes) {
    let fields;
    try {
      fields = shape.read(el, { ...ctx, variants });
    } catch (e) {
      if (!(e instanceof Residue)) throw e;
      tried.push({ shape: shape.name, reason: e.reason, detail: e.detail });
      continue;
    }
    return check(def, shape, el, variants, fields, base, ctx);
  }
  const real = tried.find((t) => t.reason !== 'gate') ?? tried[0];
  // 'gate': the shape's entry condition (hero needs dark+hero, a quote needs a carousel slide…). When
  // every shape is gated out, the block is a shape ours does not build.
  return { ...base, status: 'residue', reason: real.reason === 'gate' ? 'shape' : real.reason, detail: `${real.shape}: ${real.detail}`, tried };
}

/** Schema, round trip (write -> read -> equal) and loss (nothing the original said is dropped). */
export function check(def, shape, el, variants, fields, base, ctx) {
  const errors = validate(shape.schema, fields);
  if (errors.length) return { ...base, status: 'residue', reason: 'schema', detail: errors.slice(0, 3).join('; ') };
  const html = writeTable(def.milo, variants, shape.write(fields));
  const written = parseHtml(html).firstElementChild;
  let again;
  try { again = shape.read(written, { ...ctx, variants }); } catch (e) {
    if (!(e instanceof Residue)) throw e;
    return { ...base, status: 'residue', reason: 'roundtrip', detail: `writer output did not read back: ${e.message}` };
  }
  if (!isDeepStrictEqual(fields, again)) return { ...base, status: 'residue', reason: 'roundtrip', detail: 'fields differ after write -> read' };
  const { lost, added } = diffSig(signature(el), signature(written));
  if (lost.length || added.length) return { ...base, status: 'residue', reason: 'lossy', detail: [...lost.map((l) => `-${l}`), ...added.map((a) => `+${a}`)].slice(0, 4).join(' ').slice(0, 300) };
  return { ...base, status: 'converted', slug: def.slug, shape: shape.name, fields, html };
}

/** Default content (what sits in a section outside any block): typed as plain nodes. */
function readDefault(n) {
  if (isHeading(n)) return { kind: 'heading', heading: heading(n) };
  if (n.tagName === 'P') {
    const l = linkPara(n);
    if (l && isFragmentHref(l.href)) return { kind: 'fragment', path: fragmentPath(l.href), href: l.href };
    if (l) { const mas = MAS.find((m) => m.test.test(l.href)); if (mas) return { kind: 'mas', masType: mas.name, slug: mas.slug, id: masId(l.href), link: l }; }
    const pics = n.querySelectorAll('picture');
    if (pics.length === 1 && !squash(n.textContent) && kids(n).length === 1) return { kind: 'picture', image: image(pics[0]) };
    return { kind: 'p', text: inline(n) };
  }
  if (n.tagName === 'PICTURE') return { kind: 'picture', image: image(n) };
  if (n.tagName === 'UL' || n.tagName === 'OL') return { kind: 'list', tag: n.tagName.toLowerCase(), items: kids(n).map((li) => { if (li.tagName !== 'LI' || li.querySelector('ul, ol')) throw new Residue('shape', 'nested or odd list'); return inline(li); }) };
  if (n.tagName === 'HR') return { kind: 'hr' };
  throw new Residue('default-content', `<${n.tagName.toLowerCase()}>`);
}

/** A document -> { sections: [{ meta, items: [block | default] }] }. */
export function convertDocument(html) {
  const body = parseHtml(html);
  const sections = [];
  for (const sec of kids(body)) {
    const metaEl = kids(sec).find((n) => n.classList?.contains('section-metadata'));
    let meta = null;
    if (metaEl) { try { meta = Object.fromEntries(readKeyValue(metaEl).map((e) => [e.key.toLowerCase(), metaValue(e)])); } catch { meta = {}; } }
    const section = { meta, items: [] };
    // Some documents wrap blocks in an extra classless div: read through it.
    const flat = (nodes) => nodes.flatMap((n) => (n.tagName === 'DIV' && !n.classList.length ? flat(kids(n)) : [n]));
    for (const n of flat(kids(sec))) {
      if (n.tagName === 'DIV' && n.classList.length) {
        const item = { type: 'block', ...convertBlock(n, { section }) };
        Object.defineProperty(item, 'source', { value: n, enumerable: false }); // the authored element, for the render check
        section.items.push(item);
        continue;
      }
      try { section.items.push({ type: 'default', status: 'converted', ...readDefault(n) }); } catch (e) {
        if (!(e instanceof Residue)) throw e;
        section.items.push({ type: 'default', status: 'residue', reason: e.reason, detail: e.detail });
      }
    }
    sections.push(section);
  }
  return { sections };
}

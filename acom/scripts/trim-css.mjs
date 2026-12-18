// Trims a stylesheet to what one block can reach, so a block's Milo folder carries the variants it
// uses and not every variant its atoms have. Two passes:
//   1. selectors: a selector that needs a class or attribute the block never sets can never match
//   2. custom properties: one nobody reads (through var(), directly or down a chain) is dead
// check-milo-trim.mjs proves the result in a browser: same computed styles as the untrimmed sheet.

/** A stylesheet as a tree: { prelude, body } for a rule, { prelude, children } for @media and friends. */
export function parse(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const nodes = [];
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i);
    if (open < 0) break;
    const semi = text.indexOf(';', i);
    if (semi >= 0 && semi < open) { i = semi + 1; continue; }
    let depth = 1, j = open + 1;
    for (; j < text.length && depth; j++) depth += text[j] === '{' ? 1 : text[j] === '}' ? -1 : 0;
    const prelude = text.slice(i, open).trim(), body = text.slice(open + 1, j - 1);
    nodes.push(/^@(media|supports|layer|container)\b/.test(prelude) ? { prelude, children: parse(body) } : { prelude, body });
    i = j;
  }
  return nodes;
}

/** Declarations of a rule body, split on semicolons outside brackets and quotes. */
export function decls(body) {
  const out = [];
  let depth = 0, quote = null, start = 0;
  for (let i = 0; i <= body.length; i++) {
    const c = body[i];
    if (quote) { if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(') depth++;
    else if (c === ')') depth--;
    else if ((c === ';' && !depth) || i === body.length) {
      const d = body.slice(start, i).trim();
      const colon = d.indexOf(':');
      if (colon > 0) out.push({ prop: d.slice(0, colon).trim(), value: d.slice(colon + 1).trim().replace(/\s+/g, ' ') });
      start = i + 1;
    }
  }
  return out;
}

export function print(nodes, indent = '') {
  return nodes.map((n) => (n.children
    ? `${indent}${n.prelude} {\n${print(n.children, `${indent}  `)}\n${indent}}`
    : n.raw != null ? `${indent}${n.prelude} { ${n.raw} }`
    : `${indent}${n.prelude.split(/\s*,\s*/).join(`,\n${indent}`)} {\n${n.decls.map((d) => `${indent}  ${d.prop}: ${d.value};`).join('\n')}\n${indent}}`)).join('\n\n');
}

const vars = (value) => [...value.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]);

/**
 * sheets: [{ css, keep }] where keep(token) says whether the block can set that class (".l") or
 * attribute ("[data-state=\"hover\"]"). roots: custom properties read from outside the CSS (JS).
 * Returns the trimmed CSS as one string, and what was dropped.
 */
export function trim(sheets, { roots = [] } = {}) {
  const dropped = { selectors: 0, rules: 0, properties: 0 };
  const walk = (nodes, keep) => nodes.flatMap((n) => {
    if (n.children) { const children = walk(n.children, keep); return children.length ? [{ ...n, children }] : []; }
    if (n.prelude.startsWith('@')) return [{ prelude: n.prelude, raw: n.body.replace(/\s+/g, ' ').trim() }];
    const all = n.prelude.split(',').map((s) => s.trim()).filter(Boolean);
    const live = all.filter((s) => (s.match(/\.[\w-]+|\[[^\]]+\]/g) ?? []).every(keep));
    dropped.selectors += all.length - live.length;
    if (!live.length) { dropped.rules++; return []; }
    return [{ prelude: live.join(', '), decls: decls(n.body) }];
  });
  let tree = sheets.flatMap((s) => walk(parse(s.css), s.keep));

  // Custom properties: keep what something reads. Start from ordinary declarations and from JS.
  const flat = (nodes) => nodes.flatMap((n) => (n.children ? flat(n.children) : n.decls ?? []));
  const reached = new Set(roots);
  const all = flat(tree);
  // Keyframes and other raw blocks read tokens too.
  const raws = (nodes) => nodes.flatMap((n) => (n.children ? raws(n.children) : n.raw != null ? [n.raw] : []));
  for (const raw of raws(tree)) vars(raw).forEach((v) => reached.add(v));
  for (const d of all) if (!d.prop.startsWith('--')) vars(d.value).forEach((v) => reached.add(v));
  for (let grew = true; grew;) {
    grew = false;
    for (const d of all) if (d.prop.startsWith('--') && reached.has(d.prop)) for (const v of vars(d.value)) if (!reached.has(v)) { reached.add(v); grew = true; }
  }
  const prune = (nodes) => nodes.flatMap((n) => {
    if (n.children) { const children = prune(n.children); return children.length ? [{ ...n, children }] : []; }
    if (!n.decls) return [n];
    const kept = n.decls.filter((d) => !d.prop.startsWith('--') || reached.has(d.prop));
    dropped.properties += n.decls.length - kept.length;
    return kept.length ? [{ ...n, decls: kept }] : [];
  });
  tree = prune(tree);

  // Rules with the same selector in the same place (several :root blocks) become one.
  const merge = (nodes) => {
    const out = [], seen = new Map();
    for (const n of nodes) {
      if (n.children) { out.push({ ...n, children: merge(n.children) }); seen.clear(); continue; }
      // Only :root is merged: it holds nothing but custom properties, so order between them is free
      // as long as a later value still wins.
      if (n.prelude === ':root' && seen.has(':root')) {
        const into = seen.get(':root');
        for (const d of n.decls) { const at = into.decls.findIndex((x) => x.prop === d.prop); if (at >= 0) into.decls.splice(at, 1); into.decls.push(d); }
        continue;
      }
      const copy = n.decls ? { ...n, decls: [...n.decls] } : n;
      if (n.prelude === ':root') seen.set(':root', copy);
      out.push(copy);
    }
    return out;
  };
  return { css: print(merge(tree)), dropped };
}

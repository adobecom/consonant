#!/usr/bin/env node
// Read the category router as the final homepage design draws it, at each width, from Figma's REST
// API: every layer's size, place, layout, color, radius, text style and the variables bound to
// them. Also the page panel it sits in ("Body": white, rounded top corners, overlapping the hero).
// Writes contracts/acom/category-router/category-router.figma.evidence.json. Evidence is read,
// never typed: run this again when the design changes. FIGMA_ACCESS_TOKEN comes from the repo's .env.
//   node scripts/read-figma-category-router.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(PKG, 'contracts/acom/category-router/category-router.figma.evidence.json');
const FILE = 'fMKQndDRSNu4yTjDYyiQoN'; // Home — A.com, page Home — Final (8450:13352)
// The section, and the page panel around it, per width (design frame names in brackets).
const FRAMES = {
  375: { section: '8473:16613', panel: '8473:16612' }, // Section – Audience Router, Body
  1024: { section: '8473:18202', panel: '8473:18201' }, // Section - Hub Router, Body
  1440: { section: '8473:17134', panel: '8473:17133' },
  1920: { section: '8473:17667', panel: '8473:17666' },
};

const envFile = join(PKG, '..', '.env');
const token = process.env.FIGMA_ACCESS_TOKEN
  ?? (existsSync(envFile) ? /^FIGMA_ACCESS_TOKEN=(.*)$/m.exec(readFileSync(envFile, 'utf8'))?.[1]?.trim().replace(/^["']|["']$/g, '') : null);
if (!token) { console.error('FIGMA_ACCESS_TOKEN is not set (looked in the environment and in .env).'); process.exit(2); }
const get = async (path) => {
  const res = await fetch(`https://api.figma.com/v1/${path}`, { headers: { 'X-Figma-Token': token } });
  if (!res.ok) throw new Error(`Figma answered ${res.status} for ${path.split('?')[0]}`);
  return res.json();
};

const ids = Object.values(FRAMES).flatMap((f) => [f.section, f.panel]);
const data = await get(`files/${FILE}/nodes?ids=${ids.join(',')}&geometry=paths`);
// Variable names: local and the library variables this file uses.
let varNames = {};
try {
  const v = await get(`files/${FILE}/variables/local`);
  varNames = Object.fromEntries(Object.values(v.meta.variables).map((x) => [x.id, x.name]));
} catch (e) { console.error(`variables not read (${e.message}); bound variables are kept as ids`); }
const styleNames = Object.fromEntries(Object.values(data.nodes).flatMap((n) => Object.entries(n.styles ?? {}).map(([id, s]) => [id, s.name])));
const componentNames = Object.fromEntries(Object.values(data.nodes).flatMap((n) => Object.entries(n.components ?? {}).map(([id, c]) => [id, c.name])));

const r = (v) => (v == null ? undefined : Math.round(v * 100) / 100);
const hex = (c, o = 1) => c && `#${[c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')}${(c.a ?? 1) * o < 1 ? Math.round((c.a ?? 1) * o * 255).toString(16).padStart(2, '0') : ''}`;
const varName = (b) => (b?.id ? varNames[b.id] ?? b.id : undefined);
const bound = (bv = {}) => {
  const out = {};
  for (const [k, v] of Object.entries(bv)) {
    if (Array.isArray(v)) out[k] = v.map(varName);
    else if (v?.id) out[k] = varName(v);
  }
  return Object.keys(out).length ? out : undefined;
};
const paints = (list = []) => list.filter((p) => p.visible !== false).map((p) => ({
  type: p.type,
  ...(p.type === 'SOLID' ? { color: hex(p.color, p.opacity ?? 1), variable: varName(p.boundVariables?.color) } : {}),
  ...(p.type === 'IMAGE' ? { scale: p.scaleMode } : {}),
  ...(p.type.startsWith('GRADIENT') ? { stops: p.gradientStops.map((g) => ({ at: r(g.position), color: hex(g.color), variable: varName(g.boundVariables?.color) })) } : {}),
  ...(p.opacity != null && p.opacity < 1 && p.type !== 'SOLID' ? { opacity: r(p.opacity) } : {}),
}));

function node(n, origin) {
  const box = n.absoluteBoundingBox;
  const out = {
    id: n.id, name: n.name, type: n.type,
    ...(n.visible === false ? { hidden: true } : {}),
    x: r(box.x - origin.x), y: r(box.y - origin.y), w: r(box.width), h: r(box.height),
  };
  if (n.layoutMode && n.layoutMode !== 'NONE') {
    out.layout = {
      mode: n.layoutMode, gap: n.itemSpacing ?? 0,
      padding: [n.paddingTop ?? 0, n.paddingRight ?? 0, n.paddingBottom ?? 0, n.paddingLeft ?? 0],
      main: n.primaryAxisAlignItems ?? 'MIN', cross: n.counterAxisAlignItems ?? 'MIN',
      ...(n.layoutWrap === 'WRAP' ? { wrap: true } : {}),
    };
  }
  if (n.layoutSizingHorizontal) out.sizing = [n.layoutSizingHorizontal, n.layoutSizingVertical];
  if (n.cornerRadius || n.rectangleCornerRadii) out.radius = n.rectangleCornerRadii ?? n.cornerRadius;
  if (n.clipsContent) out.clips = true;
  if (n.opacity != null && n.opacity < 1) out.opacity = r(n.opacity);
  const f = paints(n.fills); if (f.length) out.fills = f;
  const s = paints(n.strokes); if (s.length) { out.strokes = s; out.strokeWeight = n.strokeWeight; }
  if (n.effects?.some((e) => e.visible !== false)) out.effects = n.effects.filter((e) => e.visible !== false).map((e) => ({ type: e.type, radius: e.radius, offset: e.offset, color: hex(e.color) }));
  if (n.type === 'TEXT') {
    const st = n.style ?? {};
    out.text = {
      characters: n.characters.slice(0, 160),
      style: styleNames[n.styles?.text] ?? null,
      family: st.fontFamily, weight: st.fontWeight, size: st.fontSize, line: r(st.lineHeightPx),
      tracking: r(st.letterSpacing), align: st.textAlignHorizontal,
      ...(st.textTruncation === 'ENDING' ? { truncate: st.maxLines ?? true } : {}),
    };
  }
  if (n.type === 'INSTANCE') out.component = componentNames[n.componentId] ?? n.componentId;
  const b = bound(n.boundVariables); if (b) out.variables = b;
  // Inside an instance only the first level matters for layout; the component's own file says the rest.
  if (n.children && n.type !== 'INSTANCE') out.children = n.children.map((c) => node(c, origin));
  else if (n.children && n.type === 'INSTANCE') out.children = n.children.filter((c) => c.visible !== false).map((c) => ({ name: c.name, type: c.type, ...(c.type === 'TEXT' ? { text: c.characters.slice(0, 80) } : {}) }));
  return out;
}

const evidence = { $comment: 'Read from Figma by scripts/read-figma-category-router.mjs. Do not edit.', file: FILE, read: new Date().toISOString().slice(0, 10), widths: {} };
for (const [width, f] of Object.entries(FRAMES)) {
  const section = data.nodes[f.section]?.document;
  const panel = data.nodes[f.panel]?.document;
  if (!section || !panel) { console.error(`${width}: node not found`); process.exit(1); }
  const panelNode = node({ ...panel, children: undefined }, panel.absoluteBoundingBox);
  panelNode.sections = panel.children.map((c) => ({ id: c.id, name: c.name, y: r(c.absoluteBoundingBox.y - panel.absoluteBoundingBox.y), h: r(c.absoluteBoundingBox.height), ...(c.visible === false ? { hidden: true } : {}) }));
  evidence.widths[width] = { panel: panelNode, section: node(section, section.absoluteBoundingBox) };
}
writeFileSync(OUT, `${JSON.stringify(evidence, null, 2)}\n`);
const count = (n) => 1 + (n.children ?? []).reduce((a, c) => a + count(c), 0);
for (const [w, e] of Object.entries(evidence.widths)) console.log(`${w}: ${count(e.section)} layers, section ${e.section.w}x${e.section.h}, panel radius ${JSON.stringify(e.panel.radius)}`);
console.log(`Wrote ${OUT.replace(PKG, '')}`);

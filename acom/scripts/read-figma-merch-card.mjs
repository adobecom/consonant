#!/usr/bin/env node
// Design evidence for the merch card: the CC Pro plans redesign ("Plans — A.com",
// brgxjoNmioT7z6zFk1QHbR, page "↳ December 2026 Updates", section "Merch Cards", Individuals tab).
// For each width frame it finds one card (default: Photoshop-Card) and reads every layer: box
// relative to the card, auto layout, fills, strokes, radius, text and its style, bound variables,
// and for instances the component and library it comes from (to see which parts are Spectrum 2's).
// REST API, FIGMA_ACCESS_TOKEN from the repo's .env (never printed).
//   node scripts/read-figma-merch-card.mjs [--card=Photoshop-Card]
// Writes contracts/acom/merch-card/merch-card.figma.evidence.json.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const ENV = join(PKG, '../.env');
const token = process.env.FIGMA_ACCESS_TOKEN ?? (existsSync(ENV) ? readFileSync(ENV, 'utf8').match(/^FIGMA_ACCESS_TOKEN=["']?([^"'\n]+)/m)?.[1] : null);
if (!token) { console.error('FIGMA_ACCESS_TOKEN is not set (repo .env)'); process.exit(2); }
const FILE = 'brgxjoNmioT7z6zFk1QHbR';
const CARD = process.argv.find((a) => a.startsWith('--card='))?.slice(7) ?? 'Photoshop-Card';
// Individuals tab frames, per width.
const FRAMES = { 2560: '19129:66094', 1280: '19129:66426', 1024: '19129:66758', 768: '19129:67090', 375: '19129:67422' };
const api = async (path) => { const r = await fetch(`https://api.figma.com/v1/${path}`, { headers: { 'X-Figma-Token': token } }); if (!r.ok) throw new Error(`${r.status} ${path}`); return r.json(); };

const res = await api(`files/${FILE}/nodes?ids=${Object.values(FRAMES).join(',')}`);
const comps = {}; const sets = {}; const styles = {};
for (const v of Object.values(res.nodes)) { Object.assign(comps, v.components); Object.assign(sets, v.componentSets); Object.assign(styles, v.styles); }

const rgba = (c, o = 1) => c && `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, ${Math.round((c.a ?? 1) * o * 100) / 100})`;
const paints = (ps) => (ps ?? []).filter((p) => p.visible !== false).map((p) => (p.type === 'SOLID' ? rgba(p.color, p.opacity ?? 1) : p.type));
function read(n, origin) {
  const b = n.absoluteBoundingBox ?? {};
  const o = {
    name: n.name, type: n.type, box: [b.x - origin.x, b.y - origin.y, b.width, b.height].map((v) => Math.round(v * 10) / 10),
  };
  if (n.visible === false) o.hidden = true;
  if (n.layoutMode && n.layoutMode !== 'NONE') o.layout = { mode: n.layoutMode, gap: n.itemSpacing, padding: [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft], align: [n.primaryAxisAlignItems, n.counterAxisAlignItems], sizing: [n.layoutSizingHorizontal, n.layoutSizingVertical] };
  const f = paints(n.fills); if (f.length) o.fills = f;
  const s = paints(n.strokes); if (s.length) o.strokes = { paints: s, weight: n.strokeWeight };
  if (n.cornerRadius) o.radius = n.cornerRadius;
  if (n.boundVariables && Object.keys(n.boundVariables).length) o.vars = Object.fromEntries(Object.entries(n.boundVariables).map(([k, v]) => [k, (Array.isArray(v) ? v : [v]).map((x) => x.id)]));
  if (n.type === 'TEXT') {
    const st = n.style ?? {};
    o.text = n.characters; o.type = { family: st.fontFamily, style: st.fontStyle, weight: st.fontWeight, size: st.fontSize, lineHeight: st.lineHeightPx, letterSpacing: st.letterSpacing };
    if (n.styles?.text) o.textStyle = styles[n.styles.text]?.name;
  }
  if (n.type === 'INSTANCE') {
    const c = comps[n.componentId] ?? {};
    o.component = { name: c.name, set: sets[c.componentSetId]?.name, remote: !!c.remote, key: c.key };
    if (n.componentProperties) o.props = Object.fromEntries(Object.entries(n.componentProperties).map(([k, v]) => [k.replace(/#.*/, ''), v.value]));
  }
  if (n.children && n.type !== 'INSTANCE') o.children = n.children.map((c) => read(c, origin));
  return o;
}
const find = (n, name) => (n.name === name ? n : (n.children ?? []).map((c) => find(c, name)).find(Boolean));

const out = { file: FILE, page: '↳ December 2026 Updates', section: 'Merch Cards / Individuals Tab', card: CARD, read: new Date().toISOString(), widths: {} };
for (const [w, id] of Object.entries(FRAMES)) {
  const frame = res.nodes[id].document;
  const card = find(frame, CARD);
  if (!card) { console.log(`${w}: no ${CARD}`); continue; }
  const row = find(frame, 'Card Container');
  out.widths[w] = { frame: { id, name: frame.name, size: [frame.absoluteBoundingBox.width, frame.absoluteBoundingBox.height] }, row: row && read({ ...row, children: undefined }, frame.absoluteBoundingBox), cardId: card.id, card: read(card, card.absoluteBoundingBox) };
  console.log(`${w}: ${card.id} ${card.absoluteBoundingBox.width}x${card.absoluteBoundingBox.height}`);
}
// Which library components the card uses, and how often.
const used = {};
const walk = (n) => { if (n.component) { const k = `${n.component.set ?? n.component.name}${n.component.remote ? ' (library)' : ' (local)'}`; used[k] = (used[k] ?? 0) + 1; } (n.children ?? []).forEach(walk); };
Object.values(out.widths).forEach((v) => walk(v.card));
out.componentsUsed = used;
mkdirSync(join(PKG, 'contracts/acom/merch-card'), { recursive: true });
writeFileSync(join(PKG, 'contracts/acom/merch-card/merch-card.figma.evidence.json'), `${JSON.stringify(out, null, 1)}\n`);
console.log('components used:', JSON.stringify(used, null, 1));

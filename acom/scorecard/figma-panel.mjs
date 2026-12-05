#!/usr/bin/env node
// Prints a figma_execute script that builds, or rebuilds in place, the scorecard panel on the
// homepage-rebuild board (file BbK14RqKK7Cz1NoXl8AVnj, page "Homepage rebuild"). The panel is
// data: it comes from generated/scorecard/latest.json, history.jsonl and FINDINGS.md, so it is
// never edited by hand. Run after a full scorecard run:
//   node scorecard/figma-panel.mjs > /tmp/panel.js   then pass the file's text to figma_execute.
// The section is found by plugin data (acom-scorecard=panel), so a rebuild keeps its place.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const latest = JSON.parse(readFileSync(join(HERE, '../generated/scorecard/latest.json'), 'utf8'));
const history = readFileSync(join(HERE, 'history.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));

// The latest dated section of FINDINGS.md, as { heading, items: [{ kind, text }] }.
const findings = (() => {
  const md = existsSync(join(HERE, 'FINDINGS.md')) ? readFileSync(join(HERE, 'FINDINGS.md'), 'utf8') : '';
  const sec = md.split(/^## /m)[1];
  if (!sec) return null;
  const [heading, ...rest] = sec.split('\n');
  const items = [];
  let kind = '';
  for (const line of rest) {
    const h = line.match(/^### (.+)/);
    if (h) kind = h[1];
    const b = line.match(/^- (.+)/);
    if (b) items.push({ kind, text: b[1].replace(/\*\*|`/g, '') });
    else if (/^ {2}\S/.test(line) && items.length) items.at(-1).text += ` ${line.trim().replace(/\*\*|`/g, '')}`;
  }
  return { heading: heading.trim(), items };
})();

const fmt = (v, unit) => (v == null ? '—' : typeof v === 'boolean' ? (v ? 'yes' : 'no') : `${v.toLocaleString('en-US')}${unit && unit !== '%' ? ` ${unit}` : unit ?? ''}`);
const word = { pass: 'pass', fail: 'FAIL', info: 'tracked', 'not-run': 'not run' };
const section = (id) => latest.results.find((r) => r.id === id);
const rows = (id, keep = () => true) => (section(id)?.metrics ?? []).filter(keep).map((m) => [m.label, fmt(m.ours, m.unit), fmt(m.milo, m.unit), `${word[m.status]}${m.regressed ? ' · changed' : ''}`]);

const data = {
  date: latest.at.slice(0, 10),
  stamp: `${latest.at.slice(0, 16).replace('T', ' ')} UTC · commit ${latest.commit}${latest.dirty ? ' + uncommitted work' : ''} · ${latest.runs} loads per number`,
  counts: `${latest.counts.pass} pass · ${latest.counts.fail} fail · ${latest.counts.info} tracked · ${latest.counts.regressed} changed since the last run`,
  future: [
    { title: 'Speed and weight', head: ['Measure', 'Ours', "Milo's own", 'Result'], rows: rows('performance', (m) => !/^(style|layout|script|errors)-/.test(m.id)) },
    { title: 'Accessibility', head: ['Measure', 'Ours', "Milo's own", 'Result'], rows: rows('accessibility') },
    { title: 'Looks', head: ['Measure', 'Ours vs Milo', '', 'Result'], rows: rows('visual') },
    { title: 'Lighthouse on our machine (local lab)', head: ['Measure', 'Ours', "Milo's own", 'Result'], rows: rows('lighthouse', (m) => !/^bp-/.test(m.id)) },
    { title: 'Layout shift at every width (local lab)', head: ['Width', 'Ours', "Milo's own", 'Result'], rows: rows('stability') },
    { title: 'Existing checks', head: ['Check', 'Holds', '', 'Result'], rows: rows('gates') },
  ],
  field: { title: 'Live adobe.com today: field and remote lab', head: ['Measure', '', 'adobe.com', 'Result'], rows: rows('field') },
  current: { title: 'Current Milo: S2A token sets (MWPW-206973)', head: ['Measure', 'css/dev', 'css/core', 'Result'], rows: rows('tokens', (m) => m.id !== 'sync-note') },
  trend: history.slice(-12).map((h) => [h.at.slice(0, 16).replace('T', ' '), h.commit + (h.dirty ? '+' : ''), String(h.counts.pass), String(h.counts.fail), String(h.counts.regressed)]),
  findings,
};

const script = `
const DATA = ${JSON.stringify(data)};
const page = figma.root.children.find((p) => p.name.includes('Homepage rebuild'));
await figma.setCurrentPageAsync(page);
const styles = await figma.getLocalTextStylesAsync();
const style = (name) => styles.find((s) => s.name === 's2a/typography/' + name);
const S = { eyebrow: style('eyebrow'), h3: style('heading/heading-3'), h5: style('heading/heading-5'), body: style('body/body-lg'), label: style('label') };
await Promise.all(Object.values(S).map((s) => figma.loadFontAsync(s.fontName)));

// Paints: bound to the S2A variables, with literals that match the Dark mode. Copied once from the
// data-attributes decision panel, then kept on the section so later rebuilds don't depend on it.
let section = page.findOne((n) => n.type === 'SECTION' && n.getPluginData('acom-scorecard') === 'panel');
let P = section && section.getPluginData('paints') ? JSON.parse(section.getPluginData('paints')) : null;
if (!P) {
  const ref = await figma.getNodeByIdAsync('16703:199815');
  const panel = ref.children[0], table = panel.children[3].children[1].children[1];
  P = { bg: ref.fills, text: panel.children[1].fills, subtle: panel.children[0].fills, head: table.children[0].fills, line: table.strokes, modes: ref.explicitVariableModes };
}
const collections = await Promise.all(Object.keys(P.modes).map((id) => figma.variables.getVariableCollectionByIdAsync(id)));

if (!section) {
  const anchor = await figma.getNodeByIdAsync('16703:199814');
  section = figma.createSection();
  section.x = anchor.x + anchor.width + 200; section.y = anchor.y;
}
section.name = 'acom scorecard: router marquee vs Milo (kept over time)';
section.setPluginData('acom-scorecard', 'panel');
section.setPluginData('paints', JSON.stringify(P));
for (const c of [...section.children]) c.remove();

const text = async (chars, s, fill, width) => {
  const t = figma.createText();
  t.characters = chars;
  await t.setTextStyleIdAsync(s.id);
  t.fills = fill;
  if (width) { t.resize(width, t.height); t.textAutoResize = 'HEIGHT'; } else t.textAutoResize = 'WIDTH_AND_HEIGHT';
  t.name = '.text';
  return t;
};
const stack = (name, dir, gap) => { const f = figma.createFrame(); f.name = name; f.layoutMode = dir; f.itemSpacing = gap; f.fills = []; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; return f; };

const W = 1100;
const table = async (head, rows, widths) => {
  const t = stack('.doc-table', 'VERTICAL', 0);
  t.strokes = P.line; t.strokeWeight = 1; t.cornerRadius = 12; t.clipsContent = true;
  const line = async (cells, isHead) => {
    const r = stack(isHead ? '.head' : '.row', 'HORIZONTAL', 0);
    if (isHead) r.fills = P.head; else { r.strokes = P.line; r.strokeTopWeight = 1; r.strokeBottomWeight = 0; r.strokeLeftWeight = 0; r.strokeRightWeight = 0; }
    for (let i = 0; i < widths.length; i++) {
      const c = stack('.cell', 'VERTICAL', 0);
      c.paddingTop = c.paddingBottom = c.paddingLeft = c.paddingRight = 10;
      c.counterAxisSizingMode = 'FIXED'; c.resize(widths[i], 10); c.primaryAxisSizingMode = 'AUTO';
      c.appendChild(await text(cells[i] ?? '', isHead ? S.label : S.body, isHead ? P.subtle : P.text, widths[i] - 20));
      r.appendChild(c);
    }
    t.appendChild(r);
  };
  await line(head, true);
  for (const r of rows) await line(r, false);
  return t;
};
const block = async (title, head, rows, widths) => { const b = stack('.block', 'VERTICAL', 16); b.appendChild(await text(title, S.h5, P.text)); b.appendChild(await table(head, rows, widths)); return b; };

const frame = stack('acom scorecard', 'VERTICAL', 40);
frame.paddingTop = frame.paddingBottom = frame.paddingLeft = frame.paddingRight = 96;
frame.fills = P.bg;
section.appendChild(frame);
frame.x = 80; frame.y = 80;
for (const c of collections) frame.setExplicitVariableModeForCollection(c, P.modes[c.id]);

frame.appendChild(await text('Scorecard · ' + DATA.date, S.eyebrow, P.subtle));
frame.appendChild(await text('Our router marquee against Milo\\'s own, measured every night', S.h3, P.text));
frame.appendChild(await text('Same content, same Milo loader, same machine. Lab numbers, median of several loads; phone at 4x slower CPU. This panel is rebuilt from the results, never edited by hand.', S.body, P.subtle, 900));
frame.appendChild(await text(DATA.counts, S.h5, P.text));
frame.appendChild(await text(DATA.stamp, S.body, P.subtle, 900));

const cols = stack('.columns', 'HORIZONTAL', 64);
frame.appendChild(cols);
const left = stack('.future', 'VERTICAL', 40), right = stack('.current', 'VERTICAL', 40);
cols.appendChild(left); cols.appendChild(right);
left.appendChild(await text('Future state: acom on Spectrum 2', S.h5, P.text));
const four = [520, 180, 180, 220];
for (const s of DATA.future) left.appendChild(await block(s.title, s.head, s.rows, four));

right.appendChild(await text('Over time', S.h5, P.text));
right.appendChild(await table(['Run', 'Commit', 'Pass', 'Fail', 'Changed'], DATA.trend.slice().reverse(), [300, 200, 200, 200, 200]));
if (DATA.findings) {
  right.appendChild(await text('Findings · ' + DATA.findings.heading, S.h5, P.text));
  right.appendChild(await table(['', 'What we found'], DATA.findings.items.map((i) => [i.kind, i.text]), [240, 860]));
}
right.appendChild(await block(DATA.field.title, DATA.field.head, DATA.field.rows, four));
right.appendChild(await text('Lab is a test load under fixed conditions, here or on Google\\'s servers. Field is real visits. The full map of who measures adobe.com, and how, is in acom/scorecard/MEASUREMENT.md.', S.body, P.subtle, 900));
right.appendChild(await block(DATA.current.title, DATA.current.head, DATA.current.rows, four));
right.appendChild(await text('About Milo as it is today, kept apart from acom. acom\\'s tokens are Spectrum 2\\'s plus its own --acom-* layer.', S.body, P.subtle, 900));

section.resizeWithoutConstraints(frame.width + 160, frame.height + 160);
return { section: section.id, frame: frame.id, w: frame.width, h: frame.height };
`;
process.stdout.write(script);

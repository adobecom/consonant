#!/usr/bin/env node
// Read the type the final homepage design uses, section by section, at each width, from Figma's
// REST API. Writes contracts/acom/typography/typography.figma.evidence.json. Evidence is read, never
// typed: run this again when the design changes. FIGMA_ACCESS_TOKEN comes from the repo's .env.
//   node scripts/read-figma-type.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(PKG, 'contracts/acom/typography/typography.figma.evidence.json');
const FILE = 'fMKQndDRSNu4yTjDYyiQoN'; // Home — A.com
const PAGE = 'Home — Final (8450:13352)';
// One frame per section per width. Add a section here when its block is built.
const SECTIONS = {
  'category-router': { 375: '8473:16613', 1024: '8473:18202', 1440: '8473:17134', 1920: '8473:17667' },
  'whats-new': { 375: '8473:16727', 1024: '8473:18328', 1440: '8473:17209', 1920: '8473:17744' },
};

const envFile = join(PKG, '..', '.env');
const token = process.env.FIGMA_ACCESS_TOKEN
  ?? (existsSync(envFile) ? /^FIGMA_ACCESS_TOKEN=(.*)$/m.exec(readFileSync(envFile, 'utf8'))?.[1]?.trim().replace(/^["']|["']$/g, '') : null);
if (!token) { console.error('FIGMA_ACCESS_TOKEN is not set (looked in the environment and in .env).'); process.exit(2); }

const ids = Object.values(SECTIONS).flatMap((s) => Object.values(s));
const res = await fetch(`https://api.figma.com/v1/files/${FILE}/nodes?ids=${ids.join(',')}`, { headers: { 'X-Figma-Token': token } });
if (!res.ok) { console.error(`Figma answered ${res.status}`); process.exit(1); }
const data = await res.json();
const styleNames = Object.fromEntries(Object.values(data.nodes).flatMap((n) => Object.entries(n.styles ?? {}).map(([id, s]) => [id, s.name])));

const round = (v) => (v == null ? null : Math.round(v * 100) / 100);
const sections = {};
for (const [section, widths] of Object.entries(SECTIONS)) {
  sections[section] = {};
  for (const [width, id] of Object.entries(widths)) {
    const root = data.nodes[id]?.document;
    if (!root) { console.error(`${section} ${width}: node ${id} not found`); process.exit(1); }
    const styles = new Map();
    const unstyled = [];
    const walk = (n) => {
      if (n.type === 'TEXT' && n.visible !== false) {
        const s = n.style ?? {};
        const name = styleNames[n.styles?.text] ?? null;
        const values = { family: s.fontFamily, weight: s.fontWeight, size: round(s.fontSize), line: round(s.lineHeightPx), tracking: round(s.letterSpacing ?? 0) };
        const sample = n.characters.replace(/\s+/g, ' ').trim().slice(0, 48);
        if (!name) unstyled.push({ node: n.id, sample, ...values });
        else {
          const key = `${name}|${JSON.stringify(values)}`;
          if (!styles.has(key)) styles.set(key, { style: name, ...values, boundVariables: Object.keys(n.boundVariables ?? {}).sort(), nodes: [], samples: [] });
          const e = styles.get(key);
          e.nodes.push(n.id);
          if (e.samples.length < 3) e.samples.push(sample);
        }
      }
      for (const c of n.children ?? []) walk(c);
    };
    walk(root);
    sections[section][width] = { node: id, frame: root.name, styles: [...styles.values()], unstyledText: unstyled.length, unstyledSamples: unstyled.slice(0, 5) };
  }
}

const evidence = {
  $schema: 'acom-figma-type-evidence/1',
  extractedAt: new Date().toISOString(),
  extractor: { script: 'acom/scripts/read-figma-type.mjs', version: '1' },
  source: { file: FILE, page: PAGE },
  note: 'Text styles as Figma resolves them in each frame. Unstyled text is counted, not used: it is picture content (app screenshots drawn as layers) or a hand-set value.',
  sections,
};
writeFileSync(OUT, `${JSON.stringify(evidence, null, 2)}\n`);
for (const [section, widths] of Object.entries(sections)) for (const [w, s] of Object.entries(widths)) console.log(`${section} ${w}: ${s.styles.length} styles, ${s.unstyledText} unstyled text layers`);
console.log(`Wrote ${OUT.replace(PKG, '')}`);

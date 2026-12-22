#!/usr/bin/env node
// Lays what acom ships (milo/) into a Milo checkout, in Milo's own folder layout, so a Milo
// engineer can read it and diff it against Milo's main. Never run against context/milo (the
// read-only reference): use a separate clone.
//   node scripts/export-to-milo.mjs --to=<milo checkout> --step=add|register|swap
// add:      our block folders into libs/c2/blocks/acom-*/ and the shared sheet into
//           libs/c2/styles/acom-shared.css. No file of Milo's changes.
// register: our block names in C2_BLOCKS (libs/utils/utils.js), so a page that authors
//           'acom-news' finds it in Milo. The only edit to Milo's loader.
// swap:     demo only. Milo's own block files for the homepage blocks we replace are answered with
//           ours, under Milo's names (SWAPS in serve-milo.mjs), so the real homepage content draws
//           our blocks. Milo's rich-content is kept beside ours as rich-content.milo.*, for the
//           authored shapes ours hands back. The hero is not swapped yet: ours reads MAS fields as
//           Milo's does, but it has not been run from a Milo checkout against real MAS content.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SWAPS } from './serve-milo.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const to = arg('to') && resolve(arg('to')), step = arg('step');
if (!to || !['add', 'register', 'swap'].includes(step)) { console.log('usage: --to=<milo checkout> --step=add|register|swap'); process.exit(1); }
if (to === resolve(PKG, '../context/milo')) { console.log('Not into context/milo: that checkout is the read-only reference. Use a separate clone.'); process.exit(1); }
const c2 = join(to, 'libs/c2');
if (!existsSync(join(c2, 'blocks/news/news.js'))) { console.log(`${to} does not look like a Milo checkout (no libs/c2/blocks/news).`); process.exit(1); }

const ours = readdirSync(join(PKG, 'milo/blocks')).filter((n) => n.startsWith('acom-')).sort();
const read = (name, ext) => readFileSync(join(PKG, `milo/blocks/${name}/${name}.${ext}`), 'utf8');
// Our rich-content hands some authored shapes back to Milo's. On the test server that is its own
// address with ?acom-fallback; in a Milo checkout it is a file.
const HAND_BACK = "`${import.meta.url.replace(/[^/?#]*([?#].*)?$/, '')}rich-content.${ext}?acom-fallback`";
const handBack = (js, file) => {
  if (!js.includes(HAND_BACK)) throw new Error('rich-content: the hand-back address was not found; export-to-milo needs updating');
  return js.replace(HAND_BACK, () => `new URL(\`${file}.\${ext}\`, import.meta.url).href`);
};
const written = [];
const write = (rel, body) => { const f = join(to, rel); mkdirSync(join(f, '..'), { recursive: true }); writeFileSync(f, body); written.push(rel); };

if (step === 'add') {
  for (const name of ours) for (const ext of ['js', 'css']) {
    let body = read(name, ext);
    if (name === 'acom-rich-content' && ext === 'js') body = handBack(body, '../rich-content/rich-content');
    write(`libs/c2/blocks/${name}/${name}.${ext}`, body);
  }
  write('libs/c2/styles/acom-shared.css', readFileSync(join(PKG, 'milo/styles/acom-shared.css'), 'utf8'));
  write('libs/c2/styles/acom-milo-rules.js', readFileSync(join(PKG, 'milo/styles/acom-milo-rules.js'), 'utf8'));
  write('libs/c2/styles/acom-milo-analytics.js', readFileSync(join(PKG, 'milo/styles/acom-milo-analytics.js'), 'utf8'));
}

if (step === 'register') {
  const rel = 'libs/utils/utils.js';
  const src = readFileSync(join(to, rel), 'utf8');
  const at = src.indexOf('const C2_BLOCKS = [\n');
  if (at < 0) throw new Error('C2_BLOCKS not found in libs/utils/utils.js');
  const head = at + 'const C2_BLOCKS = [\n'.length;
  // Ours first (acom-* sorts ahead of Milo's first name); Milo's own lines are left as they are.
  const add = ours.filter((n) => !src.includes(`  '${n}',\n`));
  write(rel, src.slice(0, head) + add.map((n) => `  '${n}',\n`).join('') + src.slice(head));
}

if (step === 'swap') {
  for (const [milo, name] of Object.entries(SWAPS)) {
    const dir = `libs/c2/blocks/${milo}`;
    if (milo === 'rich-content') for (const ext of ['js', 'css']) if (!existsSync(join(to, dir, `rich-content.milo.${ext}`))) { copyFileSync(join(to, dir, `rich-content.${ext}`), join(to, dir, `rich-content.milo.${ext}`)); written.push(`${dir}/rich-content.milo.${ext}`); }
    let js = read(name, 'js');
    if (milo === 'rich-content') js = handBack(js, './rich-content.milo');
    // Ours under its own name hands back to the kept original too, not to itself.
    if (milo === 'rich-content') write(`libs/c2/blocks/${name}/${name}.js`, handBack(read(name, 'js'), '../rich-content/rich-content.milo'));
    // Milo's loader calls the default export with the block; our CSS keys on our own class.
    const fn = js.match(/export default (?:async )?function (\w+)\b/)[1];
    js = `/* DEMO ONLY: ${name} answering for Milo's ${milo}. Built in adobecom/consonant (acom/). */\n${js.replace(/export default (async )?function (\w+)\b/, '$1function $2')}\nexport default function acomDemo(el) { el.classList.add('${name}'); return ${fn}(el); }\n`;
    write(`${dir}/${milo}.js`, js);
    write(`${dir}/${milo}.css`, `/* DEMO ONLY: ${name} answering for Milo's ${milo}. */\n${read(name, 'css')}`);
  }
}
console.log(`${step}: ${written.length} files\n${written.map((f) => `  ${f}`).join('\n')}`);

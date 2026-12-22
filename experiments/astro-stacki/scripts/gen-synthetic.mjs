#!/usr/bin/env node
// Writes N synthetic pages into src/content/synthetic/ (gitignored) for the build-time test. Each is
// a typed page entry like the homepage's sections, with its own text: a hero, a heading, news and a
// product grid (about half the homepage's blocks), so every page renders real components.
//   node scripts/gen-synthetic.mjs 10000
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const N = Number(process.argv[2] ?? 1000);
const C = fileURLToPath(new URL('../src/content/', import.meta.url));
const home = Object.fromEntries(readdirSync(C + 'home').map((f) => [f.replace(/^\d+-|\.json$/g, ''), JSON.parse(readFileSync(C + 'home/' + f, 'utf8'))]));
const pick = ['hero', 'heading', 'news', 'products'].map((k) => home[k]);
rmSync(C + 'synthetic', { recursive: true, force: true });
mkdirSync(C + 'synthetic', { recursive: true });
for (let i = 0; i < N; i++) {
  const tag = ` (${i})`;
  const sections = JSON.parse(JSON.stringify(pick, (k, v) => (typeof v === 'string' && ['text', 'title', 'body', 'eyebrow'].includes(k) ? v + tag : v)));
  writeFileSync(`${C}synthetic/${String(i).padStart(6, '0')}.json`, JSON.stringify({ title: `Synthetic page ${i}`, locale: ['en-US', 'de-DE', 'fr-FR', 'ja-JP'][i % 4], sections }));
}
console.log(`${N} synthetic pages`);

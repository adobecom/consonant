#!/usr/bin/env node
// The merch card's Lit output (src/blocks/merch-card/lit/merch-card.lit.js), bundled with Lit for a
// page that has no Lit of its own, minified, to generated/lit/merch-card.lit.js. Prints its weight
// (gzip -9) beside the plain block's. Run build-atoms.mjs first.
//   node scripts/build-merch-card-lit.mjs
import { build } from 'esbuild';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const out = join(PKG, 'generated/lit/merch-card.lit.js');
mkdirSync(join(PKG, 'generated/lit'), { recursive: true });
await build({ entryPoints: [join(PKG, 'src/blocks/merch-card/lit/merch-card.lit.js')], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: out, legalComments: 'none', logLevel: 'warning' });
const gz = (p) => gzipSync(readFileSync(p), { level: 9 }).length;
const plain = join(PKG, 'milo/blocks/acom-merch-card/acom-merch-card.js');
console.log(`Lit output: ${gz(out)} B gzip (${out.replace(PKG, '')})`);
try { console.log(`plain output: ${gz(plain)} B gzip (${plain.replace(PKG, '')})`); } catch { console.log('plain output: not built (npm run build:blocks)'); }

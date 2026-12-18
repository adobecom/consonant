#!/usr/bin/env node
// Builds one run of the drift experiment into the two files Milo loads: runs/<run>/dist/news.js
// (one ES module, its framework bundled in) and runs/<run>/dist/news.css. Also writes
// dist/own.js: the same code with the framework left out, so size compares the run's own code.
//   node experiments/drift-news/build-run.mjs --run=<name>
// A run's source is runs/<run>/src/: news.jsx (React), news.js (Lit or plain) and news.css.
import { build } from 'esbuild';
import { existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const run = process.argv.find((a) => a.startsWith('--run='))?.slice(6);
if (!run) { console.log('usage: --run=<name>'); process.exit(2); }
const dir = join(HERE, 'runs', run);
const entry = ['news.jsx', 'news.js', 'news.tsx'].map((f) => join(dir, 'src', f)).find(existsSync);
if (!entry) { console.log(`no src/news.jsx or src/news.js in runs/${run}`); process.exit(2); }
mkdirSync(join(dir, 'dist'), { recursive: true });
const FRAMEWORKS = ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'lit', 'lit/*', '@lit/*'];
const common = {
  entryPoints: [entry], bundle: true, format: 'esm', minify: true, jsx: 'automatic', target: 'es2022',
  define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.css': 'empty' }, logLevel: 'error',
  nodePaths: [join(HERE, '../../../node_modules')],
};
await build({ ...common, outfile: join(dir, 'dist/news.js') });
await build({ ...common, outfile: join(dir, 'dist/own.js'), external: FRAMEWORKS });
const css = join(dir, 'src/news.css');
if (existsSync(css)) copyFileSync(css, join(dir, 'dist/news.css'));
console.log(`built runs/${run}/dist`);

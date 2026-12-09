// The scorecard dashboard. Reads the committed scorecard results from acom/scorecard at build time.
// Base path for the Pages site: SCORECARD_BASE_PATH (e.g. /consonant/scorecard/), relative otherwise.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
const repo = fileURLToPath(new URL('../..', import.meta.url));

export default defineConfig({
  root,
  base: process.env.SCORECARD_BASE_PATH ?? './',
  server: { port: 6040, fs: { allow: [repo] } },
  preview: { port: 6040 },
  build: { outDir: fileURLToPath(new URL('../../dist/apps/scorecard', import.meta.url)), emptyOutDir: true },
});

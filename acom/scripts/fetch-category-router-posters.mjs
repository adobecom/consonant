#!/usr/bin/env node
// The category router's five real pictures, from adobe.com, for the overlay screenshots
// (scripts/overlay-category-router.mjs). The test page carries flat placeholder posters, and
// adobe.com refuses scripted downloads (403), so this opens each picture in headed Chrome, as the
// scorecard does, and saves it to test-assets/category-router/posters/<n>.png (gitignored).
//   node scripts/fetch-category-router-posters.mjs
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
// Where the fragment lives on adobe.com: its pictures are addressed from here.
const BASE = 'https://www.adobe.com/homepage/fragments/loggedout/redesign/default/everything-you-need/';
export const POSTER_DIR = `${PKG}test-assets/category-router/posters/`;
const urls = [...readFileSync(`${PKG}src/blocks/category-router/fixtures/live-fragment.plain.html`, 'utf8').matchAll(/src="(\.\/media_[^"?]+\.png)/g)]
  .map((m) => `${new URL(m[1], BASE).href}?width=1500&format=png&optimize=medium`);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(POSTER_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: false, channel: 'chrome' });
  const page = await browser.newPage();
  for (const [i, url] of urls.entries()) {
    const res = await page.goto(url, { timeout: 60000 });
    if (!res.ok()) throw new Error(`poster ${i + 1}: ${res.status()} ${url}`);
    const body = await res.body();
    writeFileSync(`${POSTER_DIR}${i + 1}.png`, body);
    console.log(`poster ${i + 1}: ${(body.length / 1024).toFixed(0)} KB`);
  }
  await browser.close();
}

#!/usr/bin/env node
// The category router's real pictures and videos, from adobe.com. adobe.com refuses scripted
// downloads (403), so this opens each file in headed Chrome, as the scorecard does. Two copies,
// both gitignored (Adobe's campaign assets):
//   - test-assets/category-router/posters/<n>.png: the five pictures, for the overlay screenshots
//     (scripts/overlay-category-router.mjs; the test page carries flat placeholders).
//   - src/blocks/category-router/fixtures/media/<name>: every picture and video under its own
//     name, for Storybook's "Live adobe.com" stories (without it they load from adobe.com, which
//     a headless browser is refused, so check:storybook needs it).
//   node scripts/fetch-category-router-posters.mjs
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
// Where the fragment lives on adobe.com: its pictures and videos are addressed from here.
const BASE = 'https://www.adobe.com/homepage/fragments/loggedout/redesign/default/everything-you-need/';
export const POSTER_DIR = `${PKG}test-assets/category-router/posters/`;
export const MEDIA_DIR = `${PKG}src/blocks/category-router/fixtures/media/`;
const fragment = readFileSync(`${PKG}src/blocks/category-router/fixtures/live-fragment.plain.html`, 'utf8');
const pictures = [...fragment.matchAll(/src="\.\/(media_[^"?]+\.png)/g)].map((m) => m[1]);
const videos = [...fragment.matchAll(/href="\.\/(media_[^"?]+\.mp4)"/g)].map((m) => m[1]);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(POSTER_DIR, { recursive: true });
  mkdirSync(MEDIA_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: false, channel: 'chrome' });
  const page = await browser.newPage();
  const get = async (url) => {
    const res = await page.goto(url, { timeout: 60000 });
    if (!res.ok()) throw new Error(`${res.status()} ${url}`);
    return res.body();
  };
  for (const [i, name] of pictures.entries()) {
    // The overlay copy at the design's size; Storybook's at the size the live page asks for.
    writeFileSync(`${POSTER_DIR}${i + 1}.png`, await get(`${BASE}${name}?width=1500&format=png&optimize=medium`));
    const body = await get(`${BASE}${name}?width=750&format=png&optimize=medium`);
    writeFileSync(`${MEDIA_DIR}${name}`, body);
    console.log(`picture ${i + 1}: ${(body.length / 1024).toFixed(0)} KB`);
  }
  for (const [i, name] of [...new Set(videos)].entries()) {
    // Fetched from the adobe.com picture page already open, so it is a same-site request.
    const bytes = await page.evaluate(async (u) => [...new Uint8Array(await (await fetch(u)).arrayBuffer())], `${BASE}${name}`);
    writeFileSync(`${MEDIA_DIR}${name}`, Buffer.from(bytes));
    console.log(`video ${i + 1}: ${(bytes.length / 1024).toFixed(0)} KB`);
  }
  await browser.close();
}

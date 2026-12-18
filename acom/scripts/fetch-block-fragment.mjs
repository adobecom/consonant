#!/usr/bin/env node
// A block's live content, as authors write it, and its pictures and videos, from adobe.com.
// adobe.com refuses scripted downloads (403), so a headed Chrome opens each file.
//   - src/blocks/<slug>/fixtures/live-fragment.plain.html   the fragment (committed: the content the block reads)
//   - src/blocks/<slug>/fixtures/media/<name>               every picture and video (gitignored: Adobe's campaign assets)
// The fragment URL comes from scripts/blocks.mjs.
//   node scripts/fetch-block-fragment.mjs --slug=<slug> [--no-media]
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { block } from './blocks.mjs';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const B = block();
const FIX = join(PKG, `src/blocks/${B.slug}/fixtures`);
const MEDIA = join(FIX, 'media');
mkdirSync(MEDIA, { recursive: true });

const browser = await chromium.launch({ headless: false, channel: 'chrome' });
const page = await browser.newPage();
try {
  const res = await page.goto(B.fragment, { timeout: 60000 });
  if (!res.ok()) throw new Error(`${res.status()} ${B.fragment}`);
  const html = await res.text();
  writeFileSync(join(FIX, 'live-fragment.plain.html'), html);
  const base = new URL('.', B.fragment).href;
  const pictures = [...new Set([...html.matchAll(/src="\.\/(media_[^"?]+\.(?:png|jpe?g|webp|gif))/g)].map((m) => m[1]))];
  const videos = [...new Set([...html.matchAll(/(?:href|src)="\.\/(media_[^"?]+\.mp4)/g)].map((m) => m[1]))];
  // Videos may also be authored on another host, in a link or in a picture's alt text
  // ("<url>.mp4#_autoplay | description"), the shape Milo turns into a video.
  const external = [...new Set([...html.matchAll(/(?:href|src|alt)="(https:\/\/[^"#| ]+\.mp4)/g)].map((m) => m[1]))];
  console.log(`fragment: ${(html.length / 1024).toFixed(1)} KB, ${pictures.length} pictures, ${videos.length} videos, ${external.length} videos on other hosts`);
  if (!process.argv.includes('--no-media')) {
    for (const name of pictures) {
      // The size the live page asks a 1920 screen for; enough for overlays and stories.
      const r = await page.goto(`${base}${name}?width=2000&format=png&optimize=medium`, { timeout: 60000 });
      if (!r.ok()) { console.log(`  picture ${name}: ${r.status()}`); continue; }
      const body = await r.body();
      writeFileSync(join(MEDIA, name), body);
      console.log(`  picture ${name}: ${(body.length / 1024).toFixed(0)} KB`);
    }
    for (const name of videos) {
      // Fetched from an adobe.com page already open, so it is a same-site request.
      const bytes = await page.evaluate(async (u) => [...new Uint8Array(await (await fetch(u)).arrayBuffer())], `${base}${name}`);
      writeFileSync(join(MEDIA, name), Buffer.from(bytes));
      console.log(`  video ${name}: ${(bytes.length / 1024).toFixed(0)} KB`);
    }
    for (const url of external) {
      // Authoring hosts (*.aem.page, *.aem.live) need a sign-in; Milo serves the same path from
      // adobe.com, which is what a visitor gets. Fetched from inside an adobe.com page (a same-site
      // request); opening a video as a page never finishes loading.
      const aem = /\.aem\.(page|live)$/.test(new URL(url).host);
      const src = aem ? `${new URL(B.fragment).origin}${new URL(url).pathname}` : url;
      const got = await page.evaluate(async (u) => { const r = await fetch(u); return r.ok ? [...new Uint8Array(await r.arrayBuffer())] : r.status; }, src);
      if (!Array.isArray(got)) { console.log(`  video ${src}: ${got}`); continue; }
      writeFileSync(join(MEDIA, url.split('/').pop()), Buffer.from(got));
      console.log(`  video ${url.split('/').pop()} (from ${new URL(src).host}): ${(got.length / 1024).toFixed(0)} KB`);
    }
  }
} finally { await browser.close(); }
console.log(`Wrote src/blocks/${B.slug}/fixtures/live-fragment.plain.html${process.argv.includes('--no-media') ? '' : ' and media/'}`);

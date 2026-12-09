#!/usr/bin/env node
// Shoots each What's New card's media from our build (Milo test page, motion off, icon and pause
// hidden, 2x) at 1920, 1440, 1024 and 375, for the Figma rebuild's pictures. Writes
// test-assets/screenshots/whats-new/figma/<width>/card<n>.png (gitignored).
//   node scripts/shoot-whats-new-media.mjs
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { start } from './serve-milo.mjs';
const OUT = new URL('../test-assets/screenshots/whats-new/figma/', import.meta.url).pathname;
const server = await start(6091); const b = await chromium.launch();
for (const w of [1920, 1440, 1024, 375]) {
  mkdirSync(`${OUT}${w}`, { recursive: true });
  const p = await b.newPage({ viewport: { width: w, height: 1200 }, reducedMotion: 'reduce', isMobile: w < 768, hasTouch: w < 768, deviceScaleFactor: 2 });
  await p.goto('http://localhost:6091/whats-new.html'); await p.locator('.acom-wn-card').first().waitFor();
  await p.mouse.move(1, 1);
  await p.evaluate(async () => { for (const c of document.querySelectorAll('.acom-wn-card')) { c.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 200)); } });
  await p.evaluate(() => Promise.all([...document.querySelectorAll('.acom-wn-card img')].filter((i) => i.checkVisibility()).map((i) => i.decode().catch(() => {}))));
  await p.evaluate(() => { const v = [...document.querySelectorAll('.acom-wn-card video')].find((x) => x.checkVisibility()); return v?.poster && Object.assign(new Image(), { src: v.poster }).decode(); });
  await p.addStyleTag({ content: '.acom-wn-icon, .acom-wn-pause { visibility: hidden !important }' });
  const media = p.locator('.acom-wn-card .acom-wn-media');
  const n = await media.count();
  const sizes = [];
  for (let i = 0; i < n; i++) { await media.nth(i).screenshot({ path: `${OUT}${w}/card${i}.png` }); sizes.push(await media.nth(i).evaluate((e) => `${e.offsetWidth}x${e.offsetHeight}`)); }
  console.log(w, sizes.join(' '));
  await p.close();
}
await b.close(); server.close();

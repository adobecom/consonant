#!/usr/bin/env node
// Copies what the site reuses from the rest of the repo into this project (read only on the source):
//   src/vendor/acom/...  acom's built block CSS and JS and the shared sheet (acom/milo)
//   src/vendor/milo/...  Milo's C2 foundation sheet, section and video sheets (context/milo/libs)
//   public/...           the fixture media, at the same paths the Milo test pages use
// Vendored rather than imported across the repo because Stacki Studio edits a copy of the project
// (studio/.studio/workspace), where paths that climb out of the project no longer resolve. On a real
// project these would come from an npm package.
import { cpSync, mkdirSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('../../../', import.meta.url));
const P = fileURLToPath(new URL('../public/', import.meta.url));
const V = fileURLToPath(new URL('../src/vendor/', import.meta.url));
const B = `${R}acom/src/blocks/`;

for (const b of ['acom-router-marquee', 'acom-rich-content', 'acom-category-router', 'acom-whats-new', 'acom-news', 'acom-products', 'acom-social-proof']) {
  mkdirSync(`${V}acom/blocks/${b}`, { recursive: true });
  for (const ext of ['js', 'css']) copyFileSync(`${R}acom/milo/blocks/${b}/${b}.${ext}`, `${V}acom/blocks/${b}/${b}.${ext}`);
}
mkdirSync(`${V}acom/styles`, { recursive: true });
copyFileSync(`${R}acom/milo/styles/acom-shared.css`, `${V}acom/styles/acom-shared.css`);
for (const f of ['c2/styles/styles.css', 'c2/blocks/section-metadata/section-metadata.css', 'blocks/video/video.css']) {
  mkdirSync(`${V}milo/${f.replace(/[^/]+$/, '')}`, { recursive: true });
  copyFileSync(`${R}context/milo/libs/${f}`, `${V}milo/${f}`);
}

cpSync(B + 'router-marquee/fixtures/icons', P + 'fixtures/icons', { recursive: true });
for (const slug of ['whats-new', 'social-proof', 'products']) {
  const d = `${B}${slug}/fixtures/media`;
  if (!existsSync(d)) { console.warn(`missing ${d}: run acom/scripts/fetch-block-fragment.mjs --slug=${slug}`); continue; }
  cpSync(d, `${P}media/${slug}`, { recursive: true });
  // Video files are asked for by name at the site root (/media_<hash>.mp4), as on the Milo page.
  for (const f of readdirSync(d).filter((n) => n.endsWith('.mp4'))) copyFileSync(`${d}/${f}`, P + f);
}
console.log('vendored acom + Milo files into src/vendor, media into public/');

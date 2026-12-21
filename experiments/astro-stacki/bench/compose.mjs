// Builds the two Milo homepage test pages from acom's per-block harness pages (read only):
//   home-milo.html  Milo's own blocks, Milo's loader
//   home-ours.html  acom blocks (drop-ins under Milo's names + acom-router-marquee), Milo's loader
// Order follows the live homepage: hero, category router, what's new, news, products, social proof.
// The "screen of space" spacer sections and the category router's stand-in hero are dropped.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const H = fileURLToPath(new URL('../../../acom/harness/milo/', import.meta.url));
const OUT = fileURLToPath(new URL('./pages/', import.meta.url));

export const ORDER = [
  ['milo.html', 'ours.html'],
  ['category-router-milo.html', 'category-router.html'],
  ['whats-new-milo.html', 'whats-new.html'],
  ['news-milo.html', 'news.html'],
  ['products-milo.html', 'products.html'],
  ['social-proof-milo.html', 'social-proof.html'],
];

export function mainOf(file) {
  let m = readFileSync(H + file, 'utf8').match(/<main>([\s\S]*)<\/main>/)[1];
  m = m.replace(/<!--[\s\S]*?-->/g, '');
  m = m.replace(/<div><p style="block-size: 100vh; margin: 0"><\/p><\/div>/g, '');
  // category router's stand-in hero (a dark 320px section): the real hero precedes it here
  m = m.replace(/<div>\s*<p style="block-size: 320px; margin: 0"><\/p>\s*<div class="section-metadata">[\s\S]*?<\/div><\/div><\/div>\s*<\/div>/, '');
  // ours.html / milo.html end with a "Next section" filler
  m = m.replace(/<div>\s*<h2>Next section<\/h2>[\s\S]*?<\/div>/, '');
  return m.trim();
}

const head = (title, swap) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>${swap ? '\n  <meta name="acom-libs" content="/swap-libs">' : ''}
  <meta name="foundation" content="c2">
  <meta name="header" content="off">
  <meta name="footer" content="off">
  <script src="/scripts/scripts.js" type="module"></script>
  <style>body { display: none; }</style>
</head>
<body>
  <header></header>
  <main>
`;
const tail = `
  </main>
  <footer></footer>
</body>
</html>
`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(OUT + 'home-milo.html', head("Homepage, Milo's own blocks", false) + ORDER.map(([m]) => mainOf(m)).join('\n') + tail);
  writeFileSync(OUT + 'home-ours.html', head('Homepage, acom blocks on Milo', true) + ORDER.map(([, o]) => mainOf(o)).join('\n') + tail);
  console.log('wrote', OUT);
}

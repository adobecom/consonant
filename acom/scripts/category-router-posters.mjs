// adobe.com's own posters for the category router's test page, which carries flat placeholders.
// Saved by scripts/fetch-category-router-posters.mjs (adobe.com refuses scripted downloads) into
// test-assets/category-router/posters/ (gitignored) and handed to the page from disk.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const POSTERS = fileURLToPath(new URL('../test-assets/category-router/posters/', import.meta.url));

if (!existsSync(`${POSTERS}1.png`)) throw new Error('no posters: run node scripts/fetch-category-router-posters.mjs first');

/** Puts the real posters on the page's cards and waits until every one has loaded. */
export async function useRealPosters(page) {
  await page.route('**/__acom-posters/*', (route) => route.fulfill({ contentType: 'image/png', body: readFileSync(`${POSTERS}${route.request().url().split('/').pop()}`) }));
  await page.evaluate(async () => {
    const cards = [...document.querySelectorAll('.acom-cr-card')];
    await Promise.all(cards.map((card, i) => {
      const url = `/__acom-posters/${i + 1}.png`;
      const video = card.querySelector('video'), img = card.querySelector('img.acom-cr-poster');
      if (video) video.poster = url; if (img) img.src = url;
      return new Promise((done) => { const probe = new Image(); probe.onload = probe.onerror = done; probe.src = url; });
    }));
  });
  await page.waitForTimeout(500);
}


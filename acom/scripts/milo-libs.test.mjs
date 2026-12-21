// C2-64: blocks reach Milo's helpers from where the page loaded Milo, not by a path relative to
// their own file. Same answer on Milo's path, a product's origin, a branch preview or our harness.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://www.adobe.com/products/photoshop.html' });
globalThis.document = dom.window.document;
let entries = [];
Object.defineProperty(globalThis, 'performance', { configurable: true, value: { getEntriesByType: () => entries.map((name) => ({ name })) } });

const blocks = Object.fromEntries(await Promise.all(['tabs', 'rich-content', 'merch-card'].map(async (slug) => [slug, (await import(`../src/blocks/${slug}/${slug}.js`)).miloLibs])));

const cases = [
  ['Milo on adobe.com', 'https://www.adobe.com/libs/utils/utils.js', 'https://www.adobe.com/libs'],
  ["a product's own origin loading Milo", 'https://main--milo--adobecom.aem.live/libs/utils/utils.js', 'https://main--milo--adobecom.aem.live/libs'],
  ['our harness drop-ins', 'http://localhost:6123/swap-libs/utils/utils.js', 'http://localhost:6123/swap-libs'],
  ['a query on the module', 'https://www.adobe.com/libs/utils/utils.js?v=2', 'https://www.adobe.com/libs'],
];
for (const [what, url, want] of cases) {
  test(`miloLibs: ${what}`, () => {
    entries = ['https://www.adobe.com/products/scripts/utils.js', url, 'https://www.adobe.com/libs/blocks/tabs/tabs.js'];
    for (const [slug, miloLibs] of Object.entries(blocks)) assert.equal(miloLibs(), want, slug);
  });
}

test("miloLibs: null before Milo has loaded, and never a product's own scripts/utils.js", () => {
  entries = ['https://www.adobe.com/products/scripts/utils.js', 'https://www.adobe.com/scripts/scripts.js'];
  for (const [slug, miloLibs] of Object.entries(blocks)) assert.equal(miloLibs(), null, slug);
});

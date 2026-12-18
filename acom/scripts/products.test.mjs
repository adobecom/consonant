// The product card's build from the live fragment (contracts/acom/product-card defs; the fragment in
// src/blocks/products/fixtures), as Milo's loader leaves the table before blocks run: the icon link is
// a picture (utils.js decorateSVG).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://www.adobe.com/' });
Object.assign(globalThis, { document: dom.window.document });
const { default: init, isCard, readCard } = await import('../src/blocks/products/products.js');

/** The live fragment's nine cards, decorated as Milo leaves them. */
function live({ svgAsImage = true } = {}) {
  const box = document.createElement('div');
  box.innerHTML = readFileSync(new URL('../src/blocks/products/fixtures/live-fragment.plain.html', import.meta.url), 'utf8');
  const cards = [...box.querySelectorAll('.explore-card')];
  if (svgAsImage) {
    for (const a of box.querySelectorAll('a[href$=".svg"]')) {
      a.replaceWith(Object.assign(document.createElement('picture'), { innerHTML: `<img loading="lazy" src="${a.getAttribute('href')}" alt="">` }));
    }
  }
  return cards;
}

test('the live fragment: nine cards, every one ours', () => {
  const cards = live();
  assert.equal(cards.length, 9);
  assert.ok(cards.every(isCard));
});

test('a card reads as icon, title, line, link and picture', () => {
  const c = readCard(live()[0].firstElementChild);
  assert.equal(c.icon, '/federal/assets/svgs/firefly-appicon-256.svg');
  assert.equal(c.title.textContent, 'Firefly');
  assert.equal(c.body, 'Create and enhance images, video, and audio with AI-powered tools.');
  assert.equal(c.href, 'https://www.adobe.com/products/firefly.html');
  assert.ok(c.picture);
});

test('the icon still reads when the loader left it a link', () => {
  assert.equal(readCard(live({ svgAsImage: false })[1].firstElementChild).icon, '/federal/assets/svgs/acrobat-pro.svg');
});

// a11y-pc-one-link, a11y-pc-title-level, a11y-pc-decorative, mk-pc-lazy, mk-pc-tracking.
test('the built card: one link around the icon and the copy, the picture behind', () => {
  const b = init(live()[0]);
  assert.ok(b.classList.contains('acom-product-card'));
  const links = b.querySelectorAll('a');
  assert.equal(links.length, 1);
  const [link] = links;
  assert.equal(link.getAttribute('href'), 'https://www.adobe.com/products/firefly.html');
  assert.equal(link.dataset.trackingLabel, 'Firefly');
  assert.equal(link.querySelector('h3.acom-product-card-title')?.textContent, 'Firefly');
  assert.equal(link.querySelector('.acom-product-card-body')?.textContent, 'Create and enhance images, video, and audio with AI-powered tools.');
  const icon = link.querySelector('.acom-product-card-icon');
  assert.equal(icon.getAttribute('alt'), '');
  // jsdom doesn't reflect the loading property to the attribute; browsers do (check-a11y holds them).
  assert.equal(icon.getAttribute('loading') ?? icon.loading, 'lazy');
  const bg = b.querySelector(':scope > picture.acom-product-card-background img');
  assert.equal(bg.getAttribute('alt'), '');
  assert.equal(bg.getAttribute('loading'), 'lazy');
  assert.equal(b.firstElementChild.tagName, 'PICTURE');
});

test('another shape is left as authored (d-pc-shapes): a video, screen-size rows, a Milo variant class', () => {
  const card = (cls, rows) => Object.assign(document.createElement('div'), { className: cls, innerHTML: rows });
  const row = '<div><div><h3>T</h3><p><a href="/x">link</a></p></div><div></div></div>';
  assert.ok(!isCard(card('explore-card', '<div><div><h3>T</h3><p><a href="/v.mp4">v</a></p></div></div>')));
  assert.ok(!isCard(card('explore-card', row + row)));
  assert.ok(!isCard(card('explore-card show-link', row)));
  assert.ok(!isCard(card('explore-card center', row)));
  const other = card('explore-card center', row);
  const before = other.innerHTML;
  assert.equal(init(other).innerHTML, before);
});

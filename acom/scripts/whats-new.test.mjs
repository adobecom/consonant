// What's New's readers: every authoring shape the block accepts (contracts/acom/whats-new defs, content).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://www.adobe.com/' });
globalThis.document = dom.window.document;
globalThis.location = dom.window.location;
const { altVideo, siteUrl, readCopy, readMedia, readRows } = await import('../src/blocks/whats-new/whats-new.js');
const html = (s) => Object.assign(document.createElement('div'), { innerHTML: s });

test('a video URL in a picture alt is read, with its #_autoplay flag dropped', () => {
  assert.equal(altVideo('https://h.test/v/media_1.mp4#_autoplay |'), 'https://h.test/v/media_1.mp4');
  assert.equal(altVideo('/v/media_1.mp4 | A runner'), '/v/media_1.mp4');
  assert.equal(altVideo('A plain description'), null);
  assert.equal(altVideo(''), null);
  assert.equal(altVideo(undefined), null);
});

test('an authoring host is swapped for the site, which serves the same path', () => {
  assert.equal(siteUrl('https://main--upp--adobecom.aem.page/homepage/videos/x.mp4'), '/homepage/videos/x.mp4');
  assert.equal(siteUrl('https://main--upp--adobecom.aem.live/v/x.mp4'), '/v/x.mp4');
  assert.equal(siteUrl('https://www.adobe.com/v/x.mp4'), 'https://www.adobe.com/v/x.mp4');
});

test('a card\'s copy: icon and product from the .svg link, title, description, link', () => {
  const c = readCopy(html(`
    <p><a href="/federal/assets/svgs/premiere-pro.svg">https://x.aem.page/federal/assets/svgs/premiere-pro.svg | Adobe Premiere</a></p>
    <h3>Enter a new world of color.</h3>
    <p>Color Mode revolutionizes grading.</p>
    <p><a href="https://www.adobe.com/products/premiere.html">Explore Premiere</a></p>`));
  assert.equal(c.icon, '/federal/assets/svgs/premiere-pro.svg');
  assert.equal(c.product, 'Adobe Premiere');
  assert.equal(c.title.textContent, 'Enter a new world of color.');
  assert.equal(c.description, 'Color Mode revolutionizes grading.');
  assert.equal(c.link.textContent, 'Explore Premiere');
});

test('the icon may already be a picture (Milo\'s loader turned the .svg link into one)', () => {
  const c = readCopy(html('<p><picture><img src="/i/ps.svg" alt="Photoshop"></picture></p><h3>T</h3><p><a href="/x">Go</a></p>'));
  assert.equal(c.icon, '/i/ps.svg');
  assert.equal(c.product, 'Photoshop');
  assert.equal(c.description, '');
});

test('media: a picture, a picture whose alt carries a video, a <video>, a link to an .mp4', () => {
  assert.equal(readMedia(html('<picture><img src="/p.jpg" alt=""></picture>')).video, null);
  const alt = readMedia(html('<picture><img src="/p.png" alt="https://m--upp--adobecom.aem.page/v/a.mp4#_autoplay |"></picture>'));
  assert.equal(alt.video, '/v/a.mp4');
  assert.equal(alt.poster, '/p.png');
  assert.equal(readMedia(html('<video data-video-source="/v/b.mp4" poster="/b.jpg"></video>')).video, '/v/b.mp4');
  assert.equal(readMedia(html('<video><source src="/v/c.mp4"></video>')).video, '/v/c.mp4');
  assert.equal(readMedia(html('<a href="/v/d.mp4">/v/d.mp4</a>')).video, '/v/d.mp4');
  // Milo's loader already ran: the picture is now a link, the picture kept in data-video-poster.
  const swapped = html('<a href="https://main--upp--adobecom.aem.page/v/e.mp4#_autoplay">x</a>');
  swapped.firstChild.dataset.videoPoster = '<picture><source srcset="/e.webp"><img loading="lazy" alt="" src="/e.png?width=750&amp;format=png"></picture>';
  assert.deepEqual([readMedia(swapped).video, readMedia(swapped).poster], ['/v/e.mp4', '/e.png?width=750&format=png']);
});

test('the live page\'s tables, unchanged: each base-card block reads as one card; the featured one has media per screen', () => {
  const page = readFileSync(new URL('../harness/milo/whats-new.html', import.meta.url), 'utf8');
  const blocks = [...html(page).querySelectorAll('.base-card')];
  assert.equal(blocks.length, 4);
  const cards = blocks.map((b) => readRows([...b.children]).cards);
  assert.deepEqual(cards.map((c) => c.length), [1, 1, 1, 1]);
  const [featured, ...rest] = cards.map(([c]) => c);
  assert.deepEqual(Object.keys(featured.media), ['phone', 'wide']);
  assert.match(featured.media.phone.video, /media_146.*\.mp4$/);
  assert.match(featured.media.wide.video, /media_1c7.*\.mp4$/);
  assert.deepEqual(rest.map((c) => Object.keys(c.media)), [['all'], ['all'], ['all']]);
  assert.deepEqual([featured, ...rest].map((c) => c.copy.link.textContent), ['Explore Firefly', 'Explore Premiere', 'Explore AI Assistant', 'Explore Premiere']);
});

test('a Tablet row whose copy cell Milo already filled from the Mobile row is more media, not a second card', () => {
  const copy = '<div><h3>T</h3><p><a href="/x">Go</a></p></div>';
  const block = html(`<div><div>Mobile</div></div><div>${copy}<div><picture><img src="/m.jpg" alt=""></picture></div></div>
    <div><div>Tablet</div></div><div>${copy}<div><picture><img src="/w.jpg" alt=""></picture></div></div>`);
  const { cards } = readRows([...block.children]);
  assert.equal(cards.length, 1);
  assert.deepEqual(Object.keys(cards[0].media), ['phone', 'wide']);
  assert.equal(cards[0].media.wide.picture.querySelector('img').getAttribute('src'), '/w.jpg');
});

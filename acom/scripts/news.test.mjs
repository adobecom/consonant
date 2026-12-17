// News's build from every authoring shape it accepts (contracts/acom/news defs; the live fragment in
// src/blocks/news/fixtures), as Milo's loader leaves the table before blocks run: the icon link is
// a picture and each link's "text | name" is already its text and aria-label (utils.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://www.adobe.com/' });
Object.assign(globalThis, { document: dom.window.document });
const { default: init } = await import('../src/blocks/news/news.js');

/** The live table, decorated as Milo leaves it. */
function live() {
  const box = document.createElement('div');
  box.innerHTML = readFileSync(new URL('../src/blocks/news/fixtures/live-fragment.plain.html', import.meta.url), 'utf8');
  const block = box.querySelector('.news');
  const icon = block.querySelector('a[href$=".svg"]');
  icon.replaceWith(Object.assign(document.createElement('picture'), { innerHTML: `<img loading="lazy" src="${icon.getAttribute('href')}" alt="">` }));
  for (const a of block.querySelectorAll('a')) {
    const [text, name] = a.textContent.split(' | ');
    a.textContent = text;
    if (name) a.setAttribute('aria-label', name);
  }
  return block;
}

test('the live table: an icon, the eyebrow, three items in a row that staggers', () => {
  const b = init(live());
  assert.equal(b.querySelector('.acom-news-icon').getAttribute('src'), '/federal/assets/svgs/b-app-experiencecloud.svg');
  assert.equal(b.querySelector('.acom-news-icon').getAttribute('alt'), '');
  assert.equal(b.querySelector('.acom-news-eyebrow').tagName, 'H2');
  assert.equal(b.querySelector('.acom-news-eyebrow').textContent, 'Adobe News');
  const row = b.querySelector('.acom-news-items');
  // Our stagger recipe (tokens/motion.json), not Milo's page styles (C2-55).
  assert.ok(row.classList.contains('acom-stagger') && !row.classList.contains('parallax-stagger-ltr'));
  assert.equal(row.children.length, 3);
});

test('each item keeps its heading, body and link, in that order, and the link its name', () => {
  const items = [...init(live()).querySelectorAll('.acom-news-item')];
  for (const it of items) assert.deepEqual([...it.children].map((c) => c.className), ['acom-news-title', 'acom-news-body', 'acom-news-link']);
  const a = items[0].querySelector('a');
  assert.equal(a.textContent, 'Read story');
  assert.match(a.getAttribute('aria-label'), /^Read story about /);
  assert.ok(a.querySelector('.acom-news-link-text') && a.querySelector('svg[aria-hidden="true"]'));
});

test("each item's stagger index is its column's, as Milo's parallax-stagger-ltr (1.5, 3.25, 5.5, ...)", () => {
  const make = (n) => {
    const b = document.createElement('div');
    b.innerHTML = `<div><div><h2>News</h2></div></div>${'<div><div><h3>T</h3><p>B</p><p><a href="/x">Read</a></p></div></div>'.repeat(n)}`;
    return [...init(b).querySelectorAll('.acom-news-item')].map((it) => it.style.getPropertyValue('--acom-stagger-index'));
  };
  assert.deepEqual(make(2), ['1.5', '3.25']);
  assert.deepEqual(make(6), ['1.5', '3.25', '5.5', '7.75', '10', '12.25']);
});

test('an item without a link or body still builds; a table with no items is left alone', () => {
  const b = document.createElement('div');
  b.innerHTML = '<div><div><p>News</p></div></div><div><div><h3>Only a title</h3></div></div>';
  init(b);
  assert.equal(b.querySelector('.acom-news-item').children.length, 1);
  assert.equal(b.querySelector('.acom-news-icon'), null);
  const lone = document.createElement('div');
  lone.innerHTML = '<div><div><h2>News</h2></div></div>';
  assert.equal(init(lone).querySelector('.acom-news-headline'), null);
});

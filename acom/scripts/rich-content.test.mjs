// rich-content's reader: which shapes ours builds, and which go back to Milo (d-rc-fallback).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://www.adobe.com/' });
globalThis.document = dom.window.document;
const { default: init, isHeading, isHero, readHeading } = await import('../src/blocks/rich-content/rich-content.js');
const block = (cls, cell) => Object.assign(document.createElement('div'), { className: cls, innerHTML: `<div><div>${cell}</div></div>` });

test('the two homepage section headings are ours', () => {
  assert.ok(isHeading(block('rich-content center container wide parallax-line-height', '<h2>Everything you need to make anything.</h2><p>Whether you…</p>')));
  assert.ok(isHeading(block('rich-content center container', '<p>Features and Releases</p><h2>Explore what\'s new.</h2><p>Discover the latest…</p>')));
});

// a11y-rc-fallback (contract floor): every other shape is Milo's own block, unchanged.
test('every other shape goes back to Milo: a quote, a dark hero with a button, media, jump links, two headings', () => {
  assert.ok(!isHeading(block('rich-content dark', '<blockquote><p>“</p></blockquote><h3>"Quote"</h3><p>Name</p>')));
  assert.ok(!isHeading(block('rich-content center dark hero container', '<h2>Tools that work for you.</h2><p>Bring…</p><p><a href="/x">Go</a></p>')));
  assert.ok(!isHeading(block('rich-content center', '<h2>T</h2><p><a href="/x">Learn more</a></p>')));
  assert.ok(!isHeading(block('rich-content media', '<h2>T</h2><p><picture><img src="/a.jpg"></picture></p>')));
  assert.ok(!isHeading(block('rich-content', '<h2>T</h2><p>One | Two | Three</p>')));
  assert.ok(!isHeading(block('rich-content', '<h2>T</h2><h3>U</h3>')));
  assert.ok(!isHeading(block('rich-content', '<p>Only text</p>')));
});

test('a heading cell reads as eyebrow, heading and paragraphs', () => {
  const { eyebrow, heading, body } = readHeading(block('rich-content', '<p>Eyebrow</p><h2>Head</h2><p>One</p><p>Two</p>').firstElementChild.firstElementChild);
  assert.deepEqual([eyebrow.textContent, heading.textContent, body.map((p) => p.textContent)], ['Eyebrow', 'Head', ['One', 'Two']]);
  assert.equal(readHeading(block('rich-content', '<h2>Head</h2>').firstElementChild.firstElementChild).eyebrow, null);
});

// The dark hero (Products, 2026-12-08): heading, line and one button are ours; anything more goes back.
test('the homepage dark hero is ours: a heading, a line and one button', () => {
  const hero = block('rich-content center dark hero body-lg button-lg container', '<h2 id="t">Tools that work for you.</h2><p>Bring any idea to life…</p><p><em><a href="https://www.adobe.com/products/catalog.html">See all products</a></em></p>');
  assert.ok(isHero(hero));
  assert.ok(!isHeading(hero));
  const b = init(hero);
  assert.ok(b.classList.contains('acom-rc-hero'));
  // a11y-pc-hero: the author's h2 stays; Milo's page styles key the garage door on these two classes.
  assert.equal(b.querySelector('.foreground > .content > h2.acom-rc-heading')?.id, 't');
  const a = b.querySelector('.acom-rc-cta a');
  assert.equal(a.textContent.trim(), 'See all products');
  assert.equal(a.dataset.treatment, 'cta');
  assert.equal(a.closest('em'), null);
});

test('a hero with a solid button is ours too; other heroes go back to Milo', () => {
  assert.ok(isHero(block('rich-content center dark hero', '<h2>T</h2><p><strong><a href="/x">Buy</a></strong></p>')));
  assert.ok(!isHero(block('rich-content center hero', '<h2>T</h2><p><em><a href="/x">Go</a></em></p>')), 'not dark');
  assert.ok(!isHero(block('rich-content center dark hero', '<h2>T</h2><p>Line</p>')), 'no button');
  assert.ok(!isHero(block('rich-content center dark hero', '<h2>T</h2><p><em><a href="/x">A</a></em> <em><a href="/y">B</a></em></p>')), 'two buttons');
  assert.ok(!isHero(block('rich-content center dark hero', '<h2>T</h2><p><a href="/x">Learn</a> more</p><p><em><a href="/x">Go</a></em></p>')), 'a link in the text');
  assert.ok(!isHero(block('rich-content center dark hero jump-link', '<h2>T</h2><p><em><a href="/x">Go</a></em></p>')), 'jump links');
  assert.ok(!isHero(block('rich-content center dark hero', '<p><picture><img src="/a.jpg"></picture></p><h2>T</h2><p><em><a href="/x">Go</a></em></p>')), 'media');
});

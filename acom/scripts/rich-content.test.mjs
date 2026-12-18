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

// The product pages (C2-22, 2026-12-17): the section heading written per screen size. The empty
// tablet row is filled from the row above before blocks load (Milo's inheritViewportContent), so
// the tests write it filled.
const perSize = (cls, cell, tablet = '(center)') => Object.assign(document.createElement('div'), {
  className: cls,
  innerHTML: `<div><div>mobile-viewport</div></div><div><div>${cell}</div></div><div><div>tablet-viewport${tablet}</div></div><div><div>${cell}</div></div>`,
});
const PDF_SPACES = '<p>PDF Spaces</p><h2>Take your productivity to the next level with PDF Spaces.</h2><p>Bring all your project files…</p>';

test('the product pages\' heading, written per screen size, is ours (dark, narrow)', () => {
  assert.ok(isHeading(perSize('rich-content dark container narrow spacing-xs-bottom', PDF_SPACES)));
  assert.ok(isHeading(perSize('rich-content container parallax-line-height narrow', PDF_SPACES)));
  assert.ok(isHeading(block('rich-content center dark spacing-xs-bottom', '<p>Features and releases</p><h2>Explore what\'s new in Adobe Firefly.</h2>')));
});

test('per screen size, any row or class ours doesn\'t build goes back to Milo', () => {
  assert.ok(!isHeading(perSize('rich-content dark container narrow', PDF_SPACES, '(center, jump-link)')), 'a class in brackets');
  assert.ok(!isHeading(perSize('rich-content container narrow', '<p>Core</p><h2>T</h2><p><a href="/x">Learn more</a></p>')), 'a link');
  assert.ok(!isHeading(perSize('rich-content container indent', PDF_SPACES)), 'a class on the block');
  const extra = perSize('rich-content container', PDF_SPACES);
  extra.append(Object.assign(document.createElement('div'), { innerHTML: '<div><h2>Another</h2></div>' }));
  assert.ok(!isHeading(extra), 'two rows for one size');
});

test('per screen size, Milo\'s reader splits the rows and ours builds each size\'s heading', async () => {
  const { milo } = await import('../src/blocks/rich-content/rich-content.js');
  // Phone first: the mobile rows apply, without center.
  globalThis.window = dom.window;
  dom.window.matchMedia = (q) => ({ matches: q === '(width < 768px)', addEventListener() {} });
  milo.decorate = () => import('../../context/milo/libs/utils/decorate.js');
  const b = perSize('rich-content dark container narrow', PDF_SPACES);
  await init(b);
  assert.equal(b.children.length, 1, 'one heading, the size\'s rows swapped in');
  assert.equal(b.querySelector('.acom-rc > h2.acom-rc-heading')?.textContent, 'Take your productivity to the next level with PDF Spaces.');
  assert.equal(b.querySelector('.acom-rc-eyebrow')?.textContent, 'PDF Spaces');
  assert.ok(!b.classList.contains('center'), 'left on phones');
  assert.ok(![...b.querySelectorAll('div')].some((d) => /viewport/.test(d.textContent)), 'the label rows are gone');
});

// rich-content's reader: which shapes ours builds, and which go back to Milo (d-rc-fallback).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://www.adobe.com/' });
globalThis.document = dom.window.document;
const { isHeading, readHeading } = await import('../src/blocks/rich-content/rich-content.js');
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

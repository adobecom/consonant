// Social Proof's readers and its build: every authoring shape the carousel accepts
// (contracts/acom/social-proof defs; the live fragment in src/blocks/social-proof/fixtures).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://www.adobe.com/' });
// jsdom has no ResizeObserver; the block only uses it to keep the scroll-in's scale current.
Object.assign(globalThis, { document: dom.window.document, matchMedia: () => ({ matches: false }), getComputedStyle: dom.window.getComputedStyle, Node: dom.window.Node, ResizeObserver: class { observe() {} } });
const { default: init, readConfig, findSlides, readSlide, hangOpeningQuote } = await import('../src/blocks/social-proof/social-proof.js');
const html = (s) => Object.assign(document.createElement('div'), { innerHTML: s });

// The live fragment, decorated as Milo's loader leaves it before blocks run: one .section per
// top-level div, a block's first class from its table.
const page = () => {
  const main = html(readFileSync(new URL('../src/blocks/social-proof/fixtures/live-fragment.plain.html', import.meta.url), 'utf8'));
  [...main.children].forEach((s) => s.classList.add('section'));
  return main;
};

test('the carousel table gives its name and its screen-reader label', () => {
  assert.deepEqual(readConfig(html('<div><div>homepage-carousel</div><div>Customer testimonials</div></div>')), { name: 'homepage-carousel', label: 'Customer testimonials' });
  assert.deepEqual(readConfig(html('')), { name: '', label: '' });
});

test('the slides are the sections whose metadata names the carousel, in page order', () => {
  const slides = findSlides(page(), 'homepage-carousel');
  assert.equal(slides.length, 3);
  assert.deepEqual(slides.map((s) => s.querySelector('strong')?.textContent.trim()), ['Magdiel Lopez', 'Antoni Sendra', 'Angi Ciccarelli']);
  assert.equal(findSlides(page(), 'another-carousel').length, 0);
});

test('a slide: quote heading, name, title, button; #_button-fill is the solid button', () => {
  const s = readSlide(html(`<blockquote><h3>"Quote."</h3></blockquote><p><strong>Ada</strong></p><p>Engineer</p><p><em><a href="/plans#_button-fill">See plans</a></em></p>`));
  assert.equal(s.quote.nodeName, 'H3');
  assert.equal(s.name.textContent, 'Ada');
  assert.equal(s.title.textContent, 'Engineer');
  assert.equal(s.link.textContent, 'See plans');
  assert.equal(s.solid, true);
  const plain = readSlide(html(`<blockquote><p>"Quote."</p></blockquote><p><strong>Ada</strong></p><p><em><a href="/x">Go</a></em></p>`));
  assert.equal(plain.quote.nodeName, 'P');
  assert.equal(plain.title, null);
  assert.equal(plain.solid, false);
  assert.equal(readSlide(html('<blockquote>"Bare."</blockquote>')).quote.nodeName, 'BLOCKQUOTE');
});

test('the live fragment builds: three slides, built copy, solid buttons, arrows and dots', () => {
  const main = page();
  document.body.replaceChildren(main);
  const block = main.querySelector('.carousel-c2');
  init(block);
  assert.equal(block.getAttribute('aria-label'), 'Customer testimonials');
  const track = block.querySelector('.acom-sp-track');
  assert.equal(track.children.length, 3);
  // The last slide waits on the left; the first shows.
  assert.equal(track.children[1].querySelector('.acom-sp-name').textContent, 'Magdiel Lopez');
  assert.deepEqual([...track.children].map((s) => s.inert), [true, false, true]);
  for (const table of main.querySelectorAll('.rich-content')) {
    assert.equal(table.dataset.acomBuilt, 'social-proof');
    const a = table.querySelector('a');
    assert.equal(a.dataset.treatment, 'cta-solid');
    assert.doesNotMatch(a.getAttribute('href'), /#_button-fill/);
    assert.equal(a.parentElement.nodeName, 'P');
  }
  assert.deepEqual([...block.querySelectorAll('.acom-sp-arrow')].map((b) => b.getAttribute('aria-label')), ['Previous slide', 'Next slide']);
  assert.equal(block.querySelectorAll('.acom-dot-pagination-dot').length, 3);
});

test('next and previous loop, and say where they are', () => {
  const main = page();
  document.body.replaceChildren(main);
  const block = main.querySelector('.carousel-c2');
  init(block);
  const showing = () => block.querySelector('.acom-sp-track').children[1].querySelector('.acom-sp-name').textContent;
  const next = block.querySelector('.acom-sp-next');
  next.click();
  assert.equal(showing(), 'Antoni Sendra');
  assert.equal(block.querySelector('[aria-live]').textContent, 'Slide 2 of 3');
  next.click(); next.click();
  assert.equal(showing(), 'Magdiel Lopez');
  block.querySelector('.acom-sp-prev').click();
  assert.equal(showing(), 'Angi Ciccarelli');
  // The copies made for the peek are hidden from screen readers and carry no ids.
  const copies = [...block.querySelectorAll('.acom-sp-slide[aria-hidden="true"]')];
  assert.equal(copies.length, 3);
  assert.ok(copies.every((c) => !c.querySelector('[id]')));
});

test('fewer than two slides: the carousel stays empty and nothing is built', () => {
  const main = html('<div class="section"><div class="carousel-c2"><div><div>solo</div><div>One</div></div></div></div>');
  init(main.querySelector('.carousel-c2'));
  assert.equal(main.querySelector('.carousel-c2').childElementCount, 0);
});

test('the opening quotation mark gets its own span, to hang outside the text', () => {
  const q = html('"Quote."').firstChild.parentElement;
  hangOpeningQuote(q);
  assert.equal(q.querySelector('.acom-sp-open-quote').textContent, '"');
  assert.equal(q.textContent, '"Quote."');
  const curly = html('\u201CQuote.\u201D');
  hangOpeningQuote(curly);
  assert.equal(curly.querySelector('.acom-sp-open-quote').textContent, '\u201C');
  const plain = html('No mark.');
  hangOpeningQuote(plain);
  assert.equal(plain.querySelector('.acom-sp-open-quote'), null);
});

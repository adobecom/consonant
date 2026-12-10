// The merch card's reader and builder, on the live CC Pro plans page's own content (the M@S
// collection fragment saved in contracts/acom/merch-card/fixtures, 2026-12-10).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://www.adobe.com/' });
Object.assign(globalThis, { document: dom.window.document, Node: dom.window.Node });
const { readCard, cardsOf, buildCard } = await import('../src/blocks/merch-card/merch-card.js');
const fragment = JSON.parse(readFileSync(new URL('../contracts/acom/merch-card/fixtures/plans-collection.fragment.json', import.meta.url), 'utf8'));
const fields = cardsOf(fragment);

test('the collection gives its four cards, in its order', () => {
  assert.deepEqual(fields.map((f) => f.cardTitle), ['Lightroom', 'Photoshop', 'Photography', 'Creative Cloud Pro']);
  assert.ok(fields.every((f) => f.variant === 'pro'));
});

test('a card reads every part M@S authored', () => {
  const c = readCard(fields[0]);
  assert.equal(c.name, 'Lightroom');
  assert.equal(c.label, 'Editing and organization');
  assert.match(c.icon, /lightroom\.svg$/);
  assert.equal(c.addon.label, 'Add a free trial of Adobe Stock.');
  assert.deepEqual(c.ctas.map(({ a }) => a.textContent), ['Free trial', 'Buy now']);
  assert.deepEqual(c.ctas.map(({ look }) => look.variant), ['accent', 'secondary']);
  assert.deepEqual(c.features.map((f) => f.title), ['Apps', 'Creative AI', 'Extras']);
  assert.equal(c.secure, true);
});

test('mk-mc-commerce: prices and checkout data are kept as authored, for commerce.js', () => {
  const card = buildCard(readCard(fields[0]));
  const price = card.querySelector('.acom-price-group [is="inline-price"]');
  assert.equal(price.dataset.wcsOsi, 'Fz6T5PHsegbhJA2Uyzm_EweshED45stvTIVGPS3SqQo');
  const buy = [...card.querySelectorAll('.acom-merch-card-ctas a')];
  assert.equal(buy.length, 2);
  for (const a of buy) for (const k of ['wcsOsi', 'checkoutWorkflow', 'analyticsId']) assert.ok(a.dataset[k], `${a.textContent} keeps data-${k}`);
  assert.equal(card.querySelectorAll('.s2a-checkbox [is="inline-price"]').length, 3);
});

test('mk-mc-slots: M@S part names stay findable', () => {
  const card = buildCard(readCard(fields[0]));
  for (const slot of ['icons', 'heading-xs', 'body-xs', 'heading-m', 'addon', 'footer', 'whats-included']) assert.ok(card.querySelector(`[data-slot="${slot}"]`), slot);
});

test('mk-mc-lazy: app and feature icons load lazily', () => {
  const card = buildCard(readCard(fields[0]));
  const imgs = [...card.querySelectorAll('img')];
  assert.ok(imgs.length >= 4);
  assert.ok(imgs.every((i) => i.loading === 'lazy'));
});

test('the buttons are S2 Buttons, size l, named by their text and described by the card name', () => {
  const card = buildCard(readCard(fields[1]));
  const name = card.querySelector('h3');
  for (const a of card.querySelectorAll('.acom-merch-card-ctas a')) {
    assert.ok(a.classList.contains('s2a-button'));
    assert.equal(a.dataset.size, 'l');
    assert.equal(a.getAttribute('aria-label'), null);
    assert.equal(a.getAttribute('aria-describedby'), name.id);
  }
});

test('what is included is a closed disclosure with one section per group, links kept', () => {
  const card = buildCard(readCard(fields[0]));
  const d = card.querySelector('details.acom-merch-card-included');
  assert.equal(d.open, false);
  assert.equal(d.querySelector('summary').textContent, "See what's included");
  assert.equal(d.querySelectorAll('.acom-feature-section').length, 3);
  assert.ok(d.querySelector('.acom-feature-section a.acom-merch-card-link[href*="generativecredits"]'));
});

test('the shared sheet keeps what the homepage uses; another page\'s block keeps its own parts', async () => {
  const { splitShared } = await import('./build-blocks.mjs');
  const { parts } = splitShared([
    { slug: 'hero', page: 'home', css: ':root {\n  --a: 1px;\n}\n.x { color: red; }' },
    { slug: 'news', page: 'home', css: '.y { color: blue; }' },
    { slug: 'merch-card', page: 'plans', css: ':root {\n  --a: 1px;\n  --b: 2px;\n}\n.x { color: red; }\n.z { color: green; }' },
  ]);
  const by = Object.fromEntries(parts.map((p) => [p.slug, p]));
  assert.match(by.news.shared, /\.y/, 'a homepage block alone still shares');
  assert.equal(by.news.own, '');
  assert.match(by['merch-card'].shared, /--a: 1px/);
  assert.match(by['merch-card'].shared, /\.x/, 'used on the homepage too: shared');
  assert.match(by['merch-card'].own, /--b: 2px/);
  assert.match(by['merch-card'].own, /\.z/, 'the plans page alone: its own file');
  assert.doesNotMatch(by['merch-card'].shared, /\.z|--b/);
});

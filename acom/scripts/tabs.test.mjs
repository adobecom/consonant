// tabs' readers: which sets ours builds, how the table and section metadata are read (Milo's shapes).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><body></body>', { url: 'https://www.adobe.com/creativecloud/pro/plans.html' });
globalThis.document = dom.window.document;
const { keyName, isOurs, readTable, readSectionTab, tabTarget } = await import('../src/blocks/tabs/tabs.js');
const block = (cls, html) => Object.assign(document.createElement('div'), { className: cls, innerHTML: html });
const row = (k, v) => `<div><div>${k}</div><div>${v}</div></div>`;

test('quiet, radio and dark sets are ours; a set with none goes back to Milo (mk-tabs-fallback)', () => {
  assert.ok(isOurs(block('tabs center staggered-intro-merch-cards spacing-none-bottom quiet', '')));
  assert.ok(isOurs(block('tabs center staggered-intro-merch-cards spacing-none-bottom spacing-2xs-static-top radio', '')));
  assert.ok(isOurs(block('tabs center staggered-intro-merch-cards spacing-none-bottom no-border dark', '')), 'Photoshop');
  assert.ok(isOurs(block('tabs center staggered-intro-merch-cards spacing-none-bottom dark', '')), 'Firefly');
  assert.ok(!isOurs(block('tabs center', '')), "no look class: Milo's tabs");
});

test('the table: labels, the radio set\'s label, and the config rows', () => {
  const radio = readTable(block('tabs radio', `<div><div><p>Plans for:</p><ol><li>Individuals</li><li>Students &amp; Teachers</li><li>Businesses</li></ol></div></div>${row('active tab', '1')}${row('id', 'segment-photo')}${row('pretext', 'Photo plans')}`));
  assert.deepEqual(radio.items, ['Individuals', 'Students & Teachers', 'Businesses']);
  assert.equal(radio.label, 'Plans for:');
  assert.deepEqual(radio.config, { 'active-tab': '1', id: 'segment-photo', pretext: 'Photo plans' });
  const quiet = readTable(block('tabs quiet', `<div><div><ol><li>Photo</li><li>Design</li></ol></div></div>${row('id', 'filter')}`));
  assert.equal(quiet.label, '');
  assert.deepEqual(quiet.items, ['Photo', 'Design']);
});

test("a section's metadata: tab and deeplink, nothing else", () => {
  const meta = block('section-metadata', `${row('style', 'spacing-none-top')}${row('tab', 'filter, 2')}${row('deeplink', 'design')}${row('anchor', 'x')}`);
  assert.deepEqual(readSectionTab(meta), { tab: 'filter, 2', deeplink: 'design' });
  assert.deepEqual(readSectionTab(block('section-metadata', row('style', 'container'))), {});
});

test("'tab <id>, <n>' names the set and the panel, as Milo; without an id the label's key", () => {
  assert.deepEqual(tabTarget('segment-photo, 3', true, 'x'), ['segment-photo', '3']);
  assert.deepEqual(tabTarget('filter,1', true, 'x'), ['filter', '1']);
  assert.deepEqual(tabTarget('Students & Teachers', false, '2'), ['2', 'students--teachers']);
  assert.equal(keyName('  Students & Teachers '), 'students--teachers', "Milo's: spaces become dashes before the & goes");
  assert.equal(keyName('Ünïcode Tab'), 'ünïcode-tab');
});

/*
 * adobe.com's tabs on Spectrum 2, a drop-in for Milo's tabs (contracts/acom/tabs/tabs.defs.json).
 *
 * Milo's one block is three controls by class. This builds them as two S2 controls:
 *   - quiet, and dark (the product pages' set, which live draws as a pill and the design as text
 *     tabs on black, d-tabs-dark): S2 Tabs (contracts/s2/tabs), a tablist of buttons;
 *   - radio: S2 Radio group (contracts/s2/radio-group), native radios; below 768 the same choice as
 *     S2 Picker (contracts/s2/picker), a native select. One of the two shows at a time (CSS).
 * A set with none of these classes goes back to Milo's own tabs (?acom-fallback, as rich-content;
 * mk-tabs-fallback).
 *
 * Kept from Milo, the reference for behavior: the authored table; the ids tab-<id>-<n> and
 * tab-panel-<id>-<n> that deeplinks and analytics read; panels found by section metadata
 * 'tab <id>, <n>' and moved into the block; deeplinks (?<id>=<deeplink>, ?tab=<id>-<n>); 'remember'
 * (session storage); the 'milo:tab:changed' event; the section class tablist-<id>-section;
 * lazy pictures in hidden panels released when Milo's page is done (milo:deferred).
 * Not yet: linked tabs ('link' metadata), tab backgrounds, and the merch cards' staggered entrance
 * (motion stage). None is authored on the plans pages.
 */

const dir = import.meta.url.replace(/[^/?#]*([?#].*)?$/, '');

/** Milo's key for a label or value: lower case, spaces to dashes, letters and digits only. Pure. */
export const keyName = (s) => s.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\p{L}\p{N}_-]/gu, '');

/** Ours: quiet, radio, or dark (the product pages' text tabs on black). Pure. */
export function isOurs(block) {
  const c = block.classList;
  return c.contains('quiet') || c.contains('radio') || c.contains('dark');
}

/** The table -> { items, label, config }. Pure: reads, changes nothing. */
export function readTable(block) {
  const [first, ...rows] = [...block.children];
  const config = {};
  for (const row of rows) {
    const [k, v] = row.children;
    if (k && v) config[keyName(k.textContent)] = v.textContent.trim();
  }
  const cell = first?.querySelector(':scope > div') ?? first;
  const items = [...(cell?.querySelectorAll('li') ?? [])].map((li) => li.textContent.trim());
  const label = cell?.querySelector(':scope > p')?.textContent.trim() ?? '';
  return { items, label, config };
}

/** A section's metadata -> { tab, deeplink } (only the keys tabs reads). Pure. */
export function readSectionTab(meta) {
  const out = {};
  for (const row of meta.querySelectorAll(':scope > div')) {
    const [k, v] = row.children;
    const key = k && keyName(k.textContent);
    if (['tab', 'deeplink'].includes(key) && v?.textContent) out[key] = v.textContent;
  }
  return out;
}

/** 'compare-plans, 2' -> ['compare-plans', '2'] when the set has an id; else [ownId, key]. Pure. */
export function tabTarget(tab, hasId, ownId) {
  if (!hasId) return [String(ownId), keyName(tab)];
  const [id, n] = tab.split(',');
  return [id, keyName(String(n))];
}

// Where Milo's libs are (C2-64): the folder the page loaded Milo's utils.js from. Reaching Milo's
// helpers from there works wherever this block is served (Milo's path, a product's code, Milo's
// externalLibs) and gets the same modules, with the page's config. Null before Milo has loaded.
export const miloLibs = () => globalThis.performance?.getEntriesByType?.('resource')
  .find((e) => /\/[\w-]*libs\/utils\/utils\.js([?#]|$)/.test(e.name))?.name.replace(/\/utils\/utils\.js.*$/, '') ?? null;

export const milo = {
  fallback: async (block) => {
    const url = (ext) => `${dir}tabs.${ext}?acom-fallback`;
    await new Promise((done) => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: url('css'), onload: done, onerror: done })));
    const { default: init } = await import(/* @vite-ignore */ url('js'));
    return init(block);
  },
  // Milo's analytics label for a panel (data-nested-lh), from Milo's own helpers when present.
  tracking: () => Promise.all([
    import(/* @vite-ignore */ `${miloLibs()}/martech/attributes.js`),
    import(/* @vite-ignore */ `${miloLibs()}/utils/utils.js`),
  ]).then(([m, u]) => (label) => m.processTrackingLabels(label, u.getConfig(), 3)).catch(() => null),
};

const el = (tag, attrs = {}, text) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : v);
  if (text) node.textContent = text;
  return node;
};

const storageName = (id) => `${window.location.pathname}/${id}-tab-state`;

export default function init(block) {
  if (!isOurs(block)) return milo.fallback(block);

  const root = block.closest('.fragment') ?? document;
  const { items, label, config } = readTable(block);
  if (!items.length) return undefined;
  const radio = block.classList.contains('radio');
  const id = config.id || String([...root.querySelectorAll('.tabs')].indexOf(block) + 1);
  const blockId = `tabs-${id}`;
  const names = items.map((text, i) => (config.id ? String(i + 1) : keyName(text)));
  const tabIdOf = (n) => `tab-${id}-${n}`;
  const panelIdOf = (n) => `tab-panel-${id}-${n}`;

  block.id = blockId;
  block.closest('.section')?.classList.add(`tablist-${id}-section`);

  // The control.
  const control = el('div', { class: 'acom-tabs-control' });
  let controls; // the tab buttons or the radios, in order
  let picker;
  if (radio) {
    const labelId = `tab-list-label-${id}`;
    const group = el('div', { class: 's2a-radio-group', role: 'radiogroup', 'aria-labelledby': label ? labelId : undefined, 'aria-label': label ? undefined : config.pretext });
    if (label) group.append(el('p', { class: 's2a-radio-group-label', id: labelId }, label));
    const options = el('div', { class: 's2a-radio-group-options' });
    controls = names.map((n, i) => {
      const input = el('input', { type: 'radio', name: `tabs-radio-${id}`, id: tabIdOf(n), 'data-control-id': panelIdOf(n), 'data-block-id': blockId, 'daa-ll': tabIdOf(n), 'daa-state': 'true' });
      const option = el('label', { class: 's2a-radio' });
      option.append(input, el('span', { class: radio ? 's2a-radio-label' : 's2a-tabs-label' }, items[i]));
      options.append(option);
      return input;
    });
    group.append(options);
    // Below 768 the same choice as a picker (S2: too many options to fit -> a picker), named by the
    // same words. Only one of the two shows (CSS), so assistive tech meets one.
    const wrap = el('label', { class: 's2a-picker' });
    picker = el('select', { 'aria-label': label ? undefined : config.pretext });
    names.forEach((n, i) => picker.append(el('option', { value: n }, items[i])));
    if (label) wrap.append(el('span', { class: 's2a-picker-label' }, label));
    wrap.append(picker);
    control.append(group, wrap);
  } else {
    const list = el('div', { class: 's2a-tabs', role: 'tablist', 'aria-label': config.pretext });
    controls = names.map((n, i) => {
      const button = el('button', { type: 'button', role: 'tab', id: tabIdOf(n), 'aria-controls': panelIdOf(n), 'aria-selected': 'false', tabindex: '-1', 'data-block-id': blockId, 'daa-ll': tabIdOf(n), 'daa-state': 'true' });
      button.append(el('span', { class: radio ? 's2a-radio-label' : 's2a-tabs-label' }, items[i]));
      list.append(button);
      return button;
    });
    control.append(list);
  }

  // The panels: the page's sections tagged for this set, moved in (as Milo).
  const panels = names.map((n) => el('div', { class: 'acom-tabs-panel', id: panelIdOf(n), role: radio ? undefined : 'tabpanel', 'aria-labelledby': tabIdOf(n), 'data-block-id': blockId, hidden: true }));
  const content = el('div', { class: 'acom-tabs-panels' });
  content.append(...panels);
  block.replaceChildren(control, content);

  const tagged = [];
  for (const section of root.querySelectorAll('div.section')) {
    const meta = section.querySelector(':scope > .section-metadata');
    if (!meta) continue;
    const { tab, deeplink } = readSectionTab(meta);
    if (!tab) continue;
    const [forId, n] = tabTarget(tab, !!config.id, id);
    if (forId !== id) continue;
    const at = names.indexOf(n);
    if (at < 0) continue;
    if (deeplink) controls[at].dataset.deeplink = deeplink;
    panels[at].append(section);
    tagged.push(at);
  }
  milo.tracking().then((label) => {
    if (label) for (const at of new Set(tagged)) panels[at].dataset.nestedLh = `t${names[at]}${label(items[at])}`;
  });

  // Pictures in panels not shown would never load lazily; Milo releases them when the page is done.
  document.addEventListener('milo:deferred', () => {
    block.querySelectorAll('img[loading="lazy"]').forEach((img) => img.removeAttribute('loading'));
  }, { once: true, capture: true });

  // Motion: the panel that opens marks itself entering while its shown merch cards rise in (CSS);
  // the mark goes when the last card's animation ends. Under reduced motion nothing is marked.
  const enter = (panel) => {
    if (!block.classList.contains('staggered-intro-merch-cards') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = [...panel.querySelectorAll('.section :is(merch-card, .acom-merch-card-item)')].filter((c) => !c.closest('[hidden]'));
    if (!cards.length) return;
    panel.classList.add('acom-tabs-entering');
    let left = cards.length;
    const done = (e) => {
      if (!cards.includes(e.target)) return;
      left -= 1;
      if (left) return;
      panel.classList.remove('acom-tabs-entering');
      panel.removeEventListener('animationend', done);
    };
    panel.addEventListener('animationend', done);
  };

  let current = -1;
  const select = (at, { announce = true, motion = true } = {}) => {
    if (at < 0 || at >= names.length || at === current) return;
    current = at;
    controls.forEach((c, i) => {
      if (radio) c.checked = i === at;
      else { c.setAttribute('aria-selected', String(i === at)); c.tabIndex = i === at ? 0 : -1; }
    });
    if (picker) picker.selectedIndex = at;
    panels.forEach((p, i) => { p.hidden = i !== at; });
    if (motion) enter(panels[at]);
    if (config.remember === 'on') sessionStorage.setItem(storageName(id), names[at]);
    if (announce) window.dispatchEvent(new Event('milo:tab:changed'));
  };

  if (radio) {
    controls.forEach((c, i) => c.addEventListener('change', () => select(i)));
    picker.addEventListener('change', () => select(picker.selectedIndex));
  } else {
    controls.forEach((c, i) => c.addEventListener('click', () => select(i)));
    // Arrow keys and Home / End move focus; Enter or Space selects (Milo's manual activation).
    control.firstElementChild.addEventListener('keydown', (e) => {
      const from = controls.indexOf(document.activeElement);
      if (from < 0) return;
      const rtl = getComputedStyle(block).direction === 'rtl';
      const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      let to;
      if (step) to = (from + step + controls.length) % controls.length;
      else if (e.key === 'Home') to = 0;
      else if (e.key === 'End') to = controls.length - 1;
      else return;
      e.preventDefault();
      controls.forEach((c, i) => { c.tabIndex = i === to ? 0 : -1; });
      controls[to].focus();
    });
  }

  // Which tab opens: a deeplink, then ?tab=<id>-<n>, then the remembered one, then 'active tab'.
  const params = new URLSearchParams(window.location.search);
  const remembered = config.remember === 'on' ? sessionStorage.getItem(storageName(id)) : null;
  const tabParam = params.get('tab');
  const byTabParam = tabParam && tabParam.slice(0, tabParam.lastIndexOf('-')) === id ? names.indexOf(tabParam.slice(tabParam.lastIndexOf('-') + 1)) : -1;
  const byDeeplink = config.id && params.get(config.id) ? controls.findIndex((c) => c.dataset.deeplink === params.get(config.id)) : -1;
  const active = config['active-tab'] ? names.indexOf(config.id ? config['active-tab'] : keyName(config['active-tab'])) : -1;
  const remembers = remembered ? names.indexOf(remembered) : -1;
  const start = [byDeeplink, byTabParam, remembers, active].find((i) => i >= 0) ?? 0;
  select(start, { announce: false, motion: false });
  // The first panel moves too, a frame later, once the page shows it (as Milo).
  requestAnimationFrame(() => enter(panels[current]));
  if (byDeeplink >= 0 && config.remember === 'on') {
    const url = new URL(window.location.href);
    url.searchParams.delete(config.id);
    window.history.replaceState({}, '', url);
  }
  return undefined;
}

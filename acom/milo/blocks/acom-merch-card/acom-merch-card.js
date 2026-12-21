/* Built by acom/scripts/build-blocks.mjs. Do not edit. acom-merch-card: merch-card on Spectrum 2 atoms, for Milo. */
const decorateButton = (() => {
const AUTHORED = 'strong > a, em > a, a.button, button';
const CUES = { STRONG: 'primary', EM: 'secondary' };

function decorateButton(scope, options = {}) {
  const targets = scope.matches?.(AUTHORED) ? [scope] : [...scope.querySelectorAll(AUTHORED)];
  for (const el of targets) {
    const cue = el.parentElement?.nodeName;
    if (cue === 'STRONG' || cue === 'EM') el.parentElement.replaceWith(el);
    const chosen = { ...options, ...options.cues?.[cue] };
    el.classList.add('s2a-button');
    el.dataset.variant = chosen.variant ?? CUES[cue] ?? 'primary';
    if (chosen.fillStyle) el.dataset.fillStyle = chosen.fillStyle;
    if (chosen.staticColor) el.dataset.staticColor = chosen.staticColor;
    if (chosen.size) el.dataset.size = chosen.size;
    const label = document.createElement('span');
    label.className = 'label';
    const textNodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (textNodes.length) { textNodes[0].before(label); textNodes.forEach((n) => label.append(n)); }
    for (const icon of el.querySelectorAll(':scope > img, :scope > svg, :scope > picture, :scope > span.icon')) {
      const after = label.compareDocumentPosition(icon) & Node.DOCUMENT_POSITION_FOLLOWING;
      icon.classList.add('icon');
    }
    el.classList.add('s2a-button--ready');
  }
  return targets;
}
return decorateButton;
})();

const decorateProductLockup = (() => {
const CHEVRON = '<svg aria-hidden="true" width="5" height="8" viewBox="0 0 5 8" fill="none"><path d="M.75 6.75l3-3-3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const AUTHORED_PROPS = { vertical: ['orientation', 'vertical'], 'vertical-xl': ['orientationXl', 'vertical'] };

function decorateProductLockup(el, { chevron = CHEVRON, orientation, orientationXl } = {}) {
  if (el.querySelector(':scope > .acom-product-lockup-label-row')) return el;
  for (const cls of [...el.classList]) {
    const hit = AUTHORED_PROPS[cls];
    if (hit) { el.dataset[hit[0]] = hit[1]; el.classList.remove(cls); }
  }
  if (orientation) el.dataset.orientation = orientation;
  if (orientationXl) el.dataset.orientationXl = orientationXl;
  const img = el.querySelector('img');
  const label = el.textContent.trim();
  const span = (cls, html = '') => { const s = document.createElement('span'); s.className = cls; s.innerHTML = html; return s; };
  el.replaceChildren();
  el.classList.add('acom-product-lockup');
  if (img) {
    img.classList.add('acom-product-lockup-icon');
    img.alt = '';
    el.append(img);
  }
  const row = span('acom-product-lockup-label-row');
  const text = span('acom-product-lockup-label');
  text.textContent = label;
  row.append(text, span('acom-product-lockup-chevron', chevron));
  el.append(row);
  return el;
}
return decorateProductLockup;
})();

const LOCK = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20"><path fill="currentColor" d="M11.25 11.5c0-.69-.56-1.25-1.25-1.25s-1.25.56-1.25 1.25c0 .4.2.74.5.97v.78c0 .41.34.75.75.75s.75-.34.75-.75v-.78c.3-.23.5-.57.5-.97Z"/><path fill="currentColor" d="M15 7.03V6.5c0-2.76-2.24-5-5-5s-5 2.24-5 5v.53c-1.12.12-2 1.07-2 2.22v6.5c0 1.24 1.01 2.25 2.25 2.25h9.5c1.24 0 2.25-1.01 2.25-2.25v-6.5c0-1.15-.88-2.1-2-2.22ZM10 3c1.93 0 3.5 1.57 3.5 3.5V7h-7v-.5C6.5 4.57 8.07 3 10 3Zm5.5 12.75c0 .41-.34.75-.75.75h-9.5a.75.75 0 0 1-.75-.75v-6.5c0-.41.34-.75.75-.75h9.5c.41 0 .75.34.75.75v6.5Z"/></svg>';
const CHEVRON = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path fill="currentColor" d="M3.75 7.24a.75.75 0 0 1 1.06-.02l5.19 4.99 5.2-5a.75.75 0 0 1 1.04 1.08l-5.72 5.5a.75.75 0 0 1-1.04 0L3.77 8.3a.75.75 0 0 1-.02-1.06Z"/></svg>';
const SECURE = 'Secure transaction';
const INCLUDED = "See what's included";
const CTA = { accent: { variant: 'accent' }, 'primary-outline': { variant: 'secondary', fillStyle: 'outline' }, primary: { variant: 'primary' }, secondary: { variant: 'secondary' } };

const el = (tag, cls, slot) => { const e = document.createElement(tag); if (cls) e.className = cls; if (slot) e.dataset.slot = slot; return e; };
const html = (value) => { const t = document.createElement('template'); t.innerHTML = (typeof value === 'string' ? value : value?.value) ?? ''; return t.content; };
const text = (value) => html(value).textContent.replace(/\s+/g, ' ').trim();

function readCard(fields) {
  const addon = html(fields.addon).querySelector('merch-addon');
  const features = [...html(fields.whatsIncluded).querySelectorAll('.section')].map((s) => ({
    icon: s.querySelector('merch-icon')?.getAttribute('src') ?? null,
    title: s.querySelector('h4')?.textContent.trim() ?? '',
    items: [...s.querySelectorAll('li')].map((li) => li.innerHTML.replace(/^<p>|<\/p>$/g, '').trim()),
  }));
  return {
    variant: fields.variant,
    icon: fields.mnemonicIcon?.[0] ?? null,
    label: fields.subtitle ?? '',
    name: fields.cardTitle ?? '',
    description: html(fields.description),
    prices: html(fields.prices),
    addon: addon ? { label: addon.querySelector('p')?.textContent.trim() ?? '', prices: [...addon.querySelectorAll('[is="inline-price"]')] } : null,
    ctas: [...html(fields.ctas).querySelectorAll('a')].map((a) => ({ a, look: CTA[[...a.classList].find((c) => CTA[c])] ?? CTA.primary })),
    secure: fields.showSecureLabel === true,
    badge: text(fields.badge),
    features,
  };
}

function cardsOf(fragment) {
  if (fragment.fields?.variant) return [{ id: fragment.id, ...fragment.fields }];
  const ids = fragment.fields?.cards ?? Object.keys(fragment.references ?? {});
  return ids.map((id) => fragment.references?.[id]?.value).filter((v) => v?.fields?.variant).map((v) => ({ id: v.id, ...v.fields }));
}

let uid = 0;
function buildCard(card) {
  const id = `acom-merch-card-${uid += 1}`;
  const item = el('div', 'acom-merch-card-item');
  item.dataset.variant = card.variant;
  const top = el('div', 'acom-merch-card-top', 'top-card');

  if (card.icon || card.label) {
    const lockup = el('div', '', 'icons');
    if (card.icon) lockup.append(Object.assign(el('img'), { src: card.icon, alt: '', width: 24, height: 24, loading: 'lazy' }));
    lockup.append(card.label);
    decorateProductLockup(lockup, { chevron: '' });
    top.append(lockup);
  }
  const copy = el('div', 'acom-merch-card-copy');
  const name = Object.assign(el('h3', 'acom-merch-card-name', 'heading-xs'), { id, textContent: card.name });
  const description = el('div', 'acom-merch-card-description', 'body-xs');
  description.append(card.description);
  description.querySelectorAll('a').forEach((a) => a.classList.add('acom-merch-card-link'));
  copy.append(name, description);
  top.append(copy);

  const buy = el('div', 'acom-merch-card-buy');
  const price = el('div', 'acom-price-group', 'heading-m');
  price.append(card.prices);
  buy.append(price);
  if (card.addon) {
    const label = el('label', 's2a-checkbox', 'addon');
    const box = Object.assign(el('input'), { type: 'checkbox' });
    const words = Object.assign(el('span', 'label'), { textContent: card.addon.label });
    label.append(box, words, ...card.addon.prices);
    buy.append(label);
  }
  if (card.ctas.length) {
    const ctas = el('div', 'acom-merch-card-ctas', 'footer');
    for (const { a, look } of card.ctas) {
      a.classList.add('button');
      a.removeAttribute('aria-label');
      a.setAttribute('aria-describedby', id);
      ctas.append(a);
      decorateButton(a, { ...look, size: 'l' });
    }
    buy.append(ctas);
  }
  top.append(buy);
  if (card.secure) {
    const secure = el('p', 'acom-merch-card-secure');
    secure.innerHTML = LOCK;
    secure.append(SECURE);
    top.append(secure);
  }
  item.append(top);

  if (card.features.length) {
    const included = el('details', 'acom-merch-card-included', 'whats-included');
    const toggle = el('summary', 'acom-merch-card-included-toggle');
    toggle.append(INCLUDED);
    toggle.insertAdjacentHTML('beforeend', CHEVRON);
    const list = el('div', 'acom-merch-card-features');
    for (const f of card.features) {
      const section = el('section', 'acom-feature-section');
      const title = el('h4', 'acom-feature-section-title');
      if (f.icon) title.append(Object.assign(el('img', 'acom-feature-section-icon'), { src: f.icon, alt: '', width: 16, height: 16, loading: 'lazy' }));
      title.append(f.title);
      const items = el('ul', 'acom-feature-section-items');
      items.setAttribute('role', 'list');
      for (const i of f.items) items.append(Object.assign(el('li'), { innerHTML: i }));
      items.querySelectorAll('a').forEach((a) => { a.className = 'acom-merch-card-link'; });
      section.append(title, items);
      list.append(section);
    }
    included.append(toggle, list);
    item.append(included);
  }
  return item;
}

const MAS_FRAGMENT = '/mas/io/fragment';
const MAS_CLIENT = 'wcms-commerce-ims-ro-user-milo';

function fragmentUrl(href, lang = globalThis.document?.documentElement.lang) {
  const url = new URL(href, globalThis.location?.href);
  if (url.hostname !== 'mas.adobe.com') return url.href;
  const hash = new URLSearchParams(url.hash.slice(1));
  const id = hash.get('fragment') ?? hash.get('query');
  const locale = (lang || 'en-US').replace('-', '_');
  return `${MAS_FRAGMENT}?id=${id}&api_key=${MAS_CLIENT}&locale=${locale}`;
}

const miloLibs = () => globalThis.performance?.getEntriesByType?.('resource')
  .find((e) => /\/[\w-]*libs\/utils\/utils\.js([?#]|$)/.test(e.name))?.name.replace(/\/utils\/utils\.js.*$/, '') ?? null;

const milo = {
  commerce: () => import(/* @vite-ignore */ `${miloLibs()}/blocks/merch/merch.js`).then((m) => m.initService()),
};

function fromAutoblock(link) {
  const block = document.createElement('div');
  block.className = 'merch-card';
  const p = link.parentElement;
  (p?.tagName === 'P' && p.textContent.trim() === link.textContent.trim() ? p : link).replaceWith(block);
  block.append(link);
  const sheet = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: import.meta.url.replace(/\.js([?#].*)?$/, '.css') });
  const loaded = new Promise((done) => { sheet.onload = done; sheet.onerror = done; });
  document.head.append(sheet);
  return { block, loaded };
}

function init(el) {
  const auto = el.tagName === 'A' ? fromAutoblock(el) : null;
  const block = auto?.block ?? el;
  const link = block.querySelector('a[href]');
  if (!link) return block;
  return fetch(fragmentUrl(link.href)).then((r) => (r.ok ? r.json() : null)).catch(() => null).then(async (fragment) => {
    const cards = fragment ? cardsOf(fragment).map(readCard).filter((c) => c.variant === 'pro') : [];
    if (!cards.length) return block;
    await auto?.loaded;
    block.classList.add('acom-merch-card');
    const items = cards.map(buildCard);
    block.replaceChildren(...items);
    rowToggle(block);
    if (auto) await milo.commerce().catch(() => {});
    items.forEach(afterCommerce);
    return block;
  });
}

function rowToggle(block) {
  const top = (d) => Math.round(d.parentElement.getBoundingClientRect().top);
  block.addEventListener('toggle', ({ target }) => {
    if (!target.matches?.('.acom-merch-card-included')) return;
    const row = top(target);
    block.querySelectorAll('.acom-merch-card-included').forEach((d) => {
      if (d !== target && d.open !== target.open && top(d) === row) d.open = target.open;
    });
  }, true);
}

function afterCommerce(item) {
  const main = item.querySelector('.acom-price-group [is="inline-price"]');
  if (!main || !globalThis.customElements?.get('inline-price') || !main.onceSettled) return Promise.resolve();
  return main.onceSettled().then(() => {
    if (main.options?.displayPlanType) main.dataset.displayPlanType = 'false';
    const legal = main.cloneNode(true);
    legal.setAttribute('data-template', 'legal');
    legal.dataset.displayPlanType = 'true';
    main.after(legal);
  });
}

const acomShared=()=>getComputedStyle(document.body).getPropertyValue('--acom-shared')||(window.acomShared??=new Promise(r=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('../../styles/acom-shared.css',import.meta.url),onload:r,onerror:r}))));

export default async function decorate(el) {
  await acomShared();
  el.classList.add('merch-card');
  return init(el);
}

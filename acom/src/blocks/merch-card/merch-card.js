/*
 * Merch card: adobe.com on Spectrum 2, a drop-in for M@S's <merch-card variant="pro">, without Lit.
 * Contract: contracts/acom/merch-card/merch-card.defs.json; its parts are contracts too
 * (price-group, feature-section, s2.checkbox, s2.accordion, s2.link; product-lockup and button atoms).
 * Built by scripts/build-blocks.mjs. The Lit output of the same card is lit/merch-card.lit.js.
 *
 * Authors keep writing cards in M@S Studio. The block holds one link to a collection's fragment JSON
 * (M@S's /mas/io/fragment?id=…, or a saved copy); ours fetches it and draws each card in the
 * collection's order. In a Milo page ours also stands in for Milo's M@S autoblocks (C2-63): the
 * Studio link an author pastes (merch-card-collection-autoblock, merch-card-autoblock). The fields read are M@S's own (fixtures/plans-collection.fragment.json):
 *   mnemonicIcon, subtitle, cardTitle, description, prices, addon, ctas, showSecureLabel,
 *   whatsIncluded, badge.
 * Prices and checkout stay M@S's (d-mc-commerce): the inline-price spans and the buttons' data
 * attributes are kept as authored, for commerce.js to fill.
 *
 * What differs from M@S, on purpose:
 *   - No Lit and no shadow DOM: plain elements, styled by one stylesheet on Spectrum 2 tokens.
 *   - The part names are kept as data-slot on our elements, so a script looking for M@S's slots
 *     still finds them (d-mc-lit-api).
 *   - "See what's included" is closed at every width, as designed (d-mc-features); it is a native
 *     disclosure (details/summary), so the keyboard and the expanded state come from the browser.
 *     Opening or closing one does the same to every card on its row, as M@S's card does (rowToggle).
 *   - The add-on is a real checkbox inside its label (the design draws an icon).
 */
import decorateButton from '../../../generated/atoms/button/button.js';
import decorateProductLockup from '../../../generated/atoms/product-lockup/product-lockup.js';

// Spectrum 2 workflow icons (source/s2/assets/spectrum-icons.json), drawn in the text color.
const LOCK = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20"><path fill="currentColor" d="M11.25 11.5c0-.69-.56-1.25-1.25-1.25s-1.25.56-1.25 1.25c0 .4.2.74.5.97v.78c0 .41.34.75.75.75s.75-.34.75-.75v-.78c.3-.23.5-.57.5-.97Z"/><path fill="currentColor" d="M15 7.03V6.5c0-2.76-2.24-5-5-5s-5 2.24-5 5v.53c-1.12.12-2 1.07-2 2.22v6.5c0 1.24 1.01 2.25 2.25 2.25h9.5c1.24 0 2.25-1.01 2.25-2.25v-6.5c0-1.15-.88-2.1-2-2.22ZM10 3c1.93 0 3.5 1.57 3.5 3.5V7h-7v-.5C6.5 4.57 8.07 3 10 3Zm5.5 12.75c0 .41-.34.75-.75.75h-9.5a.75.75 0 0 1-.75-.75v-6.5c0-.41.34-.75.75-.75h9.5c.41 0 .75.34.75.75v6.5Z"/></svg>';
const CHEVRON = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path fill="currentColor" d="M3.75 7.24a.75.75 0 0 1 1.06-.02l5.19 4.99 5.2-5a.75.75 0 0 1 1.04 1.08l-5.72 5.5a.75.75 0 0 1-1.04 0L3.77 8.3a.75.75 0 0 1-.02-1.06Z"/></svg>';
const SECURE = 'Secure transaction';
const INCLUDED = "See what's included";
// M@S's CTA classes, as authored in Studio -> our button atom's props (S2 Button, d-mc-buttons).
const CTA = { accent: { variant: 'accent' }, 'primary-outline': { variant: 'secondary', fillStyle: 'outline' }, primary: { variant: 'primary' }, secondary: { variant: 'secondary' } };

const el = (tag, cls, slot) => { const e = document.createElement(tag); if (cls) e.className = cls; if (slot) e.dataset.slot = slot; return e; };
const html = (value) => { const t = document.createElement('template'); t.innerHTML = (typeof value === 'string' ? value : value?.value) ?? ''; return t.content; };
const text = (value) => html(value).textContent.replace(/\s+/g, ' ').trim();

/** One M@S card's fields -> what the card draws. Reads, never changes the DOM. */
export function readCard(fields) {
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

/** A collection fragment -> its cards' fields, in the collection's order. A card's own fragment
 * (Milo's merch-card-autoblock: the "Students & Teachers" card) is a collection of one. */
export function cardsOf(fragment) {
  if (fragment.fields?.variant) return [{ id: fragment.id, ...fragment.fields }];
  const ids = fragment.fields?.cards ?? Object.keys(fragment.references ?? {});
  return ids.map((id) => fragment.references?.[id]?.value).filter((v) => v?.fields?.variant).map((v) => ({ id: v.id, ...v.fields }));
}

let uid = 0;
/** One card's element, from readCard's model. */
export function buildCard(card) {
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
      // Each button's name is its visible text; the card's name goes in its description (WCAG 2.5.3).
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
      // No bullets, as designed; role=list keeps it a list for Safari, which drops it otherwise.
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

// M@S's fragment service, as Milo calls it (blocks/merch/merch.js MAS_FRAGMENT_API and its key: Milo's
// public client id, not a secret). Same origin on adobe.com; the local test server answers it from
// saved fragments.
const MAS_FRAGMENT = '/mas/io/fragment';
const MAS_CLIENT = 'wcms-commerce-ims-ro-user-milo';

/** The fragment JSON a link names: an M@S Studio link (Milo's autoblocks, the id in its hash as
 * fragment= or query=) becomes the fragment service's address; any other link is fetched as is. */
export function fragmentUrl(href, lang = globalThis.document?.documentElement.lang) {
  const url = new URL(href, globalThis.location?.href);
  if (url.hostname !== 'mas.adobe.com') return url.href;
  const hash = new URLSearchParams(url.hash.slice(1));
  const id = hash.get('fragment') ?? hash.get('query');
  const locale = (lang || 'en-US').replace('-', '_');
  return `${MAS_FRAGMENT}?id=${id}&api_key=${MAS_CLIENT}&locale=${locale}`;
}

// Where Milo's libs are (C2-64): the folder the page loaded Milo's utils.js from. Reaching Milo's
// helpers from there works wherever this block is served (Milo's path, a product's code, Milo's
// externalLibs) and gets the same modules, with the page's config. Null before Milo has loaded.
export const miloLibs = () => globalThis.performance?.getEntriesByType?.('resource')
  .find((e) => /\/[\w-]*libs\/utils\/utils\.js([?#]|$)/.test(e.name))?.name.replace(/\/utils\/utils\.js.*$/, '') ?? null;

// Commerce starts as Milo's autoblock starts it (merch.js initService: prices and checkout), from
// Milo's libs. A test sets its own.
export const milo = {
  commerce: () => import(/* @vite-ignore */ `${miloLibs()}/blocks/merch/merch.js`).then((m) => m.initService()),
};

/** Milo's M@S autoblocks hand ours the link itself, with no stylesheet (styles: false): the cards go
 * where the link was (its paragraph when it holds only the link, as Milo's), after our sheet loads. */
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

/** Draws the collection the block links to. Returns a promise that settles when the cards are in. */
export default function init(el) {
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

/**
 * "See what's included" opens and closes a whole row, as M@S's card does on adobe.com: the cards
 * whose tops line up with the one toggled follow it (M@S matches offsetTop; at 1024, two cards a
 * row, opening one opens both and the row below stays shut). One card a row (phones): only that one.
 * The toggle event doesn't bubble, so the block listens in the capture phase.
 */
export function rowToggle(block) {
  const top = (d) => Math.round(d.parentElement.getBoundingClientRect().top);
  block.addEventListener('toggle', ({ target }) => {
    if (!target.matches?.('.acom-merch-card-included')) return;
    const row = top(target);
    block.querySelectorAll('.acom-merch-card-included').forEach((d) => {
      if (d !== target && d.open !== target.open && top(d) === row) d.open = target.open;
    });
  }, true);
}

/**
 * Once commerce.js has priced a card (M@S's own card does the same): the plan line under the price
 * ("Annual, billed monthly"), as a copy of the price in commerce.js's legal template. Does nothing
 * where commerce.js is not on the page (test pages write the plan line themselves).
 */
export function afterCommerce(item) {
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

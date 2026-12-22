/*
 * Merch card, the M@S drop-in: our card as M@S's own <merch-card> element, without Lit, for
 * M@S's own collection to create (the goal: cards without Lit). It stands in for
 * /mas/libs/merch-card.js: same tag, same way of receiving content (the aem:load event from its
 * <aem-fragment> child, with the fragment as detail), and the few members M@S's collection calls on
 * a card (filters, size, requestUpdate, aemFragment). Prices and checkout stay commerce.js's: price
 * spans and checkout links are created as its customized elements (inline-price, checkout-link).
 * Built for the live swap by scorecard/merch-card-swap.mjs (esbuild, CSS as text) to generated/lit/merch-card.mas.js.
 *
 * What it does not do yet (the swap measures drawing and loading; these are for a real rollout):
 * other variants (it draws pro only and leaves others empty), the quantity selector, modals, analytics
 * events M@S's card sends.
 */
import { readCard, buildCard, afterCommerce } from '../merch-card.js';
// The styles travel inside the file, as M@S's own card's do, so cards never draw unstyled.
import SHARED from '../../../../milo/styles/acom-shared.css';
import OWN from '../../../../milo/blocks/acom-merch-card/acom-merch-card.css';

/** The card's styles, once per page. */
function styles() {
  if (document.getElementById('acom-merch-card-styles')) return;
  const style = Object.assign(document.createElement('style'), { id: 'acom-merch-card-styles', textContent: `${SHARED}\n${OWN}` });
  document.head.append(style);
}

/** commerce.js's elements are customized built-ins: recreate the parsed ones so they upgrade. */
function asCommerce(root) {
  for (const a of root.querySelectorAll('a[data-wcs-osi]:not([is])')) {
    const link = document.createElement('a', { is: 'checkout-link' });
    for (const { name, value } of a.attributes) link.setAttribute(name, value);
    link.setAttribute('is', 'checkout-link');
    link.append(...a.childNodes);
    a.replaceWith(link);
  }
  for (const s of root.querySelectorAll('span[is="inline-price"]')) {
    const span = document.createElement('span', { is: 'inline-price' });
    for (const { name, value } of s.attributes) span.setAttribute(name, value);
    s.replaceWith(span);
  }
}

class MerchCard extends HTMLElement {
  constructor() {
    super();
    this.filters = {};
    this.size = undefined;
    this.addEventListener('aem:load', (e) => this.hydrate(e));
    this.addEventListener('aem:error', () => { this.failed = true; });
  }

  // M@S's collection asks the card class for per-variant options (a default card, sidenav hooks) and
  // optional-chains the answer; the pro variant needs neither for drawing, so there are none.
  static getFragmentMapping() { return undefined; }

  static getCollectionOptions() { return undefined; }

  get aemFragment() { return this.querySelector('aem-fragment'); }

  connectedCallback() {
    styles();
    this.closest('merch-card-collection')?.classList.add('acom-merch-card');
  }

  /** M@S's collection calls this after filtering (a Lit method); nothing to redo here. */
  requestUpdate() {}

  hydrate(e) {
    if (e.target.nodeName !== 'AEM-FRAGMENT') return;
    const fields = { id: e.detail.id, ...e.detail.fields };
    this.setAttribute('variant', fields.variant ?? '');
    if (fields.variant !== 'pro') return;
    const card = buildCard(readCard(fields));
    asCommerce(card);
    this.querySelector(':scope > .acom-merch-card-item')?.remove();
    this.append(card);
    afterCommerce(card);
    this.dispatchEvent(new CustomEvent('mas:ready', { bubbles: true, composed: true }));
  }
}

if (!customElements.get('merch-card')) customElements.define('merch-card', MerchCard);
export { MerchCard };

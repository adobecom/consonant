/*
 * Merch card, the Lit output: the same card as ../merch-card.js, as a Lit element, for M@S
 * (d-mc-lit-api). Same contract, same reader (readCard), same atoms, same stylesheet; only the
 * drawing differs: a lit-html template instead of DOM calls. Built by scripts/build-merch-card-lit.mjs
 * (esbuild, Lit bundled in) to generated/lit/merch-card.lit.js.
 *
 * Kept from M@S's <merch-card>: the tag, the variant attribute, the part names (data-slot).
 * Not kept: the shadow root. The card renders into its own children (createRenderRoot returns
 * this), so one stylesheet styles both outputs and the two can be swapped and measured like for
 * like. If M@S needs the shadow root, that is a call for the M@S team (d-mc-lit-api).
 */
import { LitElement, html, nothing } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import decorateButton from '../../../../generated/atoms/button/button.js';
import decorateProductLockup from '../../../../generated/atoms/product-lockup/product-lockup.js';
import { readCard, cardsOf, afterCommerce, rowToggle } from '../merch-card.js';

const LOCK = html`<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20"><path fill="currentColor" d="M11.25 11.5c0-.69-.56-1.25-1.25-1.25s-1.25.56-1.25 1.25c0 .4.2.74.5.97v.78c0 .41.34.75.75.75s.75-.34.75-.75v-.78c.3-.23.5-.57.5-.97Z"/><path fill="currentColor" d="M15 7.03V6.5c0-2.76-2.24-5-5-5s-5 2.24-5 5v.53c-1.12.12-2 1.07-2 2.22v6.5c0 1.24 1.01 2.25 2.25 2.25h9.5c1.24 0 2.25-1.01 2.25-2.25v-6.5c0-1.15-.88-2.1-2-2.22ZM10 3c1.93 0 3.5 1.57 3.5 3.5V7h-7v-.5C6.5 4.57 8.07 3 10 3Zm5.5 12.75c0 .41-.34.75-.75.75h-9.5a.75.75 0 0 1-.75-.75v-6.5c0-.41.34-.75.75-.75h9.5c.41 0 .75.34.75.75v6.5Z"/></svg>`;
const CHEVRON = html`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path fill="currentColor" d="M3.75 7.24a.75.75 0 0 1 1.06-.02l5.19 4.99 5.2-5a.75.75 0 0 1 1.04 1.08l-5.72 5.5a.75.75 0 0 1-1.04 0L3.77 8.3a.75.75 0 0 1-.02-1.06Z"/></svg>`;

let uid = 0;

export class MerchCard extends LitElement {
  static properties = { variant: { reflect: true }, fields: { attribute: false } };

  createRenderRoot() { return this; }

  render() {
    if (!this.fields) return nothing;
    const c = readCard(this.fields);
    this.cardId ??= `acom-merch-card-lit-${uid += 1}`;
    const id = this.cardId;
    for (const { a } of c.ctas) { a.classList.add('button'); a.removeAttribute('aria-label'); a.setAttribute('aria-describedby', id); }
    return html`<div class="acom-merch-card-item" data-variant=${c.variant}>
  <div class="acom-merch-card-top" data-slot="top-card">
    ${c.icon || c.label ? html`<div data-slot="icons" class="lockup">${c.icon ? html`<img src=${c.icon} alt="" width="24" height="24" loading="lazy">` : nothing}${c.label}</div>` : nothing}
    <div class="acom-merch-card-copy">
      <h3 class="acom-merch-card-name" data-slot="heading-xs" id=${id}>${c.name}</h3>
      <div class="acom-merch-card-description" data-slot="body-xs">${c.description}</div>
    </div>
    <div class="acom-merch-card-buy">
      <div class="acom-price-group" data-slot="heading-m">${c.prices}</div>
      ${c.addon ? html`<label class="s2a-checkbox" data-slot="addon"><input type="checkbox"><span class="label">${c.addon.label}</span>${c.addon.prices}</label>` : nothing}
      ${c.ctas.length ? html`<div class="acom-merch-card-ctas" data-slot="footer">${c.ctas.map(({ a }) => a)}</div>` : nothing}
    </div>
    ${c.secure ? html`<p class="acom-merch-card-secure">${LOCK}Secure transaction</p>` : nothing}
  </div>
  ${c.features.length ? html`<details class="acom-merch-card-included" data-slot="whats-included">
    <summary class="acom-merch-card-included-toggle">See what's included${CHEVRON}</summary>
    <div class="acom-merch-card-features">${c.features.map((f) => html`<section class="acom-feature-section">
      <h4 class="acom-feature-section-title">${f.icon ? html`<img class="acom-feature-section-icon" src=${f.icon} alt="" width="16" height="16" loading="lazy">` : nothing}${f.title}</h4>
      <ul class="acom-feature-section-items" role="list">${f.items.map((i) => html`<li>${unsafeHTML(i)}</li>`)}</ul>
    </section>`)}</div>
  </details>` : nothing}
</div>`;
  }

  firstUpdated() {
    // The atoms upgrade what the template drew, as they do authored markup (the same calls as ours).
    const lockup = this.querySelector('[data-slot="icons"]');
    if (lockup) decorateProductLockup(lockup, { chevron: '' });
    const c = readCard(this.fields);
    const looks = c.ctas.map(({ look }) => look);
    this.querySelectorAll('.acom-merch-card-ctas > a').forEach((a, i) => decorateButton(a, { ...looks[i], size: 'l' }));
    this.querySelectorAll('.acom-merch-card-description a, .acom-feature-section a').forEach((a) => a.classList.add('acom-merch-card-link'));
    afterCommerce(this);
  }
}
if (!customElements.get('merch-card')) customElements.define('merch-card', MerchCard);

/** The same entry as the plain block: one collection link in, one card element per pro card out. */
export default async function init(block) {
  const link = block.querySelector('a[href]');
  if (!link) return block;
  const fragment = await fetch(link.href).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!fragment) return block;
  const cards = cardsOf(fragment).filter((f) => f.variant === 'pro');
  if (!cards.length) return block;
  block.classList.add('acom-merch-card');
  block.replaceChildren(...cards.map((fields) => Object.assign(document.createElement('merch-card'), { variant: fields.variant, fields })));
  rowToggle(block);
  return block;
}

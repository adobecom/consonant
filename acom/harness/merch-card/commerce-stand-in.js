// Test pages only (served by serve-milo.mjs in place of Milo's blocks/merch/merch.js on swapped pages):
// stands in for commerce.js, which on adobe.com writes each price and points each button at checkout.
// Prices are what commerce.js wrote on the live CC Pro plans page (offers.json, read by
// scripts/read-milo-plan-prices.mjs), by offer id, template and promotion code; the plan line ("Annual, billed
// monthly") is the live page's legal template, added after the price as M@S's card does.
const offers = fetch(new URL('/harness/merch-card/offers.json', import.meta.url)).then((r) => r.json()).then((j) => j.offers);

function fill(all) {
  for (const span of document.querySelectorAll('span[is="inline-price"][data-wcs-osi]:not([data-acom-filled])')) {
    const osi = span.dataset.wcsOsi;
    const template = span.dataset.template ?? 'price';
    const html = all[`${osi}|${template}|${span.dataset.promotionCode ?? ''}`];
    if (!html) continue;
    span.innerHTML = html;
    span.dataset.acomFilled = '';
    const legal = Object.entries(all).find(([k]) => k.startsWith(`${osi}|legal|`))?.[1];
    // Only the card's price line, as our card's afterCommerce does: prices inside the description stay bare.
    if (template === 'price' && span.closest('.acom-price-group') && legal && !span.nextElementSibling?.matches('[data-template="legal"]')) {
      const plan = Object.assign(document.createElement('span'), { innerHTML: legal });
      plan.setAttribute('is', 'inline-price');
      Object.assign(plan.dataset, { wcsOsi: osi, template: 'legal', acomFilled: '' });
      span.after(plan);
    }
  }
  document.querySelectorAll('a[data-wcs-osi]:not([href])').forEach((a) => a.setAttribute('href', '#'));
}

let started;
export async function initService() {
  if (!started) {
    const all = await offers;
    fill(all);
    started = new MutationObserver(() => fill(all));
    started.observe(document.body, { childList: true, subtree: true });
  }
  return true;
}

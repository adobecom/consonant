/* Built by acom/scripts/build-blocks.mjs. Do not edit. Milo's button rules our blocks need (C2-65),
 * run with Milo's own functions on the links Milo's decorateButtons takes. Loaded by a block on /kr only. */
const libs = () => globalThis.performance?.getEntriesByType?.('resource')
  .find((e) => /\/[\w-]*libs\/utils\/utils\.js([?#]|$)/.test(e.name))?.name.replace(/\/utils\/utils\.js.*$/, '');
export default async function rules(el) {
  if (!libs() || el.tagName === 'A') return;
  const { shouldBlockFreeTrialLinks } = await import(`${libs()}/utils/utils.js`);
  // A carousel's slides are sections of their own, named in their metadata ("carousel: <name>");
  // Milo's rich-content decorates them, so the rule covers them too (Social Proof, C2-65).
  const name = el.querySelector(':scope > div > div')?.textContent.trim();
  const area = el.closest('.fragment, main') ?? document;
  const slides = name ? [...area.querySelectorAll('.section-metadata > div > div:first-child')]
    .filter((k) => k.textContent.trim() === 'carousel' && k.nextElementSibling?.textContent.trim() === name)
    .map((k) => k.closest('.section')).filter(Boolean) : [];
  [el, ...slides].flatMap((r) => [...r.querySelectorAll('em a, strong a, p > a strong')]).forEach((b) => {
    const merchLink = (b.classList.contains('merch-card-autoblock') || b.classList.contains('merch')) && b.classList.contains('link-block');
    if (!merchLink) shouldBlockFreeTrialLinks?.(b);
  });
}

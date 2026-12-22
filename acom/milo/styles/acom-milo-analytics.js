/* Built by acom/scripts/build-blocks.mjs. Do not edit. Milo's analytics helpers our blocks need (C2-70):
 * labels through processTrackingLabels (translated back to English with the page's config) and events through
 * sendAnalytics, from the Milo the page loaded. Resolves to null without Milo. */
const libs = () => globalThis.performance?.getEntriesByType?.('resource')
  .find((e) => /\/[\w-]*libs\/utils\/utils\.js([?#]|$)/.test(e.name))?.name.replace(/\/utils\/utils\.js.*$/, '');
let ready;
export default function milo() {
  ready ??= libs() ? Promise.all([import(`${libs()}/martech/helpers.js`), import(`${libs()}/utils/utils.js`)]).then(([m, u]) => {
    const config = u.getConfig();
    return { label: (t, n) => m.processTrackingLabels(t ?? '', config, n), send: m.sendAnalytics, martech: config?.mep?.martech || '' };
  }, () => null) : Promise.resolve(null);
  return ready;
}
// Milo's elastic-carousel hover event: the first time a card is hovered or focused, once per page,
// user-hover|<section label>|<block label>.
let hovered;
export function hover(list) {
  const on = (e) => {
    if (hovered || !e.target.closest?.('a')) return;
    hovered = true;
    const block = list.closest('[daa-lh]');
    milo().then((a) => a?.send(`user-hover|${block?.parentElement?.closest('[daa-lh]')?.getAttribute('daa-lh')}|${block?.getAttribute('daa-lh')}`));
  };
  list.addEventListener('pointerover', on);
  list.addEventListener('focusin', on);
}
// Milo's words for a video's pause control (utils/decorate.js decoratePausePlayWrapper): [pause, play].
let words;
export const motionWords = () => (words ??= libs() ? Promise.all([import(`${libs()}/features/placeholders.js`), import(`${libs()}/utils/utils.js`)])
  .then(([p, u]) => p.replaceKeyArray(['pause-motion', 'play-motion'], u.getFedsPlaceholderConfig()), () => null) : Promise.resolve(null));

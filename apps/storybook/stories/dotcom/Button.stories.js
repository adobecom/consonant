// adobe.com atom: Button (contract acom.button), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderRouterMarquee } from './RouterMarquee.stories.js';
import { renderMerchCards } from './MerchCard.stories.js';
import { piece, phone, LIGHT, DARK, flatHero } from './piece.js';

export default {
  title: 'adobe.com/Atoms/Button',
  parameters: {
    contract: 'acom.button', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "Spectrum 2's button with adobe.com's cta treatment (label 14/18, the design's padding) and cta-solid. Shown as the hero and the merch card draw it. Hover, press or tab to one to see its states." } },
  },
};

export const OnDark = {
  name: 'On dark: the hero buttons',
  render: () => piece(() => renderRouterMarquee({}), '.acom-rm-slide.is-active .acom-rm-ctas', { ready: '.acom-rm-viewport', frame: DARK, setup: flatHero, caption: 'Router marquee: the hero button on dark (cta, cta-solid).' }),
};

export const OnLight = {
  name: 'On light: a merch card button',
  render: () => piece(() => renderMerchCards({ count: 1 }), '.acom-merch-card .s2a-button', { frame: LIGHT, caption: 'Merch card: the card footer button.' }),
};

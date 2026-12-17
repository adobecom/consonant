// adobe.com molecule: Router card (contract acom.router-card), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderRouterMarquee } from './RouterMarquee.stories.js';
import { piece, phone, LIGHT, DARK, flatHero } from './piece.js';

export default {
  title: 'adobe.com/Molecules/Router card',
  parameters: {
    contract: 'acom.router-card', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "A card in the homepage hero's row: the product lockup and the slide's label, with the timer bar on the active one. Stacked from 1280 up (orientation block), in a line below (inline)." } },
  },
};

export const Active = {
  name: 'Active (the slide showing)',
  render: () => piece(() => renderRouterMarquee({}), '.acom-rm-card', { ready: '.acom-rm-viewport', frame: DARK, setup: flatHero }),
};

export const Default = {
  name: 'Not active',
  render: () => piece(() => renderRouterMarquee({}), '.acom-rm-card', { index: 1, ready: '.acom-rm-viewport', frame: DARK, setup: flatHero }),
};

export const Phone = {
  name: 'Phone (inline)',
  render: () => piece(() => renderRouterMarquee({ viewport: 'mobile' }), '.acom-rm-card', { ready: '.acom-rm-viewport', frame: DARK, setup: flatHero }),
  ...phone,
};

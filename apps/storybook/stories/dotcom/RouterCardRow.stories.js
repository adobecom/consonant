// adobe.com molecule: Router card row (contract acom.router-card-row), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderRouterMarquee } from './RouterMarquee.stories.js';
import { piece, phone, LIGHT, DARK, flatHero } from './piece.js';

export default {
  title: 'adobe.com/Molecules/Router card row',
  parameters: {
    contract: 'acom.router-card-row', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "The hero's row of router cards, one per slide; the active one carries the timer. From 1280 up the pause control sits after it; where the row doesn't fit, above it (d-controls-fit)." } },
  },
};

export const Default = {
  name: 'The row',
  render: () => piece(() => renderRouterMarquee({}), '.acom-rm-cards', { ready: '.acom-rm-viewport', frame: DARK, setup: flatHero }),
};

export const Phone = {
  name: 'Phone',
  render: () => piece(() => renderRouterMarquee({ viewport: 'mobile' }), '.acom-rm-cards', { ready: '.acom-rm-viewport', frame: DARK, setup: flatHero }),
  ...phone,
};

// adobe.com molecule: Feature section (contract acom.feature-section), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderMerchCards } from './MerchCard.stories.js';
import { piece, phone, LIGHT, DARK } from './piece.js';

export default {
  title: 'adobe.com/Molecules/Feature section',
  parameters: {
    contract: 'acom.feature-section', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "A section of a merch card's What's included: a title, an icon and the items. The first section sits under the button; the rest follow, each with a rule above (position)." } },
  },
};

export const First = {
  name: 'First section',
  render: () => piece(() => renderMerchCards({ count: 1, open: true }), '.acom-feature-section', { frame: LIGHT }),
};

export const Rest = {
  name: 'A later section',
  render: () => piece(() => renderMerchCards({ count: 1, open: true }), '.acom-feature-section', { index: 1, frame: LIGHT }),
};

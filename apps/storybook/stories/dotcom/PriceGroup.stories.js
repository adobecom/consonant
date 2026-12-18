// adobe.com molecule: Price group (contract acom.price-group), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderMerchCards } from './MerchCard.stories.js';
import { piece, phone, LIGHT, DARK } from './piece.js';

export default {
  title: 'adobe.com/Molecules/Price group',
  parameters: {
    contract: 'acom.price-group', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "The price on a merch card: the price, the term and, when there is one, the promotion. Drawn by the merch card's own builder from the plans collection." } },
  },
};

export const Default = {
  name: 'On a merch card',
  render: () => piece(() => renderMerchCards({ count: 1 }), '.acom-price-group', { frame: LIGHT }),
};

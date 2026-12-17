// adobe.com molecule: Category card row (contract acom.category-card-row), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderCategoryRouter } from './CategoryRouter.stories.js';
import { piece, phone, LIGHT, DARK } from './piece.js';

export default {
  title: 'adobe.com/Molecules/Category card row',
  parameters: {
    contract: 'acom.category-card-row', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "The category router's row of cards. One card opens at a time; the row stays centered where it fits (d-cr-row-anchor). On phones it is a deck." } },
  },
};

export const Default = {
  name: 'The row',
  render: () => piece(() => renderCategoryRouter(), '.acom-cr-list', { frame: LIGHT }),
};

export const Phone = {
  name: 'Phone: the deck',
  render: () => piece(() => renderCategoryRouter(), '.acom-cr-list', { frame: LIGHT }),
  ...phone,
};

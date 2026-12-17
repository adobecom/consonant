// adobe.com molecule: Category card (contract acom.category-card), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderCategoryRouter } from './CategoryRouter.stories.js';
import { piece, phone, LIGHT, DARK } from './piece.js';

export default {
  title: 'adobe.com/Molecules/Category card',
  parameters: {
    contract: 'acom.category-card', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: 'One card of the category router: the product lockup, the picture or video, the title and the description. It opens on hover or keyboard focus (state active): hover it, or tab to it.' } },
  },
};

export const Default = {
  name: 'At rest (hover or tab to open)',
  render: () => piece(() => renderCategoryRouter(), '.acom-cr-card', { frame: LIGHT }),
};

export const Phone = {
  name: 'Phone',
  render: () => piece(() => renderCategoryRouter(), '.acom-cr-card', { frame: LIGHT }),
  ...phone,
};

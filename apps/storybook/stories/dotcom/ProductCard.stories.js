// adobe.com molecule: Product card (contract acom.product-card), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderProducts } from './Products.stories.js';
import { piece, phone, LIGHT, DARK } from './piece.js';

export default {
  title: 'adobe.com/Molecules/Product card',
  parameters: {
    contract: 'acom.product-card', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: 'A Products card: the app icon, the title and the body, on its picture; the picture fades in on hover. Hover it to see that.' } },
  },
};

export const Default = {
  name: 'One card (hover it)',
  render: () => piece(() => renderProducts(), '.acom-product-card', { frame: DARK }),
};

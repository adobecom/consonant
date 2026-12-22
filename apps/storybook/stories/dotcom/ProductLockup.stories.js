// adobe.com atom: Product lockup (contract acom.product-lockup), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderRouterMarquee } from './RouterMarquee.stories.js';
import { renderCategoryRouter } from './CategoryRouter.stories.js';
import { renderMerchCards } from './MerchCard.stories.js';
import { piece, phone, LIGHT, DARK, flatHero } from './piece.js';

export default {
  title: 'adobe.com/Atoms/Product lockup',
  parameters: {
    contract: 'acom.product-lockup', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "adobe.com's own atom: an app icon and a label, with an optional chevron (Spectrum 2 has nothing that pairs them; d-lockup-no-s2). The router card, the category card and the merch card each set their own size on it." } },
  },
};

export const RouterCard = {
  name: 'In a router card (on dark)',
  render: () => piece(() => renderRouterMarquee({}), '.acom-rm-card .acom-product-lockup', { ready: '.acom-rm-viewport', frame: DARK, setup: flatHero, caption: 'Router marquee card: 18 px icon, label trimmed to its capitals, chevron.' }),
};

export const CategoryCard = {
  name: 'In a category card',
  render: () => piece(() => renderCategoryRouter(), '.acom-cr-lockup', { frame: LIGHT, caption: 'Category router card: the product name over the card.' }),
};

export const MerchCard = {
  name: 'In a merch card',
  render: () => piece(() => renderMerchCards({ count: 1 }), '.acom-merch-card .acom-product-lockup', { frame: LIGHT, caption: 'Merch card: the app icon at the card top.' }),
};

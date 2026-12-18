// adobe.com molecule: Whats New card (contract acom.whats-new-card), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderWhatsNew } from './WhatsNew.stories.js';
import { piece, phone, LIGHT, DARK } from './piece.js';

export default {
  title: 'adobe.com/Molecules/What’s New card',
  parameters: {
    contract: 'acom.whats-new-card', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "A What's New card: the picture or video, the product icon, the title, the description and the link. Two layouts: featured (wide, from 768 up) and stacked." } },
  },
};

export const Featured = {
  name: 'Featured',
  render: () => piece(() => renderWhatsNew(), '.acom-wn-card', { frame: LIGHT }),
};

export const Stacked = {
  name: 'Stacked',
  render: () => piece(() => renderWhatsNew(), '.acom-wn-card', { index: 1, frame: LIGHT }),
};

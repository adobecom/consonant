// adobe.com block: Rich content (contract acom.rich-content), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderWhatsNew } from './WhatsNew.stories.js';
import { renderProducts } from './Products.stories.js';
import { piece, phone, LIGHT, DARK } from './piece.js';

export default {
  title: 'adobe.com/Blocks/Rich content',
  parameters: {
    contract: 'acom.rich-content', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "adobe.com's heading block: an eyebrow, a heading, a paragraph and, in a hero, buttons. It heads What's New, Products, Social Proof and the category router; Products opens with its hero form." } },
  },
};

export const Heading = {
  name: "Heading (What's New)",
  render: () => piece(() => renderWhatsNew(), '.acom-rc', { frame: LIGHT }),
};

export const Hero = {
  name: 'Hero (Products)',
  render: () => piece(() => renderProducts(), '.acom-rc-hero', { frame: DARK }),
};

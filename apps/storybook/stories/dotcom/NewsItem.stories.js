// adobe.com molecule: News item (contract acom.news-item), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderNews } from './News.stories.js';
import { piece, phone, LIGHT, DARK } from './piece.js';

export default {
  title: 'adobe.com/Molecules/News item',
  parameters: {
    contract: 'acom.news-item', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "One News story: the title, the body and the link, which sits at the item's foot so the links in a row line up." } },
  },
};

export const Default = {
  name: 'One item',
  render: () => piece(() => renderNews(), '.acom-news-item', { frame: LIGHT }),
};

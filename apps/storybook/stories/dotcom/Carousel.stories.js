// adobe.com molecule: Carousel (contract acom.carousel), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderSocialProof } from './SocialProof.stories.js';
import { piece, phone, LIGHT, DARK } from './piece.js';

export default {
  title: 'adobe.com/Molecules/Carousel',
  parameters: {
    contract: 'acom.carousel', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: 'The Social Proof carousel: the slides, the arrows and the dot pagination. It is the block itself (its root is .acom-social-proof); this story shows it at the three widths. Use the arrows or the keyboard to move it.' } },
  },
};

export const Desktop = { name: 'Desktop', render: () => renderSocialProof() };
export const Phone = { name: 'Phone', render: () => renderSocialProof(), ...phone };

// adobe.com molecule: Testimonial slide (contract acom.testimonial-slide), drawn by its block's own
// code and shown on its own (piece.js; backlog C2-48).
import { renderSocialProof } from './SocialProof.stories.js';
import { flatTrack, piece, phone, LIGHT, DARK } from './piece.js';

export default {
  title: 'adobe.com/Molecules/Testimonial slide',
  parameters: {
    contract: 'acom.testimonial-slide', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "One testimonial: the quote, the name, the title and the link. Drawn by Social Proof's own code." } },
  },
};

export const Default = {
  name: 'One slide',
  render: () => piece(() => renderSocialProof(), '.acom-sp-slide:not([inert])', { frame: LIGHT, setup: flatTrack }),
};

export const Phone = {
  name: 'Phone',
  render: () => piece(() => renderSocialProof(), '.acom-sp-slide:not([inert])', { frame: LIGHT, setup: flatTrack }),
  ...phone,
};

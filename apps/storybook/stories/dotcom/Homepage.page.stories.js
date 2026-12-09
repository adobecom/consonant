// adobe.com homepage, pieced together block by block as each one was built on Spectrum 2.
// Sections come from acom/docs/breakdown.md, top to bottom; every one is built (2026-12-08).
import '../../../../acom/milo/tokens.css';
import '../../../../acom/src/page/panel.css';
import { renderRouterMarquee } from './RouterMarquee.stories.js';
import { renderCategoryRouter } from './CategoryRouter.stories.js';
import { renderWhatsNew } from './WhatsNew.stories.js';
import { renderSocialProof } from './SocialProof.stories.js';
import { renderNews } from './News.stories.js';
import { renderProducts } from './Products.stories.js';

export default {
  title: 'adobe.com/Pages/Homepage',
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: "The adobe.com homepage on Spectrum 2, built up one block at a time. Built so far: the router marquee, the category router, What's New (its heading is our rich-content, inside Milo's own sections), Social Proof (the testimonials carousel), News and Products (its dark hero is our rich-content), with today's live content and assets from adobe.com. Navigation and footer are the shared ones every adobe.com page loads, outside this rebuild." } },
  },
};

export const Homepage = {
  args: { media: 'live' },
  argTypes: { media: { control: 'inline-radio', options: ['live', 'none'] } },
  render: ({ media }) => {
    const page = document.createElement('main');
    // The hero's section is authored with Milo's parallax-move-up-fast style, as on adobe.com:
    // it pins and rolls under the panel (acom/src/page/panel.css).
    const hero = renderRouterMarquee({ media });
    hero.classList.add('parallax-move-up-fast');
    page.append(hero);
    page.append(renderCategoryRouter({ media }));
    // What's New: Milo's three sections (heading, featured card, three cards) with our code inside.
    page.append(renderWhatsNew({ media, tag: 'div' }));
    // Social Proof: the testimonials fragment, one section per slide, with our carousel built over it.
    page.append(renderSocialProof({ media, tag: 'div' }));
    // News: Milo's news table with our code inside; the stories rise in Milo's stagger.
    page.append(renderNews({ tag: 'div' }));
    // Products: the dark hero (our rich-content) and the nine cards, below the panel, as on adobe.com.
    page.append(renderProducts({ media, tag: 'div' }));
    return page;
  },
};

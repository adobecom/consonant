// adobe.com homepage, pieced together block by block as each one is built on Spectrum 2.
// Sections come from acom/docs/breakdown.md, top to bottom. A section not built yet shows as an
// outlined slot with the Milo block it replaces, so the page reads as a plan as well as a preview.
import '../../../../acom/milo/tokens.css';
import '../../../../acom/src/page/panel.css';
import { renderRouterMarquee } from './RouterMarquee.stories.js';
import { renderCategoryRouter } from './CategoryRouter.stories.js';
import { renderWhatsNew } from './WhatsNew.stories.js';
import { renderSocialProof } from './SocialProof.stories.js';
import { renderNews } from './News.stories.js';

const NEXT = [
  { name: 'Products', milo: 'not confirmed: base-card, explore-card or hover-list' },
];

function slot({ name, milo, note }) {
  const el = document.createElement('section');
  el.setAttribute('aria-label', `${name}, not built yet`);
  // Story stage only: --s2-* tokens are the ones acom/milo/tokens.css loads; currentColor keeps the
  // outline readable on any theme.
  el.style.cssText = [
    'margin: var(--s2-spacing-800) var(--s2-spacing-900)',
    'padding: var(--s2-spacing-800)',
    'border: 2px dashed currentColor /* hardcoded: placeholder outline, story stage only */',
    'border-radius: var(--s2-spacing-200)',
    'color: var(--s2-gray-1000)',
    'opacity: 0.7',
    'font-family: adobe-clean, sans-serif',
  ].join(';');
  el.innerHTML = `<strong>${name}</strong><br>Not built yet. Milo today: <code>${milo}</code>${note ? `<br>${note}` : ''}`;
  return el;
}

export default {
  title: 'adobe.com/Pages/Homepage',
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: "The adobe.com homepage on Spectrum 2, built up one block at a time. Built so far: the router marquee, the category router, What's New (its heading is our rich-content, inside Milo's own sections), Social Proof (the testimonials carousel) and News, with today's live content and assets from adobe.com. Navigation and footer are the shared ones every adobe.com page loads, outside this rebuild." } },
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
    // The rest of the panel: the sections not built yet sit on it, and it closes the page's
    // panel (rounded-corners-bottom), so the pinned hero never shows behind them.
    const rest = document.createElement('div');
    rest.className = 'section rounded-corners-bottom';
    // Story stage only: flow-root keeps the first slot's margin inside the panel; the 1px overlap
    // closes the sub-pixel seam where the hero showed through between the two panel sections.
    rest.style.cssText = 'display: flow-root; margin-block-start: -1px';
    for (const section of NEXT) rest.append(slot(section));
    page.append(rest);
    return page;
  },
};

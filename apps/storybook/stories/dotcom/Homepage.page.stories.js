// adobe.com homepage, pieced together block by block as each one is built on Spectrum 2.
// Sections come from acom/docs/breakdown.md, top to bottom. A section not built yet shows as an
// outlined slot with the Milo block it replaces, so the page reads as a plan as well as a preview.
import '../../../../acom/milo/tokens.css';
import { renderRouterMarquee } from './RouterMarquee.stories.js';
import { renderCategoryRouter } from './CategoryRouter.stories.js';

const NEXT = [
  { name: 'Features', milo: 'rich-content heading + base-card ×3' },
  { name: 'Social proof', milo: 'carousel-c2' },
  { name: 'News', milo: 'news' },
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
    docs: { description: { component: "The adobe.com homepage on Spectrum 2, built up one block at a time. Built so far: the router marquee and the category router's cards, with today's live content and assets from adobe.com. Navigation and footer are the shared ones every adobe.com page loads, outside this rebuild." } },
  },
};

export const Homepage = {
  args: { media: 'live' },
  argTypes: { media: { control: 'inline-radio', options: ['live', 'none'] } },
  render: ({ media }) => {
    const page = document.createElement('main');
    page.append(renderRouterMarquee({ media }));
    // The category router's heading stays Milo's rich-content for now (proposed 2026-12-03: other
    // sections use it too), so here it is a slot; the cards below it are ours.
    page.append(slot({ name: 'Category router heading', milo: 'rich-content', note: "Stays Milo's for now: other sections use it, so rebuilding it here would add bytes without removing any." }));
    page.append(renderCategoryRouter({ media }));
    for (const section of NEXT) page.append(slot(section));
    return page;
  },
};

// adobe.com plans pages, section by section as the live page has them (read 2026-12-15). Sections we
// have rebuilt on Spectrum 2 are drawn with our code; the rest are marked "not rebuilt yet", with the
// Milo block that draws them live, so the story never looks more finished than the page is.
//   CC Pro plans  https://www.adobe.com/creativecloud/pro/plans.html
//   Pricing       https://www.adobe.com/pricing.html
import { renderPricingBar } from './PricingBar.stories.js';
import { renderMerchCards } from './MerchCard.stories.js';

/** A section we haven't rebuilt: its name, what it is live, and the backlog item that builds it. */
function notBuilt(name, what, item) {
  const box = document.createElement('div');
  box.className = 'plans-story-todo';
  box.innerHTML = '<p class="plans-story-todo-title"></p><p class="plans-story-todo-note"></p>';
  box.querySelector('.plans-story-todo-title').textContent = `Not rebuilt yet: ${name}`;
  box.querySelector('.plans-story-todo-note').textContent = `${what}${item ? ` (${item})` : ''}`;
  return box;
}

// Story only: the page's side margins (5/6 of the window, 24px on phones) and the placeholder look.
const PAGE_CSS = [
  '.plans-story{display:flex;flex-direction:column;gap:var(--s2-spacing-600);padding:var(--s2-spacing-600) max(8.333%, (100% - 1600px) / 2);background:var(--s2-gray-25)}',
  '@media (max-width:599px){.plans-story{padding-inline:var(--s2-spacing-400)}}',
  '.plans-story-todo{padding:var(--s2-spacing-400);border:2px dashed var(--s2-gray-400);border-radius:var(--s2-corner-radius-500);color:var(--s2-gray-800);font-family:var(--acom-type-body-sm-family, sans-serif)}',
  '.plans-story-todo p{margin:0}',
  '.plans-story-todo-title{font-weight:700}',
].join('\n');

function page(...sections) {
  // The section (full width) and, inside it, the page's container, as the other page stories.
  const section = document.createElement('div');
  const root = document.createElement('div');
  root.className = 'plans-story';
  root.append(...sections);
  section.append(Object.assign(document.createElement('style'), { textContent: PAGE_CSS }), root);
  return section;
}

function ccProPlans() {
  return page(
    notBuilt('page heading', 'Creativity and design / Plans to create anything. Milo\'s rich-content; ours exists (What\'s New heading), not yet authored for this page', 'C2-49'),
    notBuilt('Photo · Design · Video tabs, and the Plans for switch', 'Milo\'s tabs block (radio style): Individuals, Students & Teachers, Businesses; each tab holds a card collection', 'C2-49'),
    renderMerchCards(),
    notBuilt('See all plans', 'a secondary button under the cards', 'C2-49'),
    notBuilt('Why choose Creative Cloud.', 'six image cards: Milo\'s base-card; ours is built for What\'s New, not yet checked against this page', 'C2-49'),
    notBuilt('Frequently Asked Questions', 'Milo\'s faq block', 'C2-49'),
  );
}

function pricing({ selected }) {
  const bar = renderPricingBar({ selected });
  bar.querySelector('.pricing-story').style.padding = '0';
  return page(
    notBuilt('page heading', 'Adobe has something for everyone. Milo\'s rich-content', 'C2-49'),
    bar,
    notBuilt('the product cards and the filter drawer', 'M@S\'s card collection: product cards (another variant than the plans pages\' card), the All Filters drawer, result counts', 'C2-49'),
  );
}

const viewport = (value, name, width, height, type) => ({ globals: { viewport: { value } }, parameters: { viewport: { options: { [value]: { name, styles: { width: `${width}px`, height: `${height}px` }, type } } } } });

export default {
  title: 'adobe.com/Pages/Plans pages',
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'Two adobe.com plans pages, section by section as live (2026-12-15). Rebuilt sections are drawn with our code; dashed boxes are sections still drawn by Milo or M@S, with the backlog item that rebuilds them. CC Pro plans has no filter bar; the bar is on the Pricing page.' } },
  },
};

export const CCProPlans = { name: 'CC Pro plans, 1440', render: ccProPlans, ...viewport('pl1440', '1440 — Desktop', 1440, 1400, 'desktop') };
export const CCProPlansPhone = { name: 'CC Pro plans, phone', render: ccProPlans, ...viewport('pl375', '375 — Phone', 375, 900, 'mobile') };
export const Pricing = {
  name: 'Pricing, 1440',
  render: pricing,
  args: { selected: 'featured' },
  argTypes: { selected: { control: 'select', options: ['featured', 'all', 'photography', 'individuals', 'business'] } },
  ...viewport('pr1440', '1440 — Desktop', 1440, 900, 'desktop'),
};
export const PricingPhone = { ...Pricing, name: 'Pricing, phone', ...viewport('pr375', '375 — Phone', 375, 900, 'mobile') };

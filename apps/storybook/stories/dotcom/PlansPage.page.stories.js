// adobe.com CC Pro plans page, the part we rebuilt on Spectrum 2: the Pricing filter bar over the
// merch cards, in one collection container as on adobe.com. Content is the live page's (the bar's
// groups and labels, read 2026-12-14; the Photo tab's cards, saved 2026-12-10). The rest of the
// page (hero, tabs, drawer, footer) is still Milo's and isn't drawn here.
import { renderPricingBar } from './PricingBar.stories.js';
import { renderMerchCards } from './MerchCard.stories.js';

function render({ selected }) {
  const section = renderPricingBar({ selected });
  section.querySelector('.pricing-story').append(renderMerchCards());
  section.firstElementChild.insertAdjacentHTML('afterend', '<style>.pricing-story{background:var(--s2-gray-25)}</style>'); // story only: the page's gray
  return section;
}

const viewport = (value, name, width, height, type) => ({ globals: { viewport: { value } }, parameters: { viewport: { options: { [value]: { name, styles: { width: `${width}px`, height: `${height}px` }, type } } } } });

export default {
  title: 'adobe.com/Pages/CC Pro plans',
  render,
  args: { selected: 'photography' },
  argTypes: { selected: { control: 'select', options: ['featured', 'all', 'photography', 'individuals', 'business'] } },
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'The CC Pro plans page, built so far: the Pricing filter bar and the merch cards, both on Spectrum 2, in the collection container as on adobe.com. The search is one card wide at every width. Milo still draws the hero, tabs, drawer and footer. The cards are the Photo tab (four cards); the pills don\'t filter here, since filtering is Milo\'s collection, not ours.' } },
  },
};

export const Desktop1440 = { name: 'Desktop, 1440', ...viewport('pp1440', '1440 — Desktop', 1440, 1100, 'desktop') };
export const Desktop1280 = { name: 'Desktop, 1280', ...viewport('pp1280', '1280 — Desktop', 1280, 1100, 'desktop') };
export const Tablet = { name: 'Tablet, 1024', ...viewport('pp1024', '1024 — Tablet', 1024, 1400, 'tablet') };
export const Phone = { name: 'Phone, 375', ...viewport('pp375', '375 — Phone', 375, 900, 'mobile') };

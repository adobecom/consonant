// adobe.com block, built for Milo on Spectrum 2: the Pricing page's filter bar.
// Source: acom/src/blocks/pricing (contract: acom/contracts/acom/pricing). On adobe.com Milo's
// card-collection autoblock calls buildBar() where it used to build its own bar; here the story
// calls it with what the live page hands it (fixtures/live-bar.json, read 2026-12-14 by
// acom/scripts/read-pricing-bar-fixture.mjs): the same groups, labels and translated names.
import '../../../../acom/milo/tokens.css';
import '../../../../acom/milo/styles/acom-shared.css';
import '../../../../acom/generated/blocks/pricing/pricing.tokens.css';
import '../../../../acom/generated/blocks/pricing/pricing.css';
import { buildBar } from '../../../../acom/generated/blocks/pricing/pricing.js';
import LIVE from '../../../../acom/src/blocks/pricing/fixtures/live-bar.json';

const translate = (key) => Promise.resolve(LIVE.translated[key]);

/**
 * The bar inside the collection's container, as the card collection holds it. Its layout follows the
 * window width (media queries), so each story sets the viewport; the container is the page's
 * width less its side margins (1200 at 1440, 1067 at 1280, 853 at 1024, 327 at 375).
 */
export function renderPricingBar({ selected = 'featured' } = {}) {
  // The section (full width) and, inside it, the collection's container: 5/6 of the page, 24px
  // sides on phones. hardcoded: adobe.com's layout around the bar, not the bar's own.
  const section = document.createElement('div');
  section.innerHTML = '<style>.pricing-story{padding:40px max(8.333%, (100% - 1600px) / 2)}@media (max-width:599px){.pricing-story{padding-inline:24px}}</style><div class="pricing-story"></div>';
  const bar = buildBar(LIVE.groups, LIVE.placeholders, translate);
  section.querySelector('.pricing-story').append(bar.root);
  // As the live page after Milo's first render: each group's default checked (a picked pill wins in
  // its own group), and the trigger counts what is applied ("All Filters (2)").
  const pick = LIVE.groups.map((g) => (g.options.some((o) => o.value === selected) ? selected : g.defaultValue));
  LIVE.groups.forEach((g, i) => { const input = bar.root.querySelector(`input[data-deeplink="${g.deeplink}"][value="${pick[i]}"]`); if (input) input.checked = true; });
  bar.triggerLabel.textContent = `${LIVE.placeholders.allFilters} (${pick.filter(Boolean).length})`;
  return section;
}

export default {
  title: 'adobe.com/Blocks/Pricing filter bar',
  render: renderPricingBar,
  excludeStories: ['renderPricingBar'],
  argTypes: {
    selected: { control: { type: 'select' }, options: ['featured', 'all', 'photography', 'individuals', 'business'], description: 'A pill to select, as a link with a filter hash would.' },
  },
  args: { selected: 'featured' },
  parameters: {
    contract: 'acom.pricing', // the contract this story shows (scripts/check-stories.mjs)
    layout: 'fullscreen',
    docs: { description: { component: "Pricing's filter bar: category pills, customer-type pills, the All Filters trigger and search. Its layout is decided by the stylesheet alone (one row from 1280, stacked below), so it never moves after the first paint: Milo's bar shifts the page 0.176 at 1440 (lab, 60 loads; contracts/acom/pricing/WORKLOG.md 6). Built from acom.filter-pill and acom.search-field." } },
  },
};

export const Desktop1440 = { name: 'Desktop, 1440 (one row, 4 columns)', globals: { viewport: { value: 'desktop1440' } }, parameters: { viewport: { options: { desktop1440: { name: '1440 — Desktop', styles: { width: '1440px', height: '900px' }, type: 'desktop' } } } } };
export const Desktop1280 = { name: 'Desktop, 1280 (one row, 3 columns)', globals: { viewport: { value: 'desktop1280' } }, parameters: { viewport: { options: { desktop1280: { name: '1280 — Desktop', styles: { width: '1280px', height: '900px' }, type: 'desktop' } } } } };
export const Tablet = { name: 'Tablet, 1024 (stacked)', globals: { viewport: { value: 'tablet1024' } }, parameters: { viewport: { options: { tablet1024: { name: '1024 — Tablet', styles: { width: '1024px', height: '900px' }, type: 'tablet' } } } } };
export const Phone = { name: 'Phone, 375 (stacked, pills scroll)', globals: { viewport: { value: 'phone375' } }, parameters: { viewport: { options: { phone375: { name: '375 — Phone', styles: { width: '375px', height: '812px' }, type: 'mobile' } } } } };

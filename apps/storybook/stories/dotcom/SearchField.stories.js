// adobe.com atom, built for Milo on Spectrum 2: the search field (contract:
// acom/contracts/acom/search-field). Drawn by the Pricing bar's own builder (buildBar in
// acom/src/blocks/pricing), so this is the bar's real field. Spectrum 2 defines a round search
// field in its design data but ships no web code for it; built to that data with S2 tokens.
// Today it is styled only inside the bar (.acom-pricing-bar), so each stage is one.
import '../../../../acom/milo/tokens.css';
import '../../../../acom/milo/styles/acom-shared.css';
import '../../../../acom/generated/blocks/pricing/pricing.tokens.css';
import '../../../../acom/generated/blocks/pricing/pricing.css';
import { buildBar } from '../../../../acom/generated/blocks/pricing/pricing.js';
import LIVE from '../../../../acom/src/blocks/pricing/fixtures/live-bar.json';

const translate = (key) => Promise.resolve(LIVE.translated[key]);

function render({ value }) {
  const bar = buildBar(LIVE.groups, LIVE.placeholders, translate);
  const search = bar.root.querySelector('.acom-search-field');
  bar.searchInput.value = value;
  const s = document.createElement('div');
  s.className = 'acom-pricing-bar';
  s.style.cssText = 'padding:var(--s2-spacing-500);flex-flow:column nowrap;align-items:stretch;max-inline-size:394px;background:var(--s2-gray-25)'; // hardcoded: 394, one card wide at 1920, as on the page
  s.append(search);
  return s;
}

export default {
  title: 'adobe.com/Atoms/Search field',
  render,
  args: { value: '' },
  argTypes: { value: { control: 'text', description: 'What the visitor typed.' } },
  parameters: {
    contract: 'acom.search-field', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "The plans pages' search: a round field with a search icon. Once something is typed, the icon gives way to a real clear button (the browser's own clear has no name and no keyboard access), and the border darkens. On the page it is one card wide. Tab into it to see the focus state." } },
  },
};

export const Empty = { name: 'Empty' };
export const Typed = { name: 'Typed (clear button shows)', args: { value: 'Photoshop' } };

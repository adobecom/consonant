// adobe.com atom, built for Milo on Spectrum 2: the filter pill (contract:
// acom/contracts/acom/filter-pill). Drawn by the Pricing bar's own builder (buildBar in
// acom/src/blocks/pricing), so these are the bar's real pills, not a copy of their markup.
// Today the pill is styled only inside the bar (.acom-pricing-bar), so each stage is one.
import '../../../../acom/milo/tokens.css';
import '../../../../acom/milo/styles/acom-shared.css';
import '../../../../acom/generated/blocks/pricing/pricing.tokens.css';
import '../../../../acom/generated/blocks/pricing/pricing.css';
import { buildBar } from '../../../../acom/generated/blocks/pricing/pricing.js';
import LIVE from '../../../../acom/src/blocks/pricing/fixtures/live-bar.json';

const translate = (key) => Promise.resolve(LIVE.translated[key]);

/** A bar from the live groups; returns its pieces to place on their own. */
function pieces(selected) {
  const bar = buildBar(LIVE.groups, LIVE.placeholders, translate);
  LIVE.groups.forEach((g) => {
    const value = g.options.some((o) => o.value === selected) ? selected : g.defaultValue;
    const input = bar.root.querySelector(`input[data-deeplink="${g.deeplink}"][value="${value}"]`);
    if (input) input.checked = true;
  });
  return bar;
}

const stage = (...children) => {
  const s = document.createElement('div');
  s.className = 'acom-pricing-bar';
  s.style.cssText = 'padding:var(--s2-spacing-500);flex-flow:column nowrap;align-items:flex-start;background:var(--s2-gray-25)'; // story only: one piece per line, room around it
  s.append(...children);
  return s;
};
const caption = (text) => Object.assign(document.createElement('p'), { textContent: text, style: 'margin:0;font:var(--s2-font-size-75)/1.5 var(--acom-type-body-sm-family, sans-serif);color:var(--s2-gray-700)' });

export default {
  title: 'adobe.com/Atoms/Filter pill',
  parameters: {
    contract: 'acom.filter-pill', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "A filter option on the plans pages: a label around a visually hidden radio, so a group gets arrow keys and a checked state from the browser. Spectrum 2's action button didn't fit (a button loses the group's arrow keys and checked state); its tag and segmented control ship no web code. Two kinds: option (a radio) and trigger (All Filters, opens the drawer). Tab to a pill to see its focus ring." } },
  },
};

export const Options = {
  name: 'Options: selected and not',
  args: { selected: 'featured' },
  argTypes: { selected: { control: 'select', options: LIVE.groups.flatMap((g) => g.options.map((o) => o.value)) } },
  render: ({ selected }) => {
    const bar = pieces(selected);
    const [category, customer] = bar.root.querySelectorAll('.acom-pricing-group');
    return stage(caption('Category group: the bar shows only the selected category; the others are in the All Filters drawer.'), category, caption('Customer type group: every option shows; the selected one is filled.'), customer);
  },
};

export const Trigger = {
  name: 'Trigger: All Filters',
  render: () => {
    const bar = pieces('featured');
    bar.triggerLabel.textContent = `${LIVE.placeholders.allFilters} (2)`;
    return stage(caption('Opens the filter drawer (a dialog). Counts what is applied.'), bar.trigger);
  },
};

export const Disabled = {
  name: 'Selected and disabled',
  render: () => {
    const bar = pieces('featured');
    const group = bar.root.querySelector('.acom-pricing-group');
    group.querySelector('input:checked').disabled = true;
    return stage(caption('While results load, the selected pill can be disabled; it keeps a dark fill.'), group);
  },
};

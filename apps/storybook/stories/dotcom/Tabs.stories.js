// adobe.com block, built for Milo on Spectrum 2: Tabs, as CC Pro plans authors it.
// Source: acom/src/blocks/tabs (contracts: acom/contracts/acom/tabs, and s2/tabs, s2/radio-group,
// s2/picker). The content is the test page's (acom/harness/milo/tabs.html, from the live
// /creativecloud/pro/plans.plain.html, 2026-12-17): the Photo / Design / Video set, each panel
// holding its "Plans for:" set and three panels. The merch cards (fetched live from Merch at Scale)
// are a paragraph naming the panel. The story does what Milo's loader does before our code runs:
// each top-level div becomes a section with its style classes; the metadata stays for tabs to read.
import '../../../../acom/milo/tokens.css';
import '../../../../acom/generated/blocks/tabs/tabs.tokens.css';
import '../../../../acom/generated/blocks/tabs/tabs.css';
import init, { milo } from '../../../../acom/generated/blocks/tabs/tabs.js';
import PAGE from '../../../../acom/harness/milo/tabs.html?raw';
import { miloStyle } from './WhatsNew.stories.js';

// The panels' analytics labels come from Milo's own helpers, which Storybook doesn't serve.
milo.tracking = () => Promise.resolve(null);

const STYLE = `
  .acom-story-milo .section-metadata, .acom-story-milo .hide-block { display: none; }
  .acom-story-milo .acom-test-panel { min-block-size: 120px; padding: 24px; text-align: center; }
  .acom-story-milo .section { padding-block: 16px; }
`;

export const renderTabs = () => {
  const doc = new DOMParser().parseFromString(PAGE, 'text/html');
  // The tabs block reads sections from its fragment (as on a Milo page), so the story is one.
  const main = Object.assign(document.createElement('main'), { className: 'acom-story-milo fragment' });
  main.append(miloStyle(), Object.assign(document.createElement('style'), { textContent: STYLE }));
  for (const div of doc.querySelector('main').children) {
    const section = Object.assign(document.createElement('div'), { className: 'section' });
    section.append(...div.children);
    const style = [...(section.querySelector(':scope > .section-metadata')?.children ?? [])].find((r) => r.firstElementChild?.textContent.trim() === 'style');
    style?.lastElementChild.textContent.split(',').map((x) => x.trim().toLowerCase().replace(/\s+/g, '-')).filter(Boolean).forEach((c) => section.classList.add(c));
    main.append(section);
  }
  // In page order, as Milo's loader: the outer set takes its panels first, then each inner set.
  for (const block of [...main.querySelectorAll('.tabs')]) {
    block.classList.add('acom-tabs');
    init(block);
  }
  return main;
};

export default {
  title: 'adobe.com/Blocks/Tabs',
  parameters: {
    contract: 'acom.tabs', // the contract this story shows (scripts/check-stories.mjs)
    layout: 'fullscreen',
    docs: { description: { component: "adobe.com's tabs, a drop-in for Milo's. A quiet set is Spectrum 2 Tabs (Adobe Clean Display Black, the selected one underlined in blue); a radio set is a Spectrum 2 Radio group in a light pill, and below 768 the same choice as a Spectrum 2 Picker. Each tab's content is a later section of the page, tagged in its metadata. Arrow keys move between tabs and Enter selects; radios move with the arrows. Dark sets (the product pages' pill) are still Milo's tabs." } },
  },
  render: renderTabs,
  excludeStories: ['renderTabs'],
};

export const Default = { name: 'CC Pro plans' };

export const Phone = {
  globals: { viewport: { value: 'phone390' } },
  parameters: { viewport: { options: { phone390: { name: '390 — Phone', styles: { width: '390px', height: '844px' }, type: 'mobile' } } } },
};

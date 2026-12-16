// adobe.com block, built for Milo on Spectrum 2: the plans pages' merch card (the "pro" variant), a
// drop-in for M@S's <merch-card>. Source: acom/src/blocks/merch-card (contract:
// acom/contracts/acom/merch-card). Content is the live CC Pro plans page's Photo tab, saved
// 2026-12-10 (fixtures/plans-collection.fragment.json); prices are what that page showed
// (acom/harness/merch-card/prices.json). On adobe.com M@S's commerce.js writes the prices.
import '../../../../acom/milo/tokens.css';
import '../../../../acom/milo/styles/acom-shared.css';
import '../../../../acom/milo/blocks/acom-merch-card/acom-merch-card.css';
import { cardsOf, readCard, buildCard, rowToggle } from '../../../../acom/generated/blocks/merch-card/merch-card.js';
import FRAGMENT from '../../../../acom/contracts/acom/merch-card/fixtures/plans-collection.fragment.json';
import PRICES from '../../../../acom/harness/merch-card/prices.json';

// Local copies of the live icons where they exist (acom/test-assets/merch-card/icons, gitignored;
// urls.txt there says where each came from); the live URL otherwise, as the other stories do.
const ICONS = import.meta.glob('../../../../acom/test-assets/merch-card/icons/*.svg', { eager: true, query: '?url', import: 'default' });
const LOCAL = Object.fromEntries(Object.entries(ICONS).map(([path, url]) => [path.split('/').pop(), url]));
const localIcons = (block) => block.querySelectorAll('img[src]').forEach((img) => { const file = img.getAttribute('src').split('/').pop(); if (LOCAL[file]) img.src = LOCAL[file]; });

/** What commerce.js does on adobe.com, as the test page does it (acom/harness/merch-card/fill-commerce.js). */
function fillPrices(block) {
  for (const card of block.querySelectorAll('.acom-merch-card-item')) {
    const price = PRICES.prices[card.querySelector('.acom-merch-card-name')?.textContent.trim()];
    const span = card.querySelector('.acom-price-group [is="inline-price"]');
    if (price && span) span.innerHTML = `${price[2] ? `<span class="price-strikethrough"><s>${price[2]}</s></span> ` : ''}<span class="price">${price[0]}</span><span class="price-plan-type">${price[1]}</span>`;
    card.querySelectorAll('.acom-merch-card-ctas a:not([href])').forEach((a) => a.setAttribute('href', '#'));
  }
}

/** The card block, drawn from the collection as init() does after its fetch. */
export function renderMerchCards({ count = 4, open = false } = {}) {
  const block = document.createElement('div');
  block.className = 'merch-card acom-merch-card';
  const cards = cardsOf(FRAGMENT).map(readCard).filter((c) => c.variant === 'pro').slice(0, count);
  block.append(...cards.map(buildCard));
  rowToggle(block);
  fillPrices(block);
  localIcons(block);
  if (open) block.querySelectorAll('details').forEach((d) => { d.open = true; });
  return block;
}

/** The page around the cards: 5/6 of the window, 24px sides on phones, as the plans page. */
const stage = (block) => {
  const section = document.createElement('div');
  section.innerHTML = '<style>.merch-card-story{padding:40px max(8.333%, (100% - 1600px) / 2);background:var(--s2-gray-25)}@media (max-width:599px){.merch-card-story{padding-inline:24px}}</style><div class="merch-card-story"></div>'; // hardcoded: adobe.com's layout around the cards, not the card's own
  section.querySelector('.merch-card-story').append(block);
  return section;
};

const viewport = (value, name, width, height, type) => ({ globals: { viewport: { value } }, parameters: { viewport: { options: { [value]: { name, styles: { width: `${width}px`, height: `${height}px` }, type } } } } });

export default {
  title: 'adobe.com/Blocks/Merch card',
  render: (args) => stage(renderMerchCards(args)),
  excludeStories: ['renderMerchCards'],
  args: { count: 4, open: false },
  argTypes: {
    count: { control: { type: 'range', min: 1, max: 4 }, description: 'How many cards the collection holds.' },
    open: { control: 'boolean', description: "Open every \"See what's included\"." },
  },
  parameters: {
    contract: 'acom.merch-card', // the contract this story shows (scripts/check-stories.mjs)
    layout: 'fullscreen',
    docs: { description: { component: "The plans pages' merch card on Spectrum 2: product lockup, name, description, price group, add-on checkbox, buttons, secure label and \"See what's included\". No Lit and no shadow DOM; M@S's slot names are kept as data-slot. Live on the CC Pro plans page in the lab, cards were ready sooner than M@S's (phone 2,597 vs 2,847 ms, 60 loads) with no layout shift (contracts/acom/merch-card/WORKLOG.md 11). Prices are a saved copy here; on adobe.com M@S's commerce.js writes them." } },
  },
};

export const Desktop1440 = { name: 'Desktop, 1440 (four across)', ...viewport('mc1440', '1440 — Desktop', 1440, 900, 'desktop') };
export const Tablet = { name: 'Tablet, 1024 (two across)', ...viewport('mc1024', '1024 — Tablet', 1024, 1200, 'tablet') };
export const Phone = { name: 'Phone, 375 (one column)', ...viewport('mc375', '375 — Phone', 375, 812, 'mobile') };
export const WhatsIncluded = {
  name: "What's included, open",
  args: { count: 1, open: true },
  ...viewport('mc1440b', '1440 — Desktop', 1440, 1200, 'desktop'),
  parameters: { ...viewport('mc1440b', '1440 — Desktop', 1440, 1200, 'desktop').parameters, docs: { description: { story: "Closed at every width, as designed (d-mc-features). A native details/summary, so the keyboard and the expanded state come from the browser." } } },
};

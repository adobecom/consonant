// adobe.com block, built for Milo on Spectrum 2: Products, the last block on the homepage. A dark
// hero ("Tools that work for you.") over a picture, then nine product cards.
// Source: acom/src/blocks/products and rich-content's dark hero (contracts: acom/contracts/acom/
// products, product-card, rich-content). The content is the live page's own: the hero is authored in
// the page (fixtures/live-hero.plain.html), the cards are the all-products-card fragment
// (fixtures/live-fragment.plain.html), both fetched 2026-12-08, as Milo's tables (drop-in). The story
// does what Milo's loader does before our code runs: section metadata becomes classes and a
// background, and each icon link becomes a picture.
import '../../../../acom/milo/tokens.css';
import '../../../../acom/generated/atoms/button/button.tokens.css';
import '../../../../acom/generated/atoms/button/button.css';
import '../../../../acom/generated/atoms/button/button.overrides.css';
import '../../../../acom/generated/blocks/rich-content/rich-content.tokens.css';
import '../../../../acom/generated/blocks/rich-content/rich-content.css';
import '../../../../acom/generated/blocks/products/products.tokens.css';
import '../../../../acom/generated/blocks/products/products.css';
import initHero from '../../../../acom/generated/blocks/rich-content/rich-content.js';
import initCard from '../../../../acom/generated/blocks/products/products.js';
import HERO from '../../../../acom/src/blocks/products/fixtures/live-hero.plain.html?raw';
import FRAGMENT from '../../../../acom/src/blocks/products/fixtures/live-fragment.plain.html?raw';
import SECTION_CSS from '../../../../context/milo/libs/c2/blocks/section-metadata/section-metadata.css?raw';
import { miloStyle } from './WhatsNew.stories.js';

// Milo's section-metadata styles place a section's background picture behind its blocks; scoped to
// the story, as the page styles are. Joined, not a template: the token audit reads a CSS-looking
// template as CSS.
const SECTION_STYLE = () => Object.assign(document.createElement('style'), { textContent: ['@scope (.acom-story-milo) ', '{', SECTION_CSS, '}'].join('\n') });
// Milo's loader fills {{placeholders}} from the site's dictionary; without it, it shows the key, as
// the test page does (the dictionary isn't fetched here).
const unplaceholder = (html) => html.replace(/\{\{([a-z-]+)\}\}/g, '$1');

// The product icons: the committed copies (Adobe's files, so the story runs offline).
const ICONS = import.meta.glob('../../../../acom/src/blocks/router-marquee/fixtures/icons/*.svg', { eager: true, query: '?url&no-inline', import: 'default' });
const icon = (href) => Object.entries(ICONS).find(([path]) => path.endsWith(`/${href.split('/').pop()}`))?.[1] ?? href;
// A local copy of the pictures (gitignored) is used when present; otherwise each loads from adobe.com.
const MEDIA = import.meta.glob(['../../../../acom/src/blocks/products/fixtures/media/*.png', '../../../../acom/src/blocks/products/fixtures/media/*.jpg'], { eager: true, query: '?url&no-inline', import: 'default' });
const local = (src) => Object.entries(MEDIA).find(([path]) => path.endsWith(`/${src.split('?')[0].split('/').pop()}`))?.[1];
const CARDS_BASE = 'https://www.adobe.com/homepage/fragments/loggedout/redesign/default/all-products-card/';
const HERO_BASE = 'https://www.adobe.com/upp-shared/';
const FLAT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='3'%3E%3Crect width='4' height='3' fill='%23333'/%3E%3C/svg%3E";

function picture(pic, media, base) {
  const img = pic.querySelector('img');
  pic.querySelectorAll('source').forEach((s) => s.remove());
  const src = img.getAttribute('src');
  img.src = media === 'live' ? local(src) ?? new URL(src.split('?')[0], base).href : FLAT;
}

/** One authored section (its blocks, then its metadata) as Milo leaves it: classes and background. */
function section(html, media, base) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const el = Object.assign(document.createElement('div'), { className: 'section' });
  el.append(...doc.body.firstElementChild.children);
  const meta = el.querySelector('.section-metadata');
  const rows = Object.fromEntries([...meta.querySelectorAll(':scope > div')].map((r) => [r.firstElementChild.textContent.trim(), r.lastElementChild]));
  rows.style?.textContent.split(',').map((x) => x.trim().replaceAll(' ', '-')).filter(Boolean).forEach((c) => el.classList.add(c));
  const bg = rows.background?.querySelector('picture');
  if (bg) {
    picture(bg, media, base);
    el.classList.add('has-background');
    el.prepend(Object.assign(document.createElement('div'), { className: 'section-background' }));
    el.firstElementChild.append(bg);
  } else if (rows.background) {
    // The fragment's #000, as a Spectrum token.
    el.style.background = 'var(--s2-transparent-static-black-1000)';
  }
  meta.remove();
  return el;
}

export const renderProducts = ({ media = 'live', tag = 'main' } = {}) => {
  const main = document.createElement(tag);
  main.className = tag === 'main' ? 'acom-story-milo' : 'acom-story-milo fragment';
  main.append(miloStyle(), SECTION_STYLE());
  const hero = section(HERO, media, HERO_BASE);
  initHero(hero.querySelector('.rich-content'));
  const grid = section(unplaceholder(FRAGMENT), media, CARDS_BASE);
  grid.classList.add('dark');
  for (const a of grid.querySelectorAll('a[href$=".svg"]')) {
    a.replaceWith(Object.assign(document.createElement('picture'), { innerHTML: `<img loading="lazy" src="${icon(a.getAttribute('href'))}" alt="">` }));
  }
  for (const card of grid.querySelectorAll('.explore-card')) {
    card.querySelectorAll('picture').forEach((p) => { if (!p.closest('p')) picture(p, media, CARDS_BASE); });
    card.classList.add('acom-products');
    initCard(card);
  }
  main.append(hero, grid);
  return main;
};

export default {
  title: 'adobe.com/Blocks/Products',
  parameters: {
    contract: 'acom.products', // the contract this story shows (scripts/check-stories.mjs)
    layout: 'fullscreen',
    docs: { description: { component: "The homepage's last block. A dark hero over a picture: a heading (heading-2), a line (body-lg) and an outline white button, our rich-content's dark hero shape; it rises with Milo's garage-door reveal. Then nine product cards, three across from 768 and one below: each card is one link (an app icon, a title in heading-5 and a line in body-md), frosted glass (surface-glass, surface-glass-blur), with its picture fading in on hover or keyboard focus. Nothing moves under reduced motion." } },
  },
  args: { media: 'live' },
  argTypes: { media: { control: 'inline-radio', options: ['live', 'none'] } },
  render: renderProducts,
  excludeStories: ['renderProducts'],
};

export const Default = { name: 'Live adobe.com' };

export const Phone = {
  globals: { viewport: { value: 'phone390' } },
  parameters: { viewport: { options: { phone390: { name: '390 — Phone', styles: { width: '390px', height: '844px' }, type: 'mobile' } } } },
};

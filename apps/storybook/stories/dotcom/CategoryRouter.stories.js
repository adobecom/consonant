// adobe.com block, built for Milo on Spectrum 2: the category router.
// Source: acom/src/blocks/category-router (contract: acom/contracts/acom/category-router).
// The content is the live page's own, as authored (fixtures/live-fragment.plain.html, fetched
// 2026-12-03); the block upgrades it in place, as it does on a Milo page.
import '../../../../acom/generated/atoms/product-lockup/product-lockup.css';
import '../../../../acom/milo/tokens.css';
import '../../../../acom/generated/blocks/category-router/category-router.tokens.css';
import '../../../../acom/generated/blocks/category-router/category-router.css';
// The page panel (ours, shared by every section below the hero): its rounded top opens here.
import '../../../../acom/src/page/panel.css';
import init from '../../../../acom/generated/blocks/category-router/category-router.js';
// The heading above the cards is our rich-content, authored as its own block (C2-6), as on the page.
import '../../../../acom/generated/blocks/rich-content/rich-content.tokens.css';
import '../../../../acom/generated/blocks/rich-content/rich-content.css';
import initHeading from '../../../../acom/generated/blocks/rich-content/rich-content.js';
import { miloStyle } from './WhatsNew.stories.js';
import FRAGMENT from '../../../../acom/src/blocks/category-router/fixtures/live-fragment.plain.html?raw';
// The product icons are the fixture's own copies, so the story does not depend on adobe.com.
import iconCreativeCloud from '../../../../acom/src/blocks/router-marquee/fixtures/icons/creative-cloud.svg?url&no-inline';
import iconFirefly from '../../../../acom/src/blocks/router-marquee/fixtures/icons/firefly-appicon-256.svg?url&no-inline';
import iconAcrobat from '../../../../acom/src/blocks/router-marquee/fixtures/icons/acrobat-pro.svg?url&no-inline';
import iconExperienceCloud from '../../../../acom/src/blocks/router-marquee/fixtures/icons/experience-cloud-logo.svg?url&no-inline';

const ICONS = { 'creative-cloud.svg': iconCreativeCloud, 'firefly-appicon-256.svg': iconFirefly, 'acrobat-pro.svg': iconAcrobat, 'experience-cloud-logo.svg': iconExperienceCloud };
// Where the fragment lives on adobe.com: its pictures and videos are addressed from here.
const BASE = 'https://www.adobe.com/homepage/fragments/loggedout/redesign/default/everything-you-need/';
// A local copy of the pictures and videos (node scripts/fetch-category-router-posters.mjs in acom,
// gitignored) is used when present; otherwise each loads from adobe.com, which is how the hosted
// Storybook and the PR preview show it. check:storybook needs the copy: adobe.com refuses headless.
const MEDIA = import.meta.glob(['../../../../acom/src/blocks/category-router/fixtures/media/*.mp4', '../../../../acom/src/blocks/category-router/fixtures/media/*.png'], { eager: true, query: '?url&no-inline', import: 'default' });
const liveUrl = (rel) => {
  const name = rel.split('?')[0].split('/').pop();
  return Object.entries(MEDIA).find(([path]) => path.endsWith(`/${name}`))?.[1] ?? new URL(rel.split('?')[0], BASE).href;
};
const FLAT ="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='992' height='788'%3E%3Crect width='992' height='788' fill='%23d5d5d5'/%3E%3C/svg%3E";

/**
 * The carousel's rows as an author writes them, with one change for Storybook: the picture and the
 * video link are written the way Milo hands them to the block (a video link carrying its poster),
 * because Storybook has no Milo to do that step.
 *   media 'none': flat posters, no video. media 'live': adobe.com's pictures and videos.
 */
function authored(media) {
  const doc = new DOMParser().parseFromString(FRAGMENT, 'text/html');
  const carousel = doc.querySelector('.elastic-carousel');
  for (const a of carousel.querySelectorAll('a[href*="/svgs/"]')) {
    const img = doc.createElement('img');
    img.src = ICONS[a.getAttribute('href').split('/').pop()] ?? '';
    img.alt = '';
    a.replaceWith(img);
  }
  for (const row of carousel.children) {
    const cell = row.children[1];
    const poster = cell?.querySelector('img');
    const video = cell?.querySelector('a[href$=".mp4"]');
    if (!cell || !poster) continue;
    const src = media === 'live' ? liveUrl(poster.getAttribute('src')) : FLAT;
    if (media === 'live' && video) {
      const link = doc.createElement('a');
      link.href = liveUrl(video.getAttribute('href'));
      link.dataset.videoPoster = `<picture><img src="${src}" alt=""></picture>`;
      cell.replaceChildren(link);
    } else {
      cell.innerHTML = `<picture><img src="${src}" alt=""></picture>`;
    }
  }
  carousel.className = 'category-router';
  return { heading: doc.querySelector('.rich-content'), carousel };
}

/**
 * Two sections, as the live page authors them and Milo lays them out: the heading (our rich-content)
 * opens the page panel, then the carousel. Milo's page styles (scoped, as in What's New's story) give
 * the sections their spacing and the heading its container, as on the test page.
 */
export const renderCategoryRouter = ({ media = 'none', tag = 'div' } = {}) => {
  const { heading, carousel } = authored(media);
  const wrap = document.createElement(tag);
  wrap.className = 'acom-story-milo';
  wrap.append(miloStyle());
  const top = document.createElement('div');
  // The live section metadata: style "rounded-corners-top, spacing-xl-top, spacing-xs-bottom", white.
  top.className = 'section rounded-corners-top spacing-xl-top spacing-xs-bottom';
  top.style.background = 'var(--s2-gray-25)';
  const cards = document.createElement('div');
  cards.className = 'section';
  cards.style.background = 'var(--s2-gray-25)';
  if (heading) { heading.classList.add('acom-rich-content'); top.append(heading); }
  cards.append(carousel);
  wrap.append(top, cards);
  if (heading) initHeading(heading);
  init(carousel);
  return wrap;
};

/** Alone in a story: a dark stand-in for the hero above, so the panel's rounded top shows. */
const withHeroAbove = (args) => {
  const page = document.createElement('main');
  const hero = document.createElement('div');
  // Milo's parallax-move-up-fast, as the live hero's section: the panel draws only under that hero (C2-40).
  hero.className = 'section parallax-move-up-fast';
  hero.style.cssText = 'block-size: 240px; background: #000';
  page.append(hero, renderCategoryRouter(args));
  return page;
};

export default {
  title: 'adobe.com/Blocks/Category router',
  parameters: {
    contract: 'acom.category-router', // the contract this story shows (scripts/check-stories.mjs)
    layout: 'fullscreen',
    docs: { description: { component: "The homepage's category router: the section heading (our heading-2 and body-lg type roles) and five cards, each one link. It opens the page panel: the white panel, rounded at the top, that every section below the hero sits in (ours, in the shared sheet; 32px corners, 16px on phones). The icon and category are the shared product-lockup atom; type is the --acom-type-* roles. Hover or keyboard focus widens a card and plays its video (never under reduced motion). The scroll motion uses only transform and opacity; scroll the canvas to see it." } },
  },
  args: { media: 'none' },
  argTypes: { media: { control: 'inline-radio', options: ['none', 'live'], description: "none: today's content over flat posters. live: the real pictures and videos from adobe.com." } },
  render: withHeroAbove,
  excludeStories: ['renderCategoryRouter'],
};

export const Default = { name: 'Content only' };

export const LiveAdobeCom = {
  name: 'Live adobe.com',
  args: { media: 'live' },
  parameters: { docs: { description: { story: 'The cards as adobe.com shows them, from the fragment fetched 2026-12-03. Pictures and videos load from adobe.com itself.' } } },
};

export const Phone = {
  globals: { viewport: { value: 'phone390' } },
  parameters: { viewport: { options: { phone390: { name: '390 — Phone', styles: { width: '390px', height: '844px' }, type: 'mobile' } } } },
};

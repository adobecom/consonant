// adobe.com block, built for Milo on Spectrum 2: What's New.
// Source: acom/src/blocks/whats-new (contract: acom/contracts/acom/whats-new).
// The content is the live page's own (fixtures/live-fragment.plain.html, fetched 2026-12-06),
// authored as one block: the heading, then each card, as the test page and the live swap do.
import '../../../../acom/generated/atoms/action-button/action-button.tokens.css';
import '../../../../acom/generated/atoms/action-button/action-button.css';
import '../../../../acom/generated/atoms/action-button/action-button.overrides.css';
import '../../../../acom/milo/tokens.css';
import '../../../../acom/generated/blocks/whats-new/whats-new.tokens.css';
import '../../../../acom/generated/blocks/whats-new/whats-new.css';
import init from '../../../../acom/generated/blocks/whats-new/whats-new.js';
import FRAGMENT from '../../../../acom/src/blocks/whats-new/fixtures/live-fragment.plain.html?raw';
// The product icons are the hero fixture's copies, so the story does not depend on adobe.com.
// Premiere's has no local copy: Creative Cloud's stands in.
import iconCreativeCloud from '../../../../acom/src/blocks/router-marquee/fixtures/icons/creative-cloud.svg?url&no-inline';
import iconFirefly from '../../../../acom/src/blocks/router-marquee/fixtures/icons/firefly-appicon-256.svg?url&no-inline';

const ICONS = { 'firefly-appicon-256.svg': iconFirefly };
// Where the fragment lives on adobe.com: its pictures are addressed from here, its videos from the site root.
const BASE = 'https://www.adobe.com/homepage/fragments/loggedout/redesign/default/explore-whats-new/';
// A local copy (node scripts/fetch-block-fragment.mjs --slug=whats-new in acom, gitignored) is used
// when present; otherwise each file loads from adobe.com, as on the hosted Storybook.
const MEDIA = import.meta.glob('../../../../acom/src/blocks/whats-new/fixtures/media/*.{mp4,png,jpg}', { eager: true, query: '?url&no-inline', import: 'default' });
const local = (url) => Object.entries(MEDIA).find(([path]) => path.endsWith(`/${url.split(/[?#]/)[0].split('/').pop()}`))?.[1];
const FLAT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='3'%3E%3Crect width='4' height='3' fill='%23d5d5d5'/%3E%3C/svg%3E";

/**
 * The block's rows as an author writes them. media 'none': flat pictures, no video. media 'live':
 * adobe.com's pictures and videos (the video's authoring host swapped for adobe.com, as the block does).
 */
function authored(media) {
  const doc = new DOMParser().parseFromString(FRAGMENT, 'text/html');
  for (const a of doc.querySelectorAll('a[href*="/svgs/"]')) {
    const name = a.getAttribute('href').split('/').pop();
    a.setAttribute('href', ICONS[name] ?? iconCreativeCloud);
  }
  for (const img of doc.querySelectorAll('picture img')) {
    img.closest('picture').querySelectorAll('source').forEach((s) => s.remove());
    if (media !== 'live') { img.src = FLAT; img.alt = ''; continue; }
    const src = img.getAttribute('src');
    img.src = local(src) ?? new URL(src.split('?')[0], BASE).href;
    const video = /^(\S+\.mp4)/.exec(img.alt)?.[1];
    if (video) img.alt = `${local(video) ?? `https://www.adobe.com${new URL(video).pathname}`}#_autoplay |`;
  }
  const heading = doc.querySelector('.rich-content > div > div');
  const rows = [...doc.querySelectorAll('.base-card > div')];
  const block = doc.createElement('div');
  block.className = 'whats-new';
  if (heading) { const row = doc.createElement('div'); row.append(heading); block.append(row); }
  block.append(...rows);
  return block.outerHTML;
}

export const renderWhatsNew = ({ media = 'none' } = {}) => {
  const section = document.createElement('div');
  section.className = 'section';
  section.style.cssText = 'padding-block: 80px; background: #fff';
  section.innerHTML = authored(media);
  init(section.firstElementChild);
  return section;
};

export default {
  title: "adobe.com/Blocks/What's New",
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: "The homepage's What's New: an eyebrow, the section heading and paragraph (our eyebrow, heading-2 and body-lg type roles), a featured card with an autoplaying video and its pause control (the shared action button), and three cards. Each card is one link, named by its text. The scroll motion (the featured card settling from the window's width, pictures scaling down, the three cards rising left first) uses only transform; scroll the canvas to see it. Nothing moves, and the video waits, under reduced motion." } },
  },
  args: { media: 'none' },
  argTypes: { media: { control: 'inline-radio', options: ['none', 'live'], description: "none: today's content over flat pictures. live: the real pictures and videos from adobe.com." } },
  render: renderWhatsNew,
  excludeStories: ['renderWhatsNew'],
};

export const Default = { name: 'Content only' };

export const LiveAdobeCom = {
  name: 'Live adobe.com',
  args: { media: 'live' },
  parameters: { docs: { description: { story: "What's New as adobe.com shows it, from the fragment fetched 2026-12-06." } } },
};

export const Phone = {
  args: { media: 'live' },
  globals: { viewport: { value: 'phone390' } },
  parameters: { viewport: { options: { phone390: { name: '390 — Phone', styles: { width: '390px', height: '844px' }, type: 'mobile' } } } },
};

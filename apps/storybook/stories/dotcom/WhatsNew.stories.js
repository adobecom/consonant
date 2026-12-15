// adobe.com block, built for Milo on Spectrum 2: What's New.
// Source: acom/src/blocks/whats-new (contract: acom/contracts/acom/whats-new).
// The content is the live page's own (fixtures/live-fragment.plain.html, fetched 2026-12-06),
// authored as Milo's tables (C2-6, drop-in): a rich-content heading section, a featured base-card
// section and a three-up section of base-cards. Our rich-content builds the heading, our What's
// New code each card. Milo's section styles (container, three-up, spacing, the parallax) come from
// Milo's own c2 stylesheet, scoped to the story's <main> so other stories are untouched.
import '../../../../acom/generated/atoms/action-button/action-button.tokens.css';
import '../../../../acom/generated/atoms/action-button/action-button.css';
import '../../../../acom/generated/atoms/action-button/action-button.overrides.css';
import '../../../../acom/milo/tokens.css';
import '../../../../acom/generated/blocks/whats-new/whats-new.tokens.css';
import '../../../../acom/generated/blocks/whats-new/whats-new.css';
import '../../../../acom/generated/blocks/rich-content/rich-content.tokens.css';
import '../../../../acom/generated/blocks/rich-content/rich-content.css';
import init from '../../../../acom/generated/blocks/whats-new/whats-new.js';
import initHeading from '../../../../acom/generated/blocks/rich-content/rich-content.js';
import MILO_CSS from '../../../../context/milo/libs/c2/styles/styles.css?raw';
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
const MEDIA = import.meta.glob(['../../../../acom/src/blocks/whats-new/fixtures/media/*.mp4', '../../../../acom/src/blocks/whats-new/fixtures/media/*.png', '../../../../acom/src/blocks/whats-new/fixtures/media/*.jpg'], { eager: true, query: '?url&no-inline', import: 'default' });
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
  return doc;
}

/** Milo's page stylesheet, scoped to the element holding the sections (.acom-story-milo): at-rules
 * that can't sit in @scope (@font-face, @property, @keyframes) are lifted out; :root and main
 * become the scope's root, so it works inside the homepage story's <main> too. */
function scoped(css) {
  const lifted = [];
  let out = '';
  for (let i = 0; i < css.length;) {
    const m = /@(font-face|property|keyframes)\b/y; m.lastIndex = i;
    if (m.test(css)) {
      let depth = 0, j = css.indexOf('{', i);
      for (; j < css.length; j++) { if (css[j] === '{') depth++; else if (css[j] === '}' && --depth === 0) break; }
      lifted.push(css.slice(i, j + 1)); i = j + 1; continue;
    }
    out += css[i++];
  }
  const body = out.replaceAll(':root', ':scope').replace(/(^|[\s,{}(])main(?=[\s>.:#[,{])/g, '$1:scope');
  // Joined, not a template: the token audit reads a CSS-looking template as CSS.
  return [...lifted, '@scope (.acom-story-milo) ', '{', body, '}'].join('\n');
}
const MILO_STYLE = Object.assign(document.createElement('style'), { textContent: scoped(MILO_CSS) });
/** A copy of that stylesheet, for the other homepage stories that sit in Milo's sections. */
export const miloStyle = () => MILO_STYLE.cloneNode(true);

// The section classes Milo gives the live fragment (read from the test page, 2026-12-07).
const SECTIONS = {
  heading: 'section spacing-xs-bottom spacing-3xl-top',
  featured: 'section container parallax-scale-down-grid',
  cards: 'section three-up container wide parallax-stagger-ltr spacing-3xl-bottom',
};

export const renderWhatsNew = ({ media = 'none', tag = 'main' } = {}) => {
  const doc = authored(media);
  const main = document.createElement(tag);
  main.className = 'acom-story-milo';
  main.append(MILO_STYLE.cloneNode(true));
  const section = (cls, ...blocks) => {
    const el = Object.assign(document.createElement('div'), { className: cls });
    // The live sections' authored white (#fff), as a Spectrum token.
    el.style.background = 'var(--s2-gray-25)';
    el.append(...blocks);
    main.append(el);
    return el;
  };
  const heading = doc.querySelector('.rich-content');
  const [featured, ...cards] = doc.querySelectorAll('.base-card');
  section(SECTIONS.heading, heading);
  section(SECTIONS.featured, featured);
  section(SECTIONS.cards, ...cards);
  initHeading(heading);
  [featured, ...cards].forEach((b) => { b.classList.add('acom-whats-new'); init(b); });
  return main;
};

export default {
  title: "adobe.com/Blocks/What's New",
  parameters: {
    contract: 'acom.whats-new', // the contract this story shows (scripts/check-stories.mjs)
    layout: 'fullscreen',
    docs: { description: { component: "The homepage's What's New: an eyebrow, the section heading and paragraph (our eyebrow, heading-2 and body-lg type roles), a featured card with an autoplaying video and its pause control (the shared action button), and three cards. Each card is one link, named by its text. The scroll motion (the featured card settling from the window's width, pictures scaling down, the three cards rising left first) uses only transform; scroll the canvas to see it. Nothing moves, and the video waits, under reduced motion." } },
  },
  args: { media: 'none' },
  argTypes: { media: { control: 'inline-radio', options: ['none', 'live'], description: "none: today's content over flat pictures. live: the real pictures and videos from adobe.com." } },
  render: renderWhatsNew,
  excludeStories: ['renderWhatsNew', 'miloStyle'],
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

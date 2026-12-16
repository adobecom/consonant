// adobe.com block, built for Milo on Spectrum 2: Social Proof, the customer testimonials carousel.
// Source: acom/src/blocks/social-proof (contracts: acom/contracts/acom/social-proof, carousel,
// testimonial-slide, dot-pagination). The content is the live page's own
// (fixtures/live-fragment.plain.html, fetched 2026-12-08), authored as Milo's tables (drop-in for
// carousel-c2): the carousel table, then one section per slide, each a rich-content table with a
// two-picture background in its section metadata. The story does what Milo's loader does before
// our code runs: one .section per slide, its background pictures in a .section-background.
import '../../../../acom/generated/atoms/button/button.tokens.css';
import '../../../../acom/generated/atoms/button/button.css';
import '../../../../acom/generated/atoms/button/button.overrides.css';
import '../../../../acom/generated/atoms/action-button/action-button.tokens.css';
import '../../../../acom/generated/atoms/action-button/action-button.css';
import '../../../../acom/generated/atoms/action-button/action-button.overrides.css';
import '../../../../acom/generated/atoms/dot-pagination/dot-pagination.css';
import '../../../../acom/milo/tokens.css';
import '../../../../acom/generated/blocks/social-proof/social-proof.tokens.css';
import '../../../../acom/generated/blocks/social-proof/social-proof.css';
import init from '../../../../acom/generated/blocks/social-proof/social-proof.js';
import FRAGMENT from '../../../../acom/src/blocks/social-proof/fixtures/live-fragment.plain.html?raw';
import { miloStyle } from './WhatsNew.stories.js';

// Where the fragment lives on adobe.com: its pictures are addressed from here.
const BASE = 'https://www.adobe.com/homepage/fragments/loggedout/redesign/default/customer-testimonials/';
// A local copy (node scripts/fetch-block-fragment.mjs --slug=social-proof in acom, gitignored) is
// used when present; otherwise each picture loads from adobe.com, as on the hosted Storybook.
const MEDIA = import.meta.glob(['../../../../acom/src/blocks/social-proof/fixtures/media/*.png', '../../../../acom/src/blocks/social-proof/fixtures/media/*.jpg'], { eager: true, query: '?url&no-inline', import: 'default' });
const local = (url) => Object.entries(MEDIA).find(([path]) => path.endsWith(`/${url.split(/[?#]/)[0].split('/').pop()}`))?.[1];
const FLAT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='3'%3E%3Crect width='4' height='3' fill='%23505050'/%3E%3C/svg%3E";

export const renderSocialProof = ({ media = 'none', tag = 'main' } = {}) => {
  const doc = new DOMParser().parseFromString(FRAGMENT, 'text/html');
  const main = document.createElement(tag);
  // On a page the testimonials arrive as a fragment; the block finds its slides inside it.
  main.className = tag === 'main' ? 'acom-story-milo' : 'acom-story-milo fragment';
  main.append(miloStyle());
  for (const authored of [...doc.body.children]) {
    const section = Object.assign(document.createElement('div'), { className: 'section' });
    section.append(...authored.children);
    // The section metadata's background: the phone picture, then the tablet-and-desktop one.
    // Each picture has its own cell after the key.
    const keys = [...section.querySelectorAll('.section-metadata > div > div:first-child')];
    const value = (name) => keys.find((k) => k.textContent.trim() === name)?.nextElementSibling;
    // What Milo's loader does with the rest of the metadata: style names become classes
    // (spacing-3xl-bottom), and a plain color background paints the section. The carousel's own
    // section says white; as a Spectrum token, as the What's New story does.
    value('style')?.textContent.split(',').map((x) => x.trim()).filter(Boolean).forEach((c) => section.classList.add(c));
    if (value('background') && !value('background').querySelector('picture') && value('background').textContent.trim() === 'white') section.style.background = 'var(--s2-gray-25)';
    const bgRow = value('background')?.parentElement;
    const pictures = bgRow ? [...bgRow.querySelectorAll('picture')] : [];
    if (pictures.length) {
      pictures.forEach((pic, i) => {
        pic.className = i === 0 && pictures.length > 1 ? 'mobile-only' : 'tablet-only desktop-only';
        pic.querySelectorAll('source').forEach((s) => s.remove());
        const img = pic.querySelector('img');
        const src = img.getAttribute('src');
        img.src = media === 'live' ? (local(src) ?? new URL(src.split('?')[0], BASE).href) : FLAT;
      });
      const bg = Object.assign(document.createElement('div'), { className: 'section-background' });
      bg.append(...pictures);
      section.prepend(bg);
      section.classList.add('has-background');
    }
    main.append(section);
  }
  const block = main.querySelector('.carousel-c2');
  block.classList.add('acom-social-proof');
  init(block);
  // Milo's base styles hide the metadata tables; the story drops them once read.
  main.querySelectorAll('.section-metadata').forEach((m) => m.remove());
  return main;
};

export default {
  title: 'adobe.com/Blocks/Social Proof',
  parameters: {
    contract: 'acom.social-proof', // the contract this story shows (scripts/check-stories.mjs)
    layout: 'fullscreen',
    docs: { description: { component: "The homepage's customer testimonials: a looping carousel of photo slides, each with a quote (title-2), the person's name and title, and a white button. Previous and next (the shared action button, carousel-arrow treatment) and the dots show from 768 up; phones swipe. The left and right arrow keys move it, a polite live region says which slide shows, and slides that aren't showing are out of the tab order. A move is one 500ms glide on translate; nothing glides under reduced motion." } },
  },
  args: { media: 'none' },
  argTypes: { media: { control: 'inline-radio', options: ['none', 'live'], description: "none: today's content over flat pictures. live: the real pictures from adobe.com." } },
  render: renderSocialProof,
  excludeStories: ['renderSocialProof'],
};

export const Default = { name: 'Content only' };

export const LiveAdobeCom = {
  name: 'Live adobe.com',
  args: { media: 'live' },
  parameters: { docs: { description: { story: 'Social Proof as adobe.com shows it, from the fragment fetched 2026-12-08.' } } },
};

export const Phone = {
  args: { media: 'live' },
  globals: { viewport: { value: 'phone390' } },
  parameters: { viewport: { options: { phone390: { name: '390 — Phone', styles: { width: '390px', height: '844px' }, type: 'mobile' } } } },
};

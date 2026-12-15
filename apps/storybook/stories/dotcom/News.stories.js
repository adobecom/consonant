// adobe.com block, built for Milo on Spectrum 2: News, the last section of the homepage panel.
// Source: acom/src/blocks/news (contracts: acom/contracts/acom/news, news-item). The content is the
// live page's own (fixtures/live-fragment.plain.html, fetched 2026-12-08), authored as Milo's news
// table (drop-in). The story does what Milo's loader does before our code runs: the section's
// metadata becomes classes, the icon link becomes a picture, and each link's "text | name" becomes
// its text and aria-label.
import '../../../../acom/milo/tokens.css';
import '../../../../acom/generated/blocks/news/news.tokens.css';
import '../../../../acom/generated/blocks/news/news.css';
import init from '../../../../acom/generated/blocks/news/news.js';
import FRAGMENT from '../../../../acom/src/blocks/news/fixtures/live-fragment.plain.html?raw';
// The live icon (b-app-experiencecloud.svg) is refused outside adobe.com: the hero's local copy.
import ICON from '../../../../acom/src/blocks/router-marquee/fixtures/icons/experience-cloud-logo.svg?url';
import { miloStyle } from './WhatsNew.stories.js';

export const renderNews = ({ tag = 'main' } = {}) => {
  const doc = new DOMParser().parseFromString(FRAGMENT, 'text/html');
  const main = document.createElement(tag);
  main.className = tag === 'main' ? 'acom-story-milo' : 'acom-story-milo fragment';
  main.append(miloStyle());
  const section = Object.assign(document.createElement('div'), { className: 'section' });
  section.append(...doc.body.firstElementChild.children);
  const meta = section.querySelector('.section-metadata');
  const style = [...meta.querySelectorAll(':scope > div')].find((r) => r.firstElementChild.textContent.trim() === 'style');
  style?.lastElementChild.textContent.split(',').map((x) => x.trim()).filter(Boolean).forEach((c) => section.classList.add(c));
  // The section metadata says #ffffff: as a Spectrum token, as the other stories do.
  section.style.background = 'var(--s2-gray-25)';
  meta.remove();
  const block = section.querySelector('.news');
  const svg = block.querySelector('a[href$=".svg"]');
  svg.replaceWith(Object.assign(document.createElement('picture'), { innerHTML: `<img loading="lazy" src="${ICON}" alt="">` }));
  for (const a of block.querySelectorAll('a')) {
    const [text, name] = a.textContent.split(' | ');
    a.textContent = text;
    if (name) a.setAttribute('aria-label', name);
  }
  block.classList.add('acom-news');
  init(block);
  main.append(section);
  return main;
};

export default {
  title: 'adobe.com/Blocks/News',
  parameters: {
    contract: 'acom.news', // the contract this story shows (scripts/check-stories.mjs)
    layout: 'fullscreen',
    docs: { description: { component: "The homepage's Adobe News: an icon and an eyebrow, then two to six stories in a row (one column on phones), each a title (heading-5), up to three lines of body (body-md) and a quiet 'Read story' link with a chevron. Each link's name is the author's text after the bar. From 768 up the stories rise in a stagger as the row scrolls in (Milo's page styles); nothing moves under reduced motion." } },
  },
  render: renderNews,
  excludeStories: ['renderNews'],
};

export const Default = { name: 'Live adobe.com' };

export const Phone = {
  globals: { viewport: { value: 'phone390' } },
  parameters: { viewport: { options: { phone390: { name: '390 — Phone', styles: { width: '390px', height: '844px' }, type: 'mobile' } } } },
};

/*
 * News: adobe.com on Spectrum 2, a drop-in for Milo's news block (libs/c2/blocks/news).
 * Contract: contracts/acom/news/news.defs.json. Built by scripts/build-blocks.mjs.
 *
 * Authors write Milo's table, unchanged:
 *   row 1: the headline: an icon (Milo's page has turned the authored .svg link into a picture by
 *          the time a block runs) and the eyebrow (h1-h6 or p)
 *   each other row: one item: a title (h1-h6), a body (p), a link (p with one a)
 * The items sit in a row of two, three, four or six (one column on phones) and rise in a stagger
 * on scroll: Milo's page styles (parallax-stagger-ltr with the count class), as on the live page.
 * The link's name: Milo's page turns 'Read story | Read story about …' into the text and its
 * aria-label before any block runs (utils.js decorateLinks), so ours reads the link as it finds it.
 * Nothing loads but the icon. No timers.
 */

// The design's chevron, as What's New's link: a 3x6 stroke of 1.5 (sized in the CSS).
const CHEVRON = '<svg aria-hidden="true" viewBox="0 0 3 6" overflow="visible"><path d="m0 0 3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TEXT = 'h1,h2,h3,h4,h5,h6,p';
const div = (className) => Object.assign(document.createElement('div'), { className });

export default function init(block) {
  const [head, ...rows] = block.querySelectorAll(':scope > div');
  if (!rows.length) return block;
  const headline = div('acom-news-headline');
  const src = head.querySelector('img')?.getAttribute('src');
  if (src) headline.innerHTML = `<img class="acom-news-icon" src="${src}" alt="" width="24" height="24" loading="lazy">`;
  const eyebrow = [...head.querySelectorAll(TEXT)].find((e) => !e.querySelector('img') && e.textContent.trim());
  if (eyebrow) headline.append(Object.assign(eyebrow, { className: 'acom-news-eyebrow' }));
  // Milo's class names on the row keep its page styles' stagger (index by column, 48 px each).
  const row = div(`acom-news-items parallax-stagger-ltr ${['two', 'three', 'four', , 'six'][rows.length - 2] ?? 'three'}-up`);
  row.style.setProperty('--acom-news-count', rows.length);
  for (const r of rows) {
    const item = div('acom-news-item');
    const parts = [...r.querySelectorAll(TEXT)];
    const link = r.querySelector('a');
    const title = parts.find((p) => p.tagName[0] === 'H') ?? parts[0];
    const body = parts.find((p) => p !== title && !p.contains(link));
    if (title) item.append(Object.assign(title, { className: 'acom-news-title' }));
    if (body) item.append(Object.assign(body, { className: 'acom-news-body' }));
    if (link) {
      // The text in its own box, trimmed to its capitals as the design draws it.
      link.className = 'acom-news-link';
      link.innerHTML = `<span class="acom-news-link-text">${link.innerHTML}</span>${CHEVRON}`;
      item.append(link);
    }
    row.append(item);
  }
  block.replaceChildren(headline, row);
  return block;
}

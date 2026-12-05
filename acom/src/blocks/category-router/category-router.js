/*
 * Category router: adobe.com block on Spectrum 2.
 * Contract: contracts/acom/category-router/category-router.defs.json. Built by
 * scripts/build-blocks.mjs, which checks this file against the contract.
 *
 * Authoring is Milo's elastic-carousel: one row per card, two cells. Optionally a first row with
 * one cell, the section's heading and its paragraph (on Milo today a separate rich-content block).
 *   cell 1: [icon] | category | h3 title | description | link to the destination
 *   cell 2: poster picture (its alt is "<video URL> | <description>") and a link to the video
 * Milo may already have turned cell 2 into a video link (data-video-poster) or a <video>; all three
 * shapes are read.
 *
 * What differs from Milo, on purpose:
 *   - The icon and category are the shared product-lockup atom.
 *   - Each card is one link, named by its own text; icon, arrow and video are hidden from it.
 *   - The video's URL in the alt text is never put on the page.
 *   - Video plays on hover or focus (phones: in view), never under reduced motion, and rewinds
 *     when left. No timer: Milo's rewind runs on setInterval.
 */
import decorateProductLockup from '../../../generated/atoms/product-lockup/product-lockup.js';

const ARROW = '<svg aria-hidden="true" width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1 4h6M4.5 1.5 7 4 4.5 6.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(tag, attrs = {}, html = '') {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, v);
  if (html) node.innerHTML = html;
  return node;
}

/** "https://…/x.mp4 | A woman runner…" -> { video: 'https://…/x.mp4', text: 'A woman runner…' } */
export function splitAlt(alt = '') {
  const [first, ...rest] = alt.split(' | ');
  return /\.mp4(\?|$)/.test(first.trim()) ? { video: first.trim(), text: rest.join(' | ').trim() } : { video: null, text: alt.trim() };
}

/** One authored row -> the parts of a card. Pure: reads, never changes the row. */
export function readRow(row) {
  const [left, right] = row.children;
  const parts = [...(left?.children ?? [])];
  const iconP = parts.find((p) => p.querySelector('img, a[href$=".svg"]'));
  const title = left?.querySelector('h1, h2, h3, h4, h5, h6');
  const before = parts.slice(0, parts.indexOf(title)).filter((p) => p !== iconP);
  const after = parts.slice(parts.indexOf(title) + 1);
  const linkP = after.findLast((p) => p.querySelector('a'));
  const iconImg = iconP?.querySelector('img');
  const iconLink = iconP?.querySelector('a[href$=".svg"]');
  const video = right?.querySelector('video');
  // Milo turns a picture whose alt starts with a video URL into <a href="….mp4" data-video-poster="<picture>…">.
  const posterLink = right?.querySelector('a[data-video-poster]');
  const posterHtml = posterLink ? Object.assign(document.createElement('template'), { innerHTML: posterLink.dataset.videoPoster }).content : null;
  const img = right?.querySelector('img') ?? posterHtml?.querySelector('img');
  const alt = splitAlt(img?.getAttribute('alt') ?? '');
  return {
    icon: iconImg?.getAttribute('src') ?? iconLink?.getAttribute('href') ?? null,
    category: before.map((p) => p.textContent.trim()).join(' ').trim(),
    title: title?.textContent.trim() ?? '',
    description: after.filter((p) => p !== linkP).map((p) => p.textContent.trim()).join(' ').trim(),
    href: linkP?.querySelector('a')?.getAttribute('href') ?? null,
    poster: video?.getAttribute('poster') ?? img?.getAttribute('src') ?? null,
    video: video?.dataset.videoSource ?? video?.querySelector('source')?.getAttribute('src')
      ?? right?.querySelector('a[href$=".mp4"]')?.getAttribute('href') ?? alt.video,
  };
}

function buildCard(card, index) {
  const link = el('a', {
    class: 'acom-cr-card',
    href: card.href,
    // Named by its own text, in reading order: category, title, description (as Milo's is). A
    // shorter name fails WCAG 2.5.3 Label in Name: someone using speech says the words they see.
    'daa-ll': `${card.category.slice(0, 20)}-${index + 1}--${card.title.slice(0, 20)}`,
  });

  // The shared product lockup atom: icon and category. The icon repeats nothing the card says
  // aloud (its name is the title), so the atom makes it decoration.
  const lockup = el('span', { class: 'acom-cr-lockup' });
  if (card.icon) lockup.append(el('img', { src: card.icon, alt: '', loading: 'lazy', width: '24', height: '24' }));
  lockup.append(card.category);
  decorateProductLockup(lockup);
  lockup.querySelector('.acom-product-lockup-icon')?.classList.add('acom-cr-icon');
  lockup.querySelector('.acom-product-lockup-label').classList.add('acom-cr-label');

  // Poster now; the video file only when the card is first hovered or focused.
  const media = el('span', { class: 'acom-cr-media' });
  if (card.video) {
    // No poster yet: a video's poster loads at once wherever it is, so it waits until the card is
    // near the screen (init), as Milo's lazy picture does.
    const video = el('video', { class: 'acom-cr-video', muted: '', playsinline: '', loop: '', preload: 'none', 'aria-hidden': 'true', tabindex: '-1' });
    video.muted = true;
    video.dataset.src = card.video;
    video.dataset.poster = card.poster ?? '';
    media.append(video);
  } else if (card.poster) {
    media.append(el('img', { class: 'acom-cr-poster', src: card.poster, alt: '', loading: 'lazy' }));
  }

  const copy = el('span', { class: 'acom-cr-copy' });
  const title = el('h3', { class: 'acom-cr-title' });
  title.textContent = card.title;
  copy.append(title);
  if (card.description) {
    const desc = el('span', { class: 'acom-cr-description' });
    desc.textContent = card.description;
    copy.append(desc);
  }
  copy.append(el('span', { class: 'acom-cr-arrow', 'aria-hidden': 'true' }, ARROW));

  link.append(lockup, media, copy);
  return link;
}

function play(card) {
  const video = card.querySelector('video');
  if (!video || reduced()) return;
  if (!video.querySelector('source')) video.append(el('source', { src: video.dataset.src, type: 'video/mp4' }));
  video.play().catch(() => {});
}

function stop(card) {
  const video = card.querySelector('video');
  if (!video || video.paused) return;
  video.pause();
  video.currentTime = 0;
}

/** The section heading: a row with one cell holding a heading (no card title). Our type roles. */
export const isIntroRow = (row) => row.children.length === 1 && !!row.querySelector('h1, h2') && !row.querySelector('h3');

export default function init(block) {
  const rows = [...block.children];
  const introRow = rows.find(isIntroRow);
  const cards = rows.filter((r) => r !== introRow).map(readRow).filter((c) => c.title);
  const list = el('ul', { class: 'acom-cr-list' });
  // Card heights, for the phone stack's sticky top.
  const sized = new ResizeObserver((es) => es.forEach((e) => e.target.style.setProperty('--cr-h', `${e.contentRect.height}px`)));
  cards.forEach((card, i) => {
    const item = el('li', { class: 'acom-cr-item' });
    const link = buildCard(card, i);
    link.addEventListener('pointerenter', () => play(link));
    link.addEventListener('pointerleave', () => stop(link));
    link.addEventListener('focus', () => play(link));
    link.addEventListener('blur', () => stop(link));
    item.append(link);
    sized.observe(item);
    list.append(item);
  });
  block.replaceChildren(list);
  // Phones have no hover: the frontmost card at least 60% on screen plays, as Milo's; a card the
  // next one covers stops and rewinds.
  const phone = matchMedia('(width < 768px)');
  const shown = new Set();
  const seen = new IntersectionObserver((es) => {
    if (!phone.matches) return;
    es.forEach((e) => shown[e.isIntersecting ? 'add' : 'delete'](e.target));
    const front = [...list.children].findLast((li) => shown.has(li));
    for (const li of list.children) (li === front ? play : stop)(li.firstChild);
  }, { threshold: 0.6 });
  for (const li of list.children) seen.observe(li);
  // Posters within a screen of the viewport, once.
  const near = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const v = e.target.querySelector('video');
    if (v && !v.poster) v.poster = v.dataset.poster;
    near.unobserve(e.target);
  }), { rootMargin: '100%' });
  for (const li of list.children) near.observe(li);
  // Above the block, not in it (as Milo's rich-content), so scroll classes lift only the cards.
  const intro = introRow?.firstElementChild;
  if (intro) {
    intro.className = 'acom-cr-intro';
    intro.querySelector('h1, h2').classList.add('acom-cr-heading');
    intro.querySelectorAll('p').forEach((p) => p.classList.add('acom-cr-intro-body'));
    block.before(intro);
  }
  block.classList.add('acom-cr');
  return block;
}

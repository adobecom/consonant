/*
 * What's New card: adobe.com on Spectrum 2, a drop-in for Milo's base-card.
 * Contract: contracts/acom/whats-new-card/whats-new-card.defs.json (the section:
 * contracts/acom/whats-new). Built by scripts/build-blocks.mjs.
 *
 * Authors write Milo's tables, unchanged: the section keeps Milo's rich-content heading, a
 * base-card (full-width featured) section and a three-up section of base-cards. Milo loads this
 * code in place of base-card's; the section styles (container, three-up, parallax) stay Milo's.
 * One block is one card. Rows:
 *   card (two cells): p > a to an .svg ("<url> | <product>") | h3 | p description | p > a link
 *                     and a picture whose alt may carry a video ("<mp4 url>#_autoplay |")
 *   viewport (one cell: Mobile, Tablet or Desktop): the next row's media is for that screen;
 *   a card row with an empty first cell adds media to the card before it (Milo's shape).
 * The block's featured class makes the featured layout. Shapes Milo's loader may already have
 * made (a <video>, a link to an .mp4, a picture for the icon) are read too.
 *
 * What differs from Milo, on purpose:
 *   - One link per card, named by its text; its ::before makes the card its target (as Milo's).
 *   - The video waits until the card is near the screen, never autoplays under reduced motion,
 *     and its pause control is the shared action button. No timers.
 *   - Media for the other screen size is never fetched.
 */
import decorateActionButton from '../../../generated/atoms/action-button/action-button.js';

// The design's chevron: a 3x6 stroke of 1.5, its box the path's (the stroke draws past it).
const CHEVRON = '<svg aria-hidden="true" width="3" height="6" viewBox="0 0 3 6" fill="none" overflow="visible"><path d="m0 0 3 3-3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PAUSE = '<svg class="icon" aria-hidden="true" viewBox="0 0 20 20" width="20" height="20"><path fill="currentColor" d="M6.5 6h2v8h-2zM11.5 6h2v8h-2z"/></svg>';
const PLAY = '<svg class="icon" aria-hidden="true" viewBox="0 0 20 20" width="20" height="20"><path fill="currentColor" d="M7 5.5v9l7.5-4.5z"/></svg>';
const SCREENS = { mobile: 'phone', tablet: 'wide', desktop: 'wide' };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, html = '') => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });

/** "https://…/x.mp4#_autoplay | text" -> the mp4's URL; no video URL -> null. */
export const altVideo = (alt = '') => /^\s*(\S+?\.mp4)(?:[?#]\S*)?\s*(\||$)/.exec(alt)?.[1] ?? null;

/** An authoring host (*.aem.page, *.aem.live) needs a sign-in; the site serves the same path. */
export const siteUrl = (url) => {
  const u = new URL(url, location.href);
  return /\.aem\.(page|live)$/.test(u.host) ? u.pathname : url;
};

/** A media cell -> { picture, video }. Pure: reads, never changes the cell. */
export function readMedia(cell) {
  const picture = cell?.querySelector('picture');
  const img = picture?.querySelector('img');
  const video = cell?.querySelector('video');
  const link = cell?.querySelector('a[href*=".mp4"]');
  const file = video?.dataset.videoSource ?? video?.querySelector('source')?.getAttribute('src')
    ?? link?.getAttribute('href') ?? altVideo(img?.getAttribute('alt'));
  // Milo's loader swaps a picture whose alt is a video for a link, keeping the picture as markup
  // in data-video-poster.
  const kept = link?.dataset.videoPoster && /src="([^"]+)"/.exec(link.dataset.videoPoster)?.[1].replaceAll('&amp;', '&');
  return { picture, video: file ? siteUrl(file) : null, poster: video?.getAttribute('poster') || img?.getAttribute('src') || kept || null };
}

/** A card's copy cell -> its parts. Pure. */
export function readCopy(cell) {
  const ps = [...(cell?.children ?? [])];
  const title = cell?.querySelector('h1, h2, h3, h4, h5, h6');
  const iconP = ps.find((p) => p.querySelector('a[href*=".svg"], picture'));
  const linkP = ps.findLast((p) => p !== iconP && p.querySelector('a'));
  const iconA = iconP?.querySelector('a');
  return {
    icon: iconA?.getAttribute('href') ?? iconP?.querySelector('img')?.getAttribute('src') ?? null,
    product: (iconA?.textContent.split('|')[1] ?? iconP?.querySelector('img')?.alt ?? '').trim(),
    title,
    description: ps.filter((p) => p !== iconP && p !== linkP && p !== title).map((p) => p.textContent.trim()).join(' '),
    link: linkP?.querySelector('a'),
  };
}

/** The block's rows -> { intro, cards: [{ copy, media: { all|phone|wide } }] }. */
export function readRows(rows) {
  let intro = null, screen = 'all', more = false;
  const cards = [];
  for (const row of rows) {
    const cells = [...row.children];
    const word = cells.length === 1 ? row.textContent.trim().toLowerCase() : '';
    if (SCREENS[word]) { screen = SCREENS[word]; more = word !== 'mobile'; continue; }
    if (cells.length === 1 && row.querySelector('h1, h2')) { intro = cells[0]; continue; }
    const [copyCell, mediaCell] = cells;
    // A Tablet or Desktop row is more media for the card before it. Its copy cell may be empty, or
    // already a copy of the Mobile row's: Milo fills empty cells from the row above
    // (utils.js inheritViewportContent) before any block runs.
    if ((more || !copyCell?.textContent.trim()) && cards.length) cards.at(-1).media[screen] = readMedia(mediaCell);
    else if (copyCell) cards.push({ copy: readCopy(copyCell), media: { [screen]: readMedia(mediaCell) } });
    screen = 'all';
    more = false;
  }
  return { intro, cards };
}

function buildMedia(m, screen) {
  const frame = el('span', `acom-wn-frame${screen === 'all' ? '' : ` acom-wn-${screen}`}`);
  if (m.video) {
    const video = Object.assign(el('video', 'acom-wn-video'), { muted: true, loop: true, playsInline: true, preload: 'none' });
    video.setAttribute('aria-hidden', 'true');
    video.dataset.src = m.video;
    video.dataset.poster = m.poster ?? '';
    frame.append(video);
  } else if (m.picture) {
    // Never read a media URL aloud (WCAG 1.1.1): an alt that carries one goes empty.
    const img = m.picture.querySelector('img');
    if (img && /\.mp4|^https?:/.test(img.alt)) img.alt = '';
    frame.append(m.picture);
  }
  return frame;
}

function buildCard({ copy, media }, featured) {
  const card = el('div', `acom-wn-card${featured ? ' acom-wn-featured' : ''}`);
  const box = el('div', 'acom-wn-media');
  for (const [screen, m] of Object.entries(media)) box.append(buildMedia(m, screen));
  if (copy.icon) box.append(Object.assign(el('img', 'acom-wn-icon'), { src: copy.icon, alt: copy.product, width: 24, height: 24, loading: 'lazy' }));
  if (box.querySelector('video')) {
    const pause = el('button', 'acom-wn-pause', PAUSE);
    pause.type = 'button';
    pause.setAttribute('aria-label', 'Pause');
    decorateActionButton(pause, { size: 'l', staticColor: 'white' });
    pause.dataset.treatment = 'media-control';
    box.append(pause);
  }
  const text = el('div', 'acom-wn-text');
  if (copy.title) { copy.title.className = 'acom-wn-title'; text.append(copy.title); }
  if (copy.description) { const d = el('p', 'acom-wn-description'); d.textContent = copy.description; text.append(d); }
  const body = el('div', 'acom-wn-copy');
  body.append(text);
  if (copy.link) {
    copy.link.className = 'acom-wn-link';
    // The text in its own box, so it can be trimmed to its capitals as the design draws it.
    const label = el('span', 'acom-wn-link-text');
    label.append(...copy.link.childNodes);
    copy.link.append(label);
    copy.link.insertAdjacentHTML('beforeend', CHEVRON);
    body.append(copy.link);
  }
  card.append(box, body);
  return card;
}

/** The visible video in a card (the other screen's stays unloaded). */
const shown = (card) => [...card.querySelectorAll('video')].find((v) => v.checkVisibility());

// The pause control's words: Milo's own placeholders (pause-motion, play-motion), so they are translated
// and analytics reads what Milo's base-card says. English until they arrive, and without Milo.
let words = ['Pause', 'Play'];

function play(card, on) {
  const video = shown(card);
  const btn = card.querySelector('.acom-wn-pause');
  if (!video || !btn) return;
  if (on) {
    if (!video.querySelector('source')) video.append(Object.assign(document.createElement('source'), { src: video.dataset.src, type: 'video/mp4' }));
    video.play().catch(() => {});
  } else video.pause();
  btn.innerHTML = on ? PAUSE : PLAY;
  btn.setAttribute('aria-label', on ? words[0] : words[1]);
  card.dataset.playing = on;
  label(card);
}

// Milo's analytics labels (C2-70), numbered in Milo's order: Milo's base-card has the link first and the
// pause control after it, and labels each with the card's title. Milo's martech cleans and trims them.
function label(card) {
  const title = card.querySelector('.acom-wn-title')?.textContent.trim() ?? '';
  const link = card.querySelector('.acom-wn-link');
  link?.setAttribute('daa-ll', `${link.textContent.trim()}-1--${title}`);
  const btn = card.querySelector('.acom-wn-pause');
  btn?.setAttribute('daa-ll', `${btn.getAttribute('aria-label')}-${link ? 2 : 1}--${title}`);
}

export default function init(block) {
  const [first] = readRows([...block.children]).cards;
  if (!first) return block;
  const featured = block.classList.contains('featured');
  const card = buildCard(first, featured);
  block.replaceChildren(...card.childNodes);
  block.classList.add(...card.classList);
  // Milo's base-card marks its section; Milo's section rules and ours read it.
  block.closest('.section')?.classList.add('base-card-section');

  // Video: poster and file only when the card is near the screen; autoplay unless reduced motion.
  const near = new IntersectionObserver((es) => es.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    near.unobserve(target);
    const v = shown(target);
    if (v) v.poster = v.dataset.poster;
    play(target, !reduced());
  }), { rootMargin: '50%' });
  label(block);
  const btn = block.querySelector('.acom-wn-pause');
  if (btn) {
    // Only on a Milo page (the page loaded Milo's utils.js); elsewhere the English words stay.
    if (performance.getEntriesByType('resource').some((e) => /\/[\w-]*libs\/utils\/utils\.js([?#]|$)/.test(e.name))) import(new URL('../../styles/acom-milo-analytics.js', import.meta.url)).then((m) => m.motionWords()).then((w) => {
      if (!w) return;
      words = w;
      if (block.dataset.playing) play(block, block.dataset.playing === 'true');
    }, () => {});
    btn.addEventListener('click', () => play(block, block.dataset.playing !== 'true'));
    near.observe(block);
  }
  return block;
}

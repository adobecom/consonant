/* Built by acom/scripts/build-blocks.mjs. Do not edit. acom-category-router: category-router on Spectrum 2 atoms, for Milo. */
const decorateProductLockup = (() => {
const CHEVRON = '<svg aria-hidden="true" width="5" height="8" viewBox="0 0 5 8" fill="none"><path d="M.75 6.75l3-3-3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const AUTHORED_PROPS = { vertical: ['orientation', 'vertical'], 'vertical-xl': ['orientationXl', 'vertical'] };

function decorateProductLockup(el, { chevron = CHEVRON, orientation, orientationXl } = {}) {
  if (el.querySelector(':scope > .acom-product-lockup-label-row')) return el;
  for (const cls of [...el.classList]) {
    const hit = AUTHORED_PROPS[cls];
    if (hit) { el.dataset[hit[0]] = hit[1]; el.classList.remove(cls); }
  }
  if (orientation) el.dataset.orientation = orientation;
  if (orientationXl) el.dataset.orientationXl = orientationXl;
  const img = el.querySelector('img');
  const label = el.textContent.trim();
  const span = (cls, html = '') => { const s = document.createElement('span'); s.className = cls; s.innerHTML = html; return s; };
  el.replaceChildren();
  el.classList.add('acom-product-lockup');
  if (img) {
    img.classList.add('acom-product-lockup-icon');
    img.alt = '';
    el.append(img);
  }
  const row = span('acom-product-lockup-label-row');
  const text = span('acom-product-lockup-label');
  text.textContent = label;
  row.append(text, span('acom-product-lockup-chevron', chevron));
  el.append(row);
  return el;
}
return decorateProductLockup;
})();

const ARROW = '<svg aria-hidden="true" width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1 4h6M4.5 1.5 7 4 4.5 6.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(tag, attrs = {}, html = '') {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, v);
  if (html) node.innerHTML = html;
  return node;
}

const altVideo = (alt = '') => /^\s*(\S+\.mp4(\?\S*)?)\s*(\||$)/.exec(alt)?.[1] ?? null;

function readRow(row) {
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
  const posterLink = right?.querySelector('a[data-video-poster]');
  const posterHtml = posterLink ? Object.assign(document.createElement('template'), { innerHTML: posterLink.dataset.videoPoster }).content : null;
  const img = right?.querySelector('img') ?? posterHtml?.querySelector('img');
  return {
    icon: iconImg?.getAttribute('src') ?? iconLink?.getAttribute('href') ?? null,
    category: before.map((p) => p.textContent.trim()).join(' ').trim(),
    title: title?.textContent.trim() ?? '',
    description: after.filter((p) => p !== linkP).map((p) => p.textContent.trim()).join(' ').trim(),
    href: linkP?.querySelector('a')?.getAttribute('href') ?? null,
    poster: video?.getAttribute('poster') ?? img?.getAttribute('src') ?? null,
    video: video?.dataset.videoSource ?? video?.querySelector('source')?.getAttribute('src')
      ?? right?.querySelector('a[href$=".mp4"]')?.getAttribute('href') ?? altVideo(img?.getAttribute('alt')),
  };
}

function buildCard(card, index) {
  const link = el('a', {
    class: 'acom-cr-card',
    href: card.href,
    'daa-ll': `${card.category.slice(0, 20)}-${index + 1}--${card.title.slice(0, 20)}`,
  });

  const lockup = el('span', { class: 'acom-cr-lockup' });
  if (card.icon) lockup.append(el('img', { src: card.icon, alt: '', loading: 'lazy', width: '24', height: '24' }));
  lockup.append(card.category);
  decorateProductLockup(lockup);
  lockup.querySelector('.acom-product-lockup-icon')?.classList.add('acom-cr-icon');
  lockup.querySelector('.acom-product-lockup-label').classList.add('acom-cr-label');

  const media = el('span', { class: 'acom-cr-media' });
  if (card.video) {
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

const isIntroRow = (row) => row.children.length === 1 && !!row.querySelector('h1, h2') && !row.querySelector('h3');

function init(block) {
  const rows = [...block.children];
  const introRow = rows.find(isIntroRow);
  const cards = rows.filter((r) => r !== introRow).map(readRow).filter((c) => c.title);
  const list = el('ul', { class: 'acom-cr-list' });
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
  const phone = matchMedia('(width < 768px)');
  const shown = new Set();
  const seen = new IntersectionObserver((es) => {
    if (!phone.matches) return;
    es.forEach((e) => shown[e.isIntersecting ? 'add' : 'delete'](e.target));
    const front = [...list.children].findLast((li) => shown.has(li));
    for (const li of list.children) (li === front ? play : stop)(li.firstChild);
  }, { threshold: 0.6 });
  for (const li of list.children) seen.observe(li);
  const near = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const v = e.target.querySelector('video');
    if (v && !v.poster) v.poster = v.dataset.poster;
    near.unobserve(e.target);
  }), { rootMargin: '100%' });
  for (const li of list.children) near.observe(li);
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

const acomShared=()=>getComputedStyle(document.body).getPropertyValue('--acom-shared')||(window.acomShared??=new Promise(r=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('../../styles/acom-shared.css',import.meta.url),onload:r,onerror:r}))));

export default async function decorate(el) {
  await acomShared();
  el.classList.add('category-router');
  return init(el);
}

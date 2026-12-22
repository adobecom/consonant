/* Built by acom/scripts/build-blocks.mjs. Do not edit. acom-whats-new: whats-new on Spectrum 2 atoms, for Milo. */
const decorateActionButton = (() => {
const AUTHORED = 'strong > a, em > a, a.button, button';

function decorateActionButton(scope, options = {}) {
  const targets = scope.matches?.(AUTHORED) ? [scope] : [...scope.querySelectorAll(AUTHORED)];
  for (const el of targets) {
    const cue = el.parentElement?.nodeName;
    if (cue === 'STRONG' || cue === 'EM') el.parentElement.replaceWith(el);
    const chosen = { ...options, ...options.cues?.[cue] };
    el.classList.add('s2a-action-button');

    if (chosen.size) el.dataset.size = chosen.size;
    if (chosen.staticColor) el.dataset.staticColor = chosen.staticColor;
    if (chosen.quiet) el.dataset.quiet = '';
    if (chosen.pendingActive) el.dataset.pendingActive = '';
    const label = document.createElement('span');
    label.className = 'label';
    const textNodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (textNodes.length) { textNodes[0].before(label); textNodes.forEach((n) => label.append(n)); }
    for (const icon of el.querySelectorAll(':scope > img, :scope > svg, :scope > picture, :scope > span.icon')) {
      const after = label.compareDocumentPosition(icon) & Node.DOCUMENT_POSITION_FOLLOWING;
      icon.classList.add('icon');
    }
    el.classList.add('s2a-action-button--ready');
  }
  return targets;
}
return decorateActionButton;
})();

const CHEVRON = '<svg aria-hidden="true" width="3" height="6" viewBox="0 0 3 6" fill="none" overflow="visible"><path d="m0 0 3 3-3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PAUSE = '<svg class="icon" aria-hidden="true" viewBox="0 0 20 20" width="20" height="20"><path fill="currentColor" d="M6.5 6h2v8h-2zM11.5 6h2v8h-2z"/></svg>';
const PLAY = '<svg class="icon" aria-hidden="true" viewBox="0 0 20 20" width="20" height="20"><path fill="currentColor" d="M7 5.5v9l7.5-4.5z"/></svg>';
const SCREENS = { mobile: 'phone', tablet: 'wide', desktop: 'wide' };
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, html = '') => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });

const altVideo = (alt = '') => /^\s*(\S+?\.mp4)(?:[?#]\S*)?\s*(\||$)/.exec(alt)?.[1] ?? null;

const siteUrl = (url) => {
  const u = new URL(url, location.href);
  return /\.aem\.(page|live)$/.test(u.host) ? u.pathname : url;
};

function readMedia(cell) {
  const picture = cell?.querySelector('picture');
  const img = picture?.querySelector('img');
  const video = cell?.querySelector('video');
  const link = cell?.querySelector('a[href*=".mp4"]');
  const file = video?.dataset.videoSource ?? video?.querySelector('source')?.getAttribute('src')
    ?? link?.getAttribute('href') ?? altVideo(img?.getAttribute('alt'));
  const kept = link?.dataset.videoPoster && /src="([^"]+)"/.exec(link.dataset.videoPoster)?.[1].replaceAll('&amp;', '&');
  return { picture, video: file ? siteUrl(file) : null, poster: video?.getAttribute('poster') || img?.getAttribute('src') || kept || null };
}

function readCopy(cell) {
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

function readRows(rows) {
  let intro = null, screen = 'all', more = false;
  const cards = [];
  for (const row of rows) {
    const cells = [...row.children];
    const word = cells.length === 1 ? row.textContent.trim().toLowerCase() : '';
    if (SCREENS[word]) { screen = SCREENS[word]; more = word !== 'mobile'; continue; }
    if (cells.length === 1 && row.querySelector('h1, h2')) { intro = cells[0]; continue; }
    const [copyCell, mediaCell] = cells;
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
    const label = el('span', 'acom-wn-link-text');
    label.append(...copy.link.childNodes);
    copy.link.append(label);
    copy.link.insertAdjacentHTML('beforeend', CHEVRON);
    body.append(copy.link);
  }
  card.append(box, body);
  return card;
}

const shown = (card) => [...card.querySelectorAll('video')].find((v) => v.checkVisibility());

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

function label(card) {
  const title = card.querySelector('.acom-wn-title')?.textContent.trim() ?? '';
  const link = card.querySelector('.acom-wn-link');
  link?.setAttribute('daa-ll', `${link.textContent.trim()}-1--${title}`);
  const btn = card.querySelector('.acom-wn-pause');
  btn?.setAttribute('daa-ll', `${btn.getAttribute('aria-label')}-${link ? 2 : 1}--${title}`);
}

function init(block) {
  const [first] = readRows([...block.children]).cards;
  if (!first) return block;
  const featured = block.classList.contains('featured');
  const card = buildCard(first, featured);
  block.replaceChildren(...card.childNodes);
  block.classList.add(...card.classList);
  block.closest('.section')?.classList.add('base-card-section');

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

const acomShared=()=>getComputedStyle(document.body).getPropertyValue('--acom-shared')||(window.acomShared??=new Promise(r=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('../../styles/acom-shared.css',import.meta.url),onload:r,onerror:r}))));

export default async function decorate(el) {
  if (location.pathname.startsWith('/kr/')) await import('../../styles/acom-milo-rules.js').then((m) => m.default(el), () => {});
  await acomShared();
  el.classList.add('whats-new');
  return init(el);
}

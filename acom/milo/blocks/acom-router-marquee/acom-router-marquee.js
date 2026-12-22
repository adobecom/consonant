/* Built by acom/scripts/build-blocks.mjs. Do not edit. acom-router-marquee: router-marquee on Spectrum 2 atoms, for Milo. */
const decorateButton = (() => {
const AUTHORED = 'strong > a, em > a, a.button, button';
const CUES = { STRONG: 'primary', EM: 'secondary' };

function decorateButton(scope, options = {}) {
  const targets = scope.matches?.(AUTHORED) ? [scope] : [...scope.querySelectorAll(AUTHORED)];
  for (const el of targets) {
    const cue = el.parentElement?.nodeName;
    if (cue === 'STRONG' || cue === 'EM') el.parentElement.replaceWith(el);
    const chosen = { ...options, ...options.cues?.[cue] };
    el.classList.add('s2a-button');
    el.dataset.variant = chosen.variant ?? CUES[cue] ?? 'primary';
    if (chosen.fillStyle) el.dataset.fillStyle = chosen.fillStyle;
    if (chosen.staticColor) el.dataset.staticColor = chosen.staticColor;
    if (chosen.size) el.dataset.size = chosen.size;
    const label = document.createElement('span');
    label.className = 'label';
    const textNodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (textNodes.length) { textNodes[0].before(label); textNodes.forEach((n) => label.append(n)); }
    for (const icon of el.querySelectorAll(':scope > img, :scope > svg, :scope > picture, :scope > span.icon')) {
      const after = label.compareDocumentPosition(icon) & Node.DOCUMENT_POSITION_FOLLOWING;
      icon.classList.add('icon');
    }
    el.classList.add('s2a-button--ready');
  }
  return targets;
}
return decorateButton;
})();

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

const decorateProgressBar = (() => {
const AUTHORED = 'div[role=progressbar]';
const KIDS = [{"name":"label","match":"span.label"},{"name":"value","match":"span.value"},{"name":"track","match":"div.track"},{"name":"description","match":"span.description"}];

function mark(parent, kids) {
  const children = [...parent.children];
  kids.forEach(({ name, match }, i) => {
    const kid = match ? parent.querySelector(`:scope > ${match}`) : children[i];
    kid?.classList.add(name);
  });
}

function decorateProgressBar(scope, options = {}) {
  const targets = scope.matches?.(AUTHORED) ? [scope] : [...scope.querySelectorAll(AUTHORED)];
  for (const el of targets) {
    el.classList.add('s2a-progress-bar');
    if (options.size) el.dataset.size = options.size;
    if (options.labelPosition) el.dataset.labelPosition = options.labelPosition;
    if (options.staticColor) el.dataset.staticColor = options.staticColor;
    mark(el, KIDS);

    el.classList.add('s2a-progress-bar--ready');
  }
  return targets;
}
return decorateProgressBar;
})();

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

const VIEWPORTS = ['mobile', 'tablet', 'desktop'];
const DESKTOP = '(width >= 1280px)';
const TABLET = '(width > 767px)';
const SWIPE_PX = 100;
const FIRST_FRAME_FALLBACK_MS = 8000;
const FIELD_RETRY_MS = 5000; // Milo's RETRY_DELAY_MS

const PENDING_CTA_FIELDS = 'em mas-field:not([hidden], :has(> aem-fragment.error))';
const isPendingField = (field) => !field.hidden && !field.querySelector(':scope > [data-role="mas-field-content"]')?.hasChildNodes();
const PROMO = 'promo-placeholder';
const PROMO_SLIDE = /^promo-placeholder-slide-(\d+)$/;
const isPromoPending = (node) => !!node?.matches(`.${PROMO}:not(.promo-resolved)`);
const hasResolvedPromo = (node) => !!node?.querySelector('mas-field[data-promotion-project], mas-field [data-promotion-project]');

const plain = { label: (t = '', n) => t.trim().slice(0, n), send: () => {}, martech: '' };
let tracking;
const onMilo = () => globalThis.performance?.getEntriesByType?.('resource').some((e) => /\/[\w-]*libs\/utils\/utils\.js([?#]|$)/.test(e.name));
const milo = () => (tracking ??= !onMilo() ? Promise.resolve(plain) : import(/* @vite-ignore */ new URL('../../styles/acom-milo-analytics.js', import.meta.url).href)
  .then((m) => m.default()).then((a) => a ?? plain, () => plain));
const titleOf = (slide) => slide.querySelector('.acom-rm-title')?.textContent ?? '';
const navLabel = (a, slide, index) => `rm-nav-${index + 1}--${a.label(titleOf(slide), 20)}`;

const STRINGS = {
  pause: 'Pause',
  play: 'Play',
  hint: 'Autoplay is on. Use the Pause button for a better experience with a screen reader.',
  reset: 'Back to first',
  slide: 'slide',
};

const ICONS = {
  pause: '<svg class="icon acom-rm-icon-pause" aria-hidden="true" viewBox="0 0 20 20" width="20" height="20"><path fill="currentColor" d="M6.5 6h2v8h-2zM11.5 6h2v8h-2z"/></svg>',
  play: '<svg class="icon acom-rm-icon-play" aria-hidden="true" viewBox="0 0 20 20" width="20" height="20"><path fill="currentColor" d="M8.25 5.5v9l6-4.5z"/></svg>',
  reset: '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><rect x=".33" y="2" width="1" height="8" rx=".5"/><path d="M7.1 1.29a.67.67 0 0 1 .95.94L4.94 5.33h6.39a.67.67 0 0 1 0 1.34H4.94l3.11 3.1a.67.67 0 0 1-.95.94L2.86 6.47a.67.67 0 0 1 0-.94L7.1 1.29Z"/></svg>',
};

const el = (tag, attrs = {}, html = '') => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (html) node.innerHTML = html;
  return node;
};
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const currentViewport = () => (matchMedia(DESKTOP).matches ? 'desktop' : matchMedia(TABLET).matches ? 'tablet' : 'mobile');

let inert;
function quietCopy(node) {
  inert ??= document.implementation.createHTMLDocument('');
  const copy = inert.importNode(node, true);
  defer(copy);
  return document.adoptNode(copy);
}

function readGroups(block) {
  const groups = {};
  let name = null;
  for (const row of [...block.children]) {
    const cue = row.children.length === 1 ? row.textContent.trim().toLowerCase().replace(/-viewport$/, '') : '';
    if (VIEWPORTS.includes(cue)) { name = cue; groups[name] = []; continue; }
    (groups[name ?? 'mobile'] ??= []).push(row);
  }
  const smallest = VIEWPORTS.find((v) => groups[v]?.length);
  if (!smallest) return null;
  VIEWPORTS.forEach((v, i) => {
    const below = groups[VIEWPORTS[i - 1]] ?? groups[smallest];
    if (!groups[v]?.length) { groups[v] = below.map(quietCopy); return; }
    groups[v].forEach((row, s) => [...row.children].forEach((cell, c) => {
      const donor = below[s]?.children[c];
      if (!cell.childElementCount && !cell.textContent.trim() && donor && cell !== donor) cell.replaceChildren(...quietCopy(donor).childNodes);
    }));
  });
  return groups;
}

function defer(media) {
  for (const node of media.querySelectorAll('img, source')) {
    for (const attr of ['srcset', 'src']) {
      if (node.hasAttribute(attr)) { node.dataset[`lazy${attr}`] = node.getAttribute(attr); node.removeAttribute(attr); }
    }
  }
  const video = media.querySelector('video');
  if (video?.hasAttribute('poster')) { video.dataset.lazyposter = video.getAttribute('poster'); video.removeAttribute('poster'); }
}

function load(slide, { posterOnly = false } = {}) {
  if (!slide || slide.dataset.loaded === 'true') return;
  if (posterOnly && slide.dataset.loaded === 'poster') return;
  slide.dataset.loaded = posterOnly ? 'poster' : 'true';
  for (const node of slide.querySelectorAll('[data-lazysrcset], [data-lazysrc]')) {
    for (const attr of ['srcset', 'src']) {
      const held = node.dataset[`lazy${attr}`];
      if (held) { node.setAttribute(attr, held); delete node.dataset[`lazy${attr}`]; }
    }
  }
  const video = slide.querySelector('video');
  if (!video) return;
  if (video.dataset.lazyposter) { video.poster = video.dataset.lazyposter; delete video.dataset.lazyposter; }
  if (posterOnly && video.poster) return;
  if (video.dataset.lazyvideo && !video.querySelector('source')) {
    video.append(el('source', { src: video.dataset.lazyvideo, type: 'video/mp4' }));
    delete video.dataset.lazyvideo;
  }
  video.preload = 'auto';
  video.load();
}

function buildMedia(cell, slide) {
  if (!cell) return;
  cell.classList.add('acom-rm-background');
  for (const p of cell.querySelectorAll('p')) if (!p.textContent.trim() && p.children.length <= 1) p.replaceWith(...p.childNodes);
  const pictures = cell.querySelectorAll('picture');
  if (pictures.length > 1) slide.foreground = el('div', { class: 'acom-rm-foreground' }), slide.foreground.append(pictures[0]);
  const video = cell.querySelector('video');
  if (video) {
    video.closest('.video-container')?.replaceWith(video);
    video.removeAttribute('autoplay');
    video.muted = true;
    for (const attr of ['muted', 'playsinline', 'loop']) video.setAttribute(attr, '');
    video.setAttribute('aria-hidden', 'true');
    video.tabIndex = -1;
    video.preload = 'none';
    const file = video.dataset.videoSource || video.getAttribute('src') || video.querySelector('source')?.getAttribute('src');
    video.removeAttribute('src');
    video.dataset.hoverplay = ''; // decorate.js's opt-out from its own video handling
    for (const source of video.querySelectorAll('source')) source.remove();
    if (file) video.dataset.lazyvideo = file;
    if (video.dataset.rmPoster && !video.poster) video.setAttribute('poster', video.dataset.rmPoster);
  }
  for (const img of cell.querySelectorAll('img')) img.decoding = 'async';
}

function decorateCtas(ctas, onLate) {
  const pending = ctas.querySelectorAll(PENDING_CTA_FIELDS).length;
  if (pending) {
    const watch = new MutationObserver(() => {
      if (ctas.querySelectorAll(PENDING_CTA_FIELDS).length === pending) return;
      watch.disconnect();
      decorateCtas(ctas, onLate);
      onLate?.();
    });
    watch.observe(ctas, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    return;
  }
  const primary = ctas.querySelector('em > strong a');
  const secondary = ctas.querySelector('em > a');
  const keep = [...new Set([primary, secondary].filter(Boolean).map((a) => a.closest('em')))];
  ctas.replaceChildren(...keep.flatMap((em, i) => (i ? [' ', em] : [em])));
  const buttons = decorateButton(ctas, { size: 'l', staticColor: 'white', variant: 'primary', cues: { EM: { fillStyle: 'outline' } } });
  for (const a of buttons) {
    if (a.parentElement.nodeName === 'EM') a.parentElement.replaceWith(a);
    const outline = a.dataset.fillStyle === 'outline';
    a.classList.add(outline ? 'acom-rm-cta-secondary' : 'acom-rm-cta-primary');
    a.dataset.treatment = outline ? 'cta' : 'cta-solid';
  }
}

function buildSlide(row, index, total, strings, onLate) {
  const [text, media] = row.children;
  const slide = { node: row, foreground: null };
  row.className = 'acom-rm-slide';
  row.id = `acom-rm-panel-${row.dataset.rmUid}-${index}`;
  row.setAttribute('role', 'tabpanel');
  row.setAttribute('aria-roledescription', strings.slide);

  const title = text.querySelector('h1, h2');
  const eyebrow = title?.previousElementSibling;
  title?.classList.add('acom-rm-title');
  eyebrow?.classList.add('acom-rm-eyebrow');

  const iconP = [...text.querySelectorAll(':scope > p')].find((p) => p.querySelector('img[src$=".svg"], img[data-lazysrc$=".svg"], a[href$=".svg"]'));
  const labelP = iconP?.nextElementSibling;
  const link = labelP?.querySelector('a');
  const labelField = labelP?.querySelector('mas-field');
  slide.card = {
    icon: iconP?.querySelector('img')?.getAttribute('src') ?? iconP?.querySelector('img')?.dataset.lazysrc ?? iconP?.querySelector('a')?.getAttribute('href') ?? '',
    label: (labelP ? (link ?? labelP).textContent : title?.textContent ?? '').trim(),
    pendingLabel: labelField && isPendingField(labelField) ? labelField : null,
    fromTitle: !labelP,
    href: link?.getAttribute('href') ?? '',
    eyebrow: eyebrow?.textContent.trim() ?? '',
  };
  iconP?.remove();
  labelP?.remove();

  const ctas = text.querySelector(':scope > p:has(> em)');
  if (ctas) {
    ctas.classList.add('acom-rm-ctas');
    decorateCtas(ctas, onLate);
  }

  const body = el('div', { class: 'acom-rm-body' });
  body.append(...[...text.querySelectorAll(':scope > p')].filter((p) => p !== eyebrow && p !== ctas));
  if (body.childElementCount) (ctas ?? null) ? ctas.before(body) : text.append(body);

  buildMedia(media, slide);
  text.classList.add('acom-rm-content');
  const wrapper = el('div', { class: 'acom-rm-content-wrapper' });
  if (slide.foreground) wrapper.append(slide.foreground);
  wrapper.append(text);
  row.replaceChildren(...(media ? [media] : []), el('div', { class: 'acom-rm-overlay' }), wrapper);
  row.setAttribute('aria-label', `${index + 1} / ${total}`);
  return slide;
}

function buildCard(slide, index, uid) {
  const { icon, label, href, eyebrow } = slide.card;
  const card = el('a', {
    class: 'acom-rm-card',
    role: 'tab',
    id: `acom-rm-tab-${uid}-${index}`,
    'aria-controls': slide.node.id,
    'aria-selected': 'false',
    'aria-label': [eyebrow, label].filter(Boolean).join(', '),
    'daa-ll': navLabel(plain, slide.node, index),
    ...(href ? { href } : { tabindex: '0' }),
  });
  const lockup = el('span', { class: 'acom-rm-card-lockup' });
  if (icon) lockup.append(el('img', { src: icon, alt: '', loading: 'lazy' }));
  lockup.append(label);
  decorateProductLockup(lockup, { orientationXl: 'vertical' });
  lockup.querySelector('.acom-product-lockup-icon')?.classList.add('acom-rm-card-icon');
  lockup.querySelector('.acom-product-lockup-label').classList.add('acom-rm-card-label');
  if (slide.card.pendingLabel) lockup.querySelector('.acom-rm-card-label').replaceChildren(slide.card.pendingLabel);
  lockup.querySelector('.acom-product-lockup-chevron').classList.add('acom-rm-card-chevron');
  const timer = el('div', { role: 'progressbar', 'aria-hidden': 'true', class: 'acom-rm-card-progress' }, '<div class="track"><div class="fill"></div></div>');
  decorateProgressBar(timer, { size: 's' });
  timer.dataset.treatment = 'marquee-timer';
  card.append(lockup, timer);
  slide.node.setAttribute('aria-labelledby', card.id);
  slide.node.removeAttribute('aria-label');
  return card;
}

function syncCard(card, slide, index) {
  const label = card.querySelector('.acom-rm-card-label');
  if (slide.card.fromTitle) label.textContent = slide.node.querySelector('.acom-rm-title')?.textContent.trim() ?? '';
  const link = label.querySelector('a');
  if (link && !card.getAttribute('href')) { card.setAttribute('href', link.getAttribute('href')); card.removeAttribute('tabindex'); }
  for (const a of label.querySelectorAll('a')) a.replaceWith(...a.childNodes);
  const text = label.textContent.trim();
  const eyebrow = slide.node.querySelector('.acom-rm-eyebrow')?.textContent.trim();
  card.setAttribute('aria-label', [eyebrow, text].filter(Boolean).join(', '));
  milo().then((a) => card.setAttribute('daa-ll', navLabel(a, slide.node, index)));
}

function retryFailedFields(block) {
  const waiting = new Map();
  const retries = new Map();
  let timer = null;
  const retry = () => {
    timer = null;
    waiting.forEach((fragments, key) => {
      const [first, ...rest] = [...fragments].filter((f) => f.isConnected);
      if (!first) return;
      const loaded = first.refresh(false).catch(() => false);
      retries.set(key, loaded);
      loaded.then((ok) => ok && rest.forEach((f) => f.refresh(false)));
    });
    waiting.clear();
  };
  block.addEventListener('aem:error', ({ target }) => {
    if (target?.tagName !== 'AEM-FRAGMENT') return;
    const key = ['fragment', 'pzn', 'mask'].map((attr) => target.getAttribute(attr) ?? '').join('|');
    if (retries.has(key)) { retries.get(key).then((ok) => ok && target.refresh(false)); return; }
    if (!waiting.has(key)) waiting.set(key, new Set());
    waiting.get(key).add(target);
    timer ??= setTimeout(retry, FIELD_RETRY_MS);
  });
}

function buildViewport(block, name, rows, state, strings) {
  const uid = state.uid;
  const root = el('div', { class: 'acom-rm-viewport', 'data-viewport': name });
  let late = 0;
  const onLate = () => { late ||= requestAnimationFrame(() => { late = 0; refresh(); }); };
  const slides = rows.map((row, i) => { row.dataset.rmUid = uid; return buildSlide(row, i, rows.length, strings, onLate); });
  slides.forEach((s, i) => { s.node.setAttribute('daa-lh', `b${i + 1}|rm-slide`); if (i) defer(s.node); });
  milo().then((a) => slides.forEach((s, i) => s.node.setAttribute('daa-lh', `b${i + 1}|rm-slide${a.martech}`)));
  const seen = slides.map(() => ({ visible: false, sent: false }));
  let byUser = false;
  const section = block.closest('.section');
  const sendSeen = (i) => {
    if (i !== active || !seen[i].visible || seen[i].sent) return;
    seen[i].sent = true;
    const user = byUser;
    byUser = false;
    const go = () => milo().then((a) => a.send(`${user ? 'user' : 'auto'}-slideseen-${i + 1}--${a.label(titleOf(slides[i].node), 20)}|${section?.getAttribute('daa-lh')}|b${i + 1}`));
    if (!section || section.getAttribute('daa-lh')) { go(); return; }
    const mo = new MutationObserver(() => { if (section.getAttribute('daa-lh')) { mo.disconnect(); go(); } });
    mo.observe(section, { attributes: true, attributeFilter: ['daa-lh'] });
  };
  const seenIo = 'IntersectionObserver' in window && new IntersectionObserver((entries) => entries.forEach((e) => {
    const i = slides.findIndex((s) => s.node.contains(e.target));
    if (i < 0) return;
    seen[i].visible = e.isIntersecting;
    sendSeen(i);
  }), { threshold: 1 });
  slides.forEach((s) => { const t = s.node.querySelector('.acom-rm-title'); if (t && seenIo) seenIo.observe(t); });

  const hint = el('p', { class: 'acom-rm-sr-hint' }, strings.hint);
  const pauseBtn = el('button', { type: 'button', class: 'acom-rm-pause-play', 'aria-label': strings.pause }, ICONS.pause + ICONS.play);
  decorateActionButton(pauseBtn, { size: 'l', staticColor: 'white' });
  pauseBtn.dataset.treatment = 'media-control';

  const cards = el('div', { class: 'acom-rm-cards' });
  const tabs = el('div', { class: 'acom-rm-tabs', role: 'tablist' });
  const cardEls = slides.map((s, i) => buildCard(s, i, uid));
  const reset = el('button', { type: 'button', class: 'acom-rm-card-reset', 'aria-label': strings.reset }, ICONS.reset);
  tabs.append(...cardEls);
  cards.append(tabs, reset);
  for (const i of state.promoSlides) {
    if (!slides[i]) continue;
    const resolved = hasResolvedPromo(slides[i].node);
    for (const node of [slides[i].node, cardEls[i]]) {
      node.classList.add(PROMO);
      node.dataset.promoGroup = `rm-${name}-${i}`;
      if (resolved) node.classList.add('promo-resolved');
    }
  }
  const liveCards = () => cardEls.filter((c) => !isPromoPending(c));
  const tipClipped = () => {
    for (const card of cardEls) {
      const label = card.querySelector('.acom-rm-card-label');
      if (label.scrollWidth > label.clientWidth) card.title = label.textContent; else card.removeAttribute('title');
    }
  };
  new ResizeObserver(tipClipped).observe(cards);

  const controls = el('div', { class: 'acom-rm-controls' });
  controls.append(hint, pauseBtn, cards);
  root.append(...slides.map((s) => s.node), controls);

  let active = -1;

  const px = (node, prop) => parseFloat(getComputedStyle(node)[prop]) || 0;
  const CLEAR = 24; // hardcoded: the least room Milo keeps between the copy and the controls
  const RELAX = 80; // hardcoded: extra room Milo wants before it undoes the tight top, so it cannot flicker
  const stackControls = () => {
    const pause = pauseBtn.offsetWidth || px(pauseBtn, 'width') || px(pauseBtn, 'minWidth');
    const row = (2 * px(controls, 'paddingLeft')) + (liveCards().length * (px(cardEls[0], 'maxWidth') + px(cards, 'columnGap'))) + pause;
    controls.classList.toggle('is-stacked', state.stack && row > window.innerWidth);
  };
  const fit = (again = true) => {
    stackControls();
    const slide = slides[active]?.node;
    if (!slide || !root.getClientRects().length) return;
    controls.classList.add('is-fitted');
    const wrapper = slide.querySelector('.acom-rm-content-wrapper');
    const content = slide.querySelector('.acom-rm-content');
    if (!wrapper || !content) return;
    const foreground = slide.querySelector('.acom-rm-foreground');
    const foregroundH = foreground ? foreground.offsetHeight + px(foreground, 'marginBottom') : 0;
    const need = px(wrapper, 'paddingTop') + foregroundH + content.offsetHeight + CLEAR + controls.offsetHeight;
    const controlsTop = controls.getBoundingClientRect().top - CLEAR;
    const contentBottom = content.getBoundingClientRect().bottom;
    const tight = root.classList.contains('is-compact');
    root.style.minBlockSize = `${Math.ceil(need)}px`;
    if (!tight && contentBottom >= controlsTop) root.classList.add('is-compact');
    else if (tight && contentBottom + RELAX < controlsTop) root.classList.remove('is-compact');
    if (again && tight !== root.classList.contains('is-compact')) fit(false);
  };
  new ResizeObserver(() => fit()).observe(root);
  window.addEventListener('resize', () => fit(), { passive: true });
  const setRunning = () => {
    const on = state.ready && !state.paused && !reducedMotion() && state.inView;
    root.classList.toggle('is-running', on);
  };
  const setPlaying = (playing) => {
    pauseBtn.setAttribute('aria-label', playing ? strings.pause : strings.play);
    pauseBtn.classList.toggle('is-paused', !playing);
    hint.hidden = !playing;
  };

  const settle = (index, seek) => {
    const n = slides.length;
    for (let k = 0; k < n; k++) {
      const j = (((index + (k * seek)) % n) + n) % n;
      if (!isPromoPending(slides[j].node)) return j;
    }
    return ((index % n) + n) % n;
  };

  function show(index, { dir = 1, instant = false, seek = dir < 0 ? -1 : 1, user = false } = {}) {
    const next = settle(index, seek);
    if (next === active) return;
    byUser = user;
    const from = slides[active]?.node;
    const to = slides[next].node;
    load(to, { posterOnly: instant && !state.ready });
    root.dataset.dir = dir < 0 ? 'back' : 'forward';
    for (const s of slides) s.node.classList.remove('is-entering', 'is-leaving');
    if (from && !instant && !reducedMotion()) {
      from.classList.add('is-leaving');
      to.classList.add('is-entering');
    }
    slides.forEach((s, i) => {
      const on = i === next;
      s.node.classList.toggle('is-active', on);
      s.node.toggleAttribute('inert', !on);
      s.node.setAttribute('aria-hidden', String(!on));
      cardEls[i].setAttribute('aria-selected', String(on));
    });
    from?.querySelector('video')?.pause();
    const video = to.querySelector('video');
    if (video && !state.paused && !reducedMotion()) { video.currentTime = 0; video.play().catch(() => {}); }
    active = next;
    state.index = next;
    sendSeen(next);
    fit();
    cards.style.setProperty('--rm-track-x', `${-(cardEls[next].offsetLeft - (liveCards()[0] ?? cardEls[0]).offsetLeft)}px`);
    const warm = () => (window.requestIdleCallback ?? setTimeout)(() => load(slides[settle(next + 1, 1)].node));
    if (!state.paused) { if (state.ready) warm(); else state.afterReady = warm; }
  }

  const pause = () => {
    state.paused = true;
    setPlaying(false);
    setRunning();
    slides[active]?.node.querySelector('video')?.pause();
  };
  const resume = () => {
    state.paused = false;
    setPlaying(true);
    setRunning();
    slides[active]?.node.querySelector('video')?.play().catch(() => {});
  };

  cards.addEventListener('animationend', (e) => {
    if (e.animationName === 'acom-rm-timer' && !state.paused) show(active + 1);
  });
  root.addEventListener('animationend', (e) => {
    if (e.animationName === 'acom-rm-slide-out') e.target.classList.remove('is-leaving');
    if (e.animationName === 'acom-rm-slide-in') e.target.classList.remove('is-entering');
  });

  pauseBtn.addEventListener('click', () => (state.paused ? resume() : pause()));
  root.addEventListener('mouseover', (e) => {
    if (e.target.closest('a, button') && !e.target.closest('.acom-rm-pause-play') && !state.paused) pause();
  });
  root.addEventListener('focusin', (e) => {
    if (e.target.closest('.acom-rm-pause-play')) return;
    if (!state.paused) pause();
    const i = cardEls.indexOf(e.target.closest('.acom-rm-card'));
    if (i > -1) show(i, { dir: i > active ? 1 : -1, user: true });
  });
  cardEls.forEach((card, i) => card.addEventListener('mouseenter', () => {
    if (matchMedia('(hover: none)').matches) return;
    pause();
    show(i, { dir: i > active ? 1 : -1, user: true });
  }));
  cards.addEventListener('keydown', (e) => {
    const live = liveCards();
    const i = live.indexOf(e.target.closest('.acom-rm-card'));
    if (i < 0) return;
    const rtl = getComputedStyle(root).direction === 'rtl';
    const move = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    const to = move ? (i + move + live.length) % live.length : { Home: 0, End: live.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    live[to].focus();
  });
  reset.addEventListener('click', () => { pause(); show(0, { dir: -1, seek: 1, user: true }); });

  function refresh() {
    slides.forEach((s, i) => syncCard(cardEls[i], s, i));
    if (active > 0 && slides[0].node.matches(`.${PROMO}.promo-resolved`)) show(0, { dir: -1, instant: true });
    fit();
    if (active > -1) cards.style.setProperty('--rm-track-x', `${-(cardEls[active].offsetLeft - liveCards()[0].offsetLeft)}px`);
  }

  let startX = 0, startY = 0;
  root.addEventListener('touchstart', (e) => { ({ clientX: startX, clientY: startY } = e.changedTouches[0]); }, { passive: true });
  root.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dy) > Math.abs(dx)) return;
    pause();
    show(active + (dx < 0 ? 1 : -1), { dir: dx < 0 ? 1 : -1, user: true });
  }, { passive: true });

  return {
    root,
    show,
    refresh,
    start() {
      show(Math.min(state.index, slides.length - 1), { instant: true });
      refresh();
      fit();
      setPlaying(!state.paused && !reducedMotion());
      if (reducedMotion()) state.paused = true;
      const kick = () => { if (state.ready) return; state.ready = true; setRunning(); state.afterReady?.(); state.afterReady = null; };
      const heroSlide = slides[active].node;
      const video = heroSlide.querySelector('video');
      if (video?.poster && !state.ready) {
        const link = el('link', { rel: 'preload', as: 'image', href: video.poster, fetchpriority: 'high' });
        document.head.append(link);
        const img = new Image();
        img.fetchPriority = 'high';
        img.src = video.poster;
        img.decode().then(() => requestAnimationFrame(kick), kick);
        setTimeout(kick, FIRST_FRAME_FALLBACK_MS);
        const later = () => (window.requestIdleCallback ?? setTimeout)(() => {
          load(heroSlide);
          if (slides[active].node === heroSlide && !state.paused && !reducedMotion()) video.play().catch(() => {});
        }, { timeout: 2000 });
        if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
      } else if (state.ready || reducedMotion()) requestAnimationFrame(kick);
      else if (!video) {
        const img = heroSlide.querySelector('.acom-rm-background img') ?? heroSlide.querySelector('img');
        if (img) { img.decode().then(() => requestAnimationFrame(kick), kick); setTimeout(kick, FIRST_FRAME_FALLBACK_MS); }
        else requestAnimationFrame(kick);
      }
      else {
        video.play().catch(() => {});
        video.requestVideoFrameCallback?.(kick);
        for (const ev of ['loadeddata', 'error']) video.addEventListener(ev, kick, { once: true, capture: true });
        setTimeout(kick, FIRST_FRAME_FALLBACK_MS);
      }
    },
    setRunning,
  };
}

let count = 0;

function init(block, options = {}) {
  const strings = { ...STRINGS, ...options.strings };
  const groups = readGroups(block);
  if (!groups) return null;
  const promoSlides = [...block.classList].map((c) => c.match(PROMO_SLIDE)?.[1]).filter(Boolean).map((n) => Number(n) - 1);
  const state = { uid: (count += 1), index: 0, paused: false, ready: false, inView: true, stack: options.stack ?? true, promoSlides };
  const built = {};
  for (const rows of Object.values(groups)) rows.forEach(defer);
  block.replaceChildren();
  block.setAttribute('data-block-daa-lh', 'true');

  const first = groups[currentViewport()][0];
  const hero = first?.querySelector('img');
  if (hero) { hero.loading = 'eager'; hero.setAttribute('fetchpriority', 'high'); }

  const use = () => {
    const name = currentViewport();
    if (block.dataset.viewport === name) return;
    block.dataset.viewport = name;
    built[name] ??= buildViewport(block, name, groups[name], state, strings);
    block.replaceChildren(built[name].root);
    built[name].start();
  };
  use();
  for (const q of [DESKTOP, TABLET]) matchMedia(q).addEventListener('change', use);
  let frame = 0;
  block.addEventListener('mas:ready', () => {
    frame ||= requestAnimationFrame(() => { frame = 0; built[block.dataset.viewport]?.refresh(); });
  });
  retryFailedFields(block);

  const after = block.closest('.section')?.nextElementSibling;
  if (after && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      state.inView = !entry.isIntersecting;
      built[block.dataset.viewport]?.setRunning();
    }, { rootMargin: '0px 0px -30% 0px' }).observe(after);
  }
  return { state, show: (i) => built[block.dataset.viewport].show(i) };
}

const acomShared=()=>getComputedStyle(document.body).getPropertyValue('--acom-shared')||(window.acomShared??=new Promise(r=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('../../styles/acom-shared.css',import.meta.url),onload:r,onerror:r}))));

export default async function decorate(el) {
  if (location.pathname.startsWith('/kr/')) await import('../../styles/acom-milo-rules.js').then((m) => m.default(el), () => {});
  await acomShared();
  el.classList.add('router-marquee');
  return init(el);
}

/* Built by acom/scripts/build-blocks.mjs. Do not edit. acom-social-proof: social-proof on Spectrum 2 atoms, for Milo. */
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

const buildDotPagination = (() => {
function buildDotPagination(count, { current = 0 } = {}) {
  const list = document.createElement('ul');
  list.className = 'acom-dot-pagination';
  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement('li');
    dot.className = 'acom-dot-pagination-dot';
    const sr = document.createElement('span');
    sr.className = 'acom-dot-pagination-sr';
    sr.textContent = `Slide ${i + 1} of ${count}`;
    dot.append(sr);
    list.append(dot);
  }
  const setCurrent = (index) => [...list.children].forEach((d, i) => {
    d.dataset.state = i === index ? 'active' : 'inactive';
    d.toggleAttribute('aria-current', i === index);
  });
  setCurrent(current);
  return { list, setCurrent };
}
return buildDotPagination;
})();

const ARROW = '<svg aria-hidden="true" width="11" height="9" viewBox="0 0 11 9"><path fill="currentColor" d="M0 4.44c0-.4.32-.71.71-.71h7.75L5.94 1.21a.71.71 0 0 1 1-1l3.73 3.73c.28.27.28.72 0 1L6.95 8.67a.71.71 0 0 1-1-1l2.51-2.52H.71A.71.71 0 0 1 0 4.44Z"/></svg>';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, html = '') => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });

function readConfig(block) {
  const cells = [...block.querySelectorAll(':scope > div > div')];
  return { name: cells[0]?.textContent.trim() ?? '', label: cells[1]?.textContent.trim() ?? '' };
}

function findSlides(area, name) {
  return [...area.querySelectorAll('.section-metadata > div > div:first-child')]
    .filter((key) => key.textContent.trim() === 'carousel' && key.nextElementSibling?.textContent.trim() === name)
    .map((key) => key.closest('.section'))
    .filter(Boolean);
}

function readSlide(table) {
  const quote = table.querySelector('blockquote :is(h1, h2, h3, h4, h5, h6, p)') ?? table.querySelector('blockquote');
  const ps = [...table.querySelectorAll('p')].filter((p) => !quote?.contains(p));
  const link = table.querySelector('a');
  return {
    quote,
    name: ps.find((p) => p.querySelector('strong') && !p.querySelector('a')) ?? null,
    title: ps.find((p) => !p.querySelector('strong, a') && p.textContent.trim()) ?? null,
    link,
    solid: /#_button-fill\b/.test(link?.getAttribute('href') ?? ''),
  };
}

function hangOpeningQuote(quote) {
  const first = quote?.firstChild;
  const m = first?.nodeType === 3 && /^\s*(\p{Pi}|["„‚「『｢﹁﹃＂⹂])/u.exec(first.textContent);
  if (!m) return;
  first.textContent = first.textContent.slice(m[0].length);
  quote.prepend(el('span', 'acom-sp-open-quote', m[1]));
}

function buildCopy(table) {
  const { quote, name, title, link, solid } = readSlide(table);
  const said = el('div', 'acom-sp-said');
  if (quote) {
    const bq = el('blockquote', 'acom-sp-quote');
    quote.classList.add('acom-sp-quote-text');
    hangOpeningQuote(quote);
    bq.append(quote);
    said.append(bq);
  }
  const who = el('div', 'acom-sp-who');
  if (name) { name.className = 'acom-sp-name'; name.replaceChildren(name.textContent.trim()); who.append(name); }
  if (title) { title.className = 'acom-sp-title'; who.append(title); }
  if (who.childElementCount) said.append(who);
  const copy = el('div', 'acom-sp-copy');
  copy.append(said);
  if (link) {
    link.setAttribute('href', link.getAttribute('href').replace(/#_button-fill\b/, ''));
    const cta = el('p', 'acom-sp-cta');
    cta.append(link.closest('em') ?? link);
    copy.append(cta);
    const [button] = decorateButton(cta, { size: 'l', staticColor: 'white', variant: 'primary', cues: { EM: { fillStyle: solid ? 'fill' : 'outline' } } });
    if (button) {
      if (button.parentElement.nodeName === 'EM') button.parentElement.replaceWith(button);
      button.dataset.treatment = solid ? 'cta-solid' : 'cta';
    }
  }
  table.replaceChildren(copy);
  table.dataset.acomBuilt = 'social-proof';
}

function init(block) {
  const { name, label } = readConfig(block);
  const area = block.closest('.fragment, main') ?? document;
  const slides = findSlides(area, name);
  block.replaceChildren();
  if (slides.length < 2) return block;
  const n = slides.length;
  block.setAttribute('role', 'group');
  block.setAttribute('aria-roledescription', 'carousel');
  if (label) block.setAttribute('aria-label', label);

  slides.forEach((slide, i) => {
    slide.classList.add('acom-sp-slide');
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${i + 1} of ${n}`);
    const table = slide.querySelector(':scope > .rich-content');
    if (table) buildCopy(table);
  });

  const live = el('div', 'acom-sp-sr');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  const track = el('div', 'acom-sp-track');
  track.append(slides[n - 1], ...slides.slice(0, -1));
  const arrows = ['prev', 'next'].map((dir) => {
    const b = el('button', `acom-sp-arrow acom-sp-${dir}`, ARROW);
    b.type = 'button';
    b.setAttribute('aria-label', dir === 'prev' ? 'Previous slide' : 'Next slide');
    decorateActionButton(b, { size: 'l', staticColor: 'white' });
    b.dataset.treatment = 'carousel-arrow';
    return b;
  });
  const { list: dots, setCurrent: setCurrentDot } = buildDotPagination(n);
  block.append(live, arrows[0], track, arrows[1], dots);

  let current = 0;
  let busy = false;
  const rtl = () => getComputedStyle(block).direction === 'rtl';
  const show = () => {
    const sign = rtl() ? -1 : 1;
    [...track.children].forEach((s, i) => { s.inert = i !== 1; s.style.setProperty('--acom-sp-side', (i - 1) * sign); });
    setCurrentDot(current);
  };
  const move = (step) => {
    if (busy) return;
    if (track.childElementCount < 4) {
      track.append(...[...track.children].map((s) => {
        const c = s.cloneNode(true);
        c.removeAttribute('aria-label');
        c.setAttribute('aria-hidden', 'true');
        c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
        return c;
      }));
    }
    if (step > 0) track.append(track.firstElementChild); else track.prepend(track.lastElementChild);
    current = (current + step + n) % n;
    show();
    live.textContent = `Slide ${current + 1} of ${n}`;
    if (reduced() || !track.offsetWidth) return;
    busy = true;
    track.classList.add('acom-sp-jump');
    track.style.setProperty('--acom-sp-shift', step);
    track.getBoundingClientRect();
    track.classList.remove('acom-sp-jump');
    track.style.setProperty('--acom-sp-shift', 0);
  };
  track.addEventListener('transitionend', (e) => { if (e.target === track) busy = false; });
  track.addEventListener('transitioncancel', (e) => { if (e.target === track) busy = false; });
  arrows[0].addEventListener('click', () => move(-1));
  arrows[1].addEventListener('click', () => move(1));
  block.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') move(rtl() ? 1 : -1);
    if (e.key === 'ArrowRight') move(rtl() ? -1 : 1);
  });
  let startX = null;
  track.addEventListener('pointerdown', (e) => { if (!e.target.closest('a')) startX = e.clientX; });
  track.addEventListener('pointerup', (e) => {
    if (startX == null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 100) move((dx < 0) !== rtl() ? 1 : -1);
  });
  new ResizeObserver(() => {
    const slide = track.children[1];
    if (slide?.offsetWidth) block.style.setProperty('--acom-sp-grow', block.offsetWidth / slide.offsetWidth);
  }).observe(block);
  show();
  return block;
}

const acomShared=()=>getComputedStyle(document.body).getPropertyValue('--acom-shared')||(window.acomShared??=new Promise(r=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('../../styles/acom-shared.css',import.meta.url),onload:r,onerror:r}))));

export default async function decorate(el) {
  if (location.pathname.startsWith('/kr/')) await import('../../styles/acom-milo-rules.js').then((m) => m.default(el), () => {});
  await acomShared();
  el.classList.add('social-proof');
  return init(el);
}

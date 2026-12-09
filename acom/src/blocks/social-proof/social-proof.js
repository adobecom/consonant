/*
 * Social Proof: adobe.com on Spectrum 2, a drop-in for Milo's carousel-c2.
 * Contracts: contracts/acom/social-proof (the block), acom/carousel, acom/testimonial-slide,
 * acom/dot-pagination. Built by scripts/build-blocks.mjs.
 *
 * Authors write Milo's tables, unchanged:
 *   the carousel: a carousel-c2 table, one row: <name> | <label for screen readers>
 *   each slide: its own section, with section metadata "carousel: <name>" and a background
 *   (a phone picture, then a tablet-and-desktop one), holding a rich-content table:
 *   blockquote > h3 (or h4) the quote | p > strong the name | p the title | p > em > a the button
 *   (a #_button-fill link is the solid button).
 * Milo loads this code where it would load carousel-c2's. It gathers the slide sections, as Milo
 * does, and builds each slide's copy from its rich-content table before Milo's loader reaches it;
 * the table is marked data-acom-built, and our rich-content leaves a built block alone.
 *
 * What differs from Milo, on purpose:
 *   - A move is a CSS transition on the track, ended by its own event: no timers.
 *   - Slides that aren't showing are inert (out of the tab order and hidden from screen readers).
 *   - The slides are copied once, on the first move, only when there are fewer than four.
 */
import decorateButton from '../../../generated/atoms/button/button.js';
import decorateActionButton from '../../../generated/atoms/action-button/action-button.js';

const ARROW = '<svg aria-hidden="true" width="11" height="9" viewBox="0 0 11 9"><path fill="currentColor" d="M0 4.44c0-.4.32-.71.71-.71h7.75L5.94 1.21a.71.71 0 0 1 1-1l3.73 3.73c.28.27.28.72 0 1L6.95 8.67a.71.71 0 0 1-1-1l2.51-2.52H.71A.71.71 0 0 1 0 4.44Z"/></svg>';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, html = '') => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });

/** The carousel table -> { name, label }. Pure. */
export function readConfig(block) {
  const cells = [...block.querySelectorAll(':scope > div > div')];
  return { name: cells[0]?.textContent.trim() ?? '', label: cells[1]?.textContent.trim() ?? '' };
}

/** The sections whose metadata says "carousel: <name>", in page order. */
export function findSlides(area, name) {
  return [...area.querySelectorAll('.section-metadata > div > div:first-child')]
    .filter((key) => key.textContent.trim() === 'carousel' && key.nextElementSibling?.textContent.trim() === name)
    .map((key) => key.closest('.section'))
    .filter(Boolean);
}

/** A slide's rich-content table -> its parts. Pure: reads, never changes the table. */
export function readSlide(table) {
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

/** The quote's opening mark, in a span of its own so it can hang outside the text, as the design
 * and Milo draw it. Changes nothing when the quote has no opening mark. */
export function hangOpeningQuote(quote) {
  const first = quote?.firstChild;
  const m = first?.nodeType === 3 && /^\s*(\p{Pi}|["„‚「『｢﹁﹃＂⹂])/u.exec(first.textContent);
  if (!m) return;
  first.textContent = first.textContent.slice(m[0].length);
  quote.prepend(el('span', 'acom-sp-open-quote', m[1]));
}

/** Builds a slide's copy inside its rich-content table and marks it built. */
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

export default function init(block) {
  const { name, label } = readConfig(block);
  // The slides sit in the same fragment, or the same page, as the carousel table.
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
  // The last slide waits at the left, so the first one is centered with a neighbor on each side.
  track.append(slides[n - 1], ...slides.slice(0, -1));
  const arrows = ['prev', 'next'].map((dir) => {
    const b = el('button', `acom-sp-arrow acom-sp-${dir}`, ARROW);
    b.type = 'button';
    b.setAttribute('aria-label', dir === 'prev' ? 'Previous slide' : 'Next slide');
    decorateActionButton(b, { size: 'l', staticColor: 'white' });
    b.dataset.treatment = 'carousel-arrow';
    return b;
  });
  const dots = el('ul', 'acom-dot-pagination');
  dots.append(...slides.map((s, i) => el('li', 'acom-dot-pagination-dot', `<span class="acom-sp-sr">Slide ${i + 1} of ${n}</span>`)));
  // Milo's order: previous, the slides, next, so Tab meets them as they sit.
  block.append(live, arrows[0], track, arrows[1], dots);

  let current = 0;
  let busy = false;
  const rtl = () => getComputedStyle(block).direction === 'rtl';
  const show = () => {
    // inert: out of the tab order and hidden from screen readers. --acom-sp-side: where the scroll-in
    // spreads each slide from (-1 left, 0 the one showing, 1 right; mirrored right to left).
    const sign = rtl() ? -1 : 1;
    [...track.children].forEach((s, i) => { s.inert = i !== 1; s.style.setProperty('--acom-sp-side', (i - 1) * sign); });
    [...dots.children].forEach((d, i) => {
      d.dataset.state = i === current ? 'active' : 'inactive';
      d.toggleAttribute('aria-current', i === current);
    });
  };
  const move = (step) => {
    if (busy) return;
    // Fewer than four: the peek that opens mid-move would be empty, so copy the set once.
    if (track.childElementCount < 4) {
      track.append(...[...track.children].map((s) => {
        const c = s.cloneNode(true);
        c.removeAttribute('aria-label');
        c.setAttribute('aria-hidden', 'true');
        c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
        return c;
      }));
    }
    // Move one slide from one end to the other, hold the picture still, then let it glide home.
    if (step > 0) track.append(track.firstElementChild); else track.prepend(track.lastElementChild);
    current = (current + step + n) % n;
    show();
    live.textContent = `Slide ${current + 1} of ${n}`;
    // No glide under reduced motion, or when the carousel isn't drawn (no transition would end).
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
  // Swipe, as Milo: a drag of more than 100px across the track moves one slide; links keep their clicks.
  let startX = null;
  track.addEventListener('pointerdown', (e) => { if (!e.target.closest('a')) startX = e.clientX; });
  track.addEventListener('pointerup', (e) => {
    if (startX == null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 100) move((dx < 0) !== rtl() ? 1 : -1);
  });
  // The scroll-in starts the showing slide as wide as the carousel (Milo's slide-enter): how much
  // wider than the slide, kept current as the page resizes.
  new ResizeObserver(() => {
    const slide = track.children[1];
    if (slide?.offsetWidth) block.style.setProperty('--acom-sp-grow', block.offsetWidth / slide.offsetWidth);
  }).observe(block);
  show();
  return block;
}

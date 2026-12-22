import { html, svg, render } from 'lit/html.js';

const UPS = { 2: 'two-up', 3: 'three-up', 4: 'four-up', 6: 'six-up' };
const HEADING = 'h1,h2,h3,h4,h5,h6';

const chevron = svg`<svg class="acom-news-chevron" viewBox="0 0 4.5 7.5" aria-hidden="true" focusable="false"><path d="M.75.75 3.75 3.75.75 6.75" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const add = (node, cls) => (node?.classList.add(cls), node);

// The headline row: the author's icon (picture, img or a link to an SVG) and heading.
function headline(row) {
  const text = add(row.querySelector(`${HEADING}, p:not(:has(picture, img, a))`), 'acom-news-eyebrow');
  let img = row.querySelector('img');
  if (!img) {
    const a = row.querySelector('a[href*=".svg"]');
    if (a) {
      img = document.createElement('img');
      img.src = a.getAttribute('href');
    }
  }
  if (img) {
    img.alt = '';
    img.width = 24;
    img.height = 24;
    img.loading = 'lazy';
    add(img, 'acom-news-icon');
  }
  return html`<div class="acom-news-headline">${img}${text}</div>`;
}

// One story: the author's heading, body and link, in that order.
function buildItem(row) {
  const title = add(row.querySelector(HEADING), 'acom-news-title');
  const link = add(row.querySelector('a'), 'acom-news-link');
  const body = add([...row.querySelectorAll('p')].find((p) => !p.contains(link)), 'acom-news-body');
  if (link) {
    // Milo's loader normally splits "Read story | Read story about …"; cover the raw case too.
    const [label, name] = link.textContent.split('|').map((s) => s.trim());
    if (name) link.setAttribute('aria-label', name);
    link.replaceChildren();
    render(html`${label}${chevron}`, link);
  }
  return html`<div class="acom-news-item">${title}${body}${link}</div>`;
}

export default function init(el) {
  const rows = [...el.querySelectorAll(':scope > div')];
  if (rows.length < 2) return;
  const [head, ...items] = rows;
  const tpl = html`${headline(head)}<div class="acom-news-items parallax-stagger-ltr ${UPS[items.length] || ''}"
    style="--acom-news-n:${items.length}">${items.map(buildItem)}</div>`;
  el.replaceChildren();
  render(tpl, el);
}

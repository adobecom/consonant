/*
 * Product card: adobe.com on Spectrum 2, a drop-in for Milo's explore-card.
 * Contract: contracts/acom/product-card/product-card.defs.json (the section: contracts/acom/products).
 * Built by scripts/build-blocks.mjs.
 *
 * Authors write Milo's table, unchanged: the all-products-card fragment, one explore-card per card,
 * in a 'three-up, container, dark, parallax stagger ltr' section. One block is one card:
 *   one row: p with the app icon (a link to an .svg, or the picture Milo's loader made of it) | h3 |
 *            p line | p > a (where the card goes) || the background picture
 * The grid and the stagger on scroll are Milo's page styles, unchanged. Ours builds that one shape;
 * any other (a video, a foreground row, screen-size rows, show-link, center…) is left as authored.
 * Every homepage card has this shape. Handing the others to Milo's explore-card, as rich-content does,
 * would put the card over Milo's budget (d-pc-shapes).
 *
 * What differs from Milo, on purpose:
 *   - One link, named by its visible text (the title, then the line); the icon and picture are
 *     decorative. Milo's link is the same; ours drops the empty paragraph and Milo's content-aux.
 *   - The card is frosted glass (the design's surface tokens); Milo's is a flat fill.
 */

const OURS = /^(explore-card|products|acom-products|acom-product-card)$/;
const H = 'h1, h2, h3, h4, h5, h6';
const el = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });

/** The block is a card ours builds: one row, a copy cell and an optional picture, no video. Pure. */
export const isCard = (block) => [...block.classList].every((c) => OURS.test(c)) && block.children.length === 1
  && block.firstElementChild.children.length < 3 && !!block.querySelector(H) && !block.querySelector('video, a[href*=".mp4"]');

/** A card's row -> { icon, title, body, href, picture }. Pure: reads, never changes the row. */
export function readCard(row) {
  const [copy, bg] = row.children;
  const title = copy.querySelector(H);
  const rest = [...copy.children].filter((p) => p !== title);
  const icon = rest.find((p) => p.querySelector('img, a[href*=".svg"]'));
  const link = rest.findLast((p) => p !== icon && p.querySelector('a'));
  return {
    icon: icon?.querySelector('img')?.getAttribute('src') ?? icon?.querySelector('a').getAttribute('href'),
    title,
    body: rest.filter((p) => p !== icon && p !== link).map((p) => p.textContent.trim()).filter(Boolean).join(' '),
    href: link?.querySelector('a').getAttribute('href'),
    picture: bg?.querySelector('picture'),
  };
}

export default function init(block) {
  // Another shape (a video, screen-size rows…) is left as authored: no homepage card has one (d-pc-shapes).
  if (!isCard(block)) return block;
  const { icon, title, body, href, picture } = readCard(block.firstElementChild);
  const link = el(href ? 'a' : 'div', 'acom-product-card-link');
  const copy = el('div', 'acom-product-card-copy');
  if (href) Object.assign(link, { href }).dataset.trackingLabel = title.textContent.trim();
  if (icon) link.append(Object.assign(el('img', 'acom-product-card-icon'), { src: icon, alt: '', width: 32, height: 32, loading: 'lazy' }));
  title.className = 'acom-product-card-title';
  copy.append(title);
  if (body) copy.append(Object.assign(el('p', 'acom-product-card-body'), { textContent: body }));
  link.append(copy);
  block.classList.add('acom-product-card');
  block.replaceChildren(link);
  const img = picture?.querySelector('img');
  if (img) {
    picture.classList.add('acom-product-card-background');
    Object.assign(img, { alt: '', loading: 'lazy' });
    block.prepend(picture);
  }
  return block;
}

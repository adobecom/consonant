/* Built by acom/scripts/build-blocks.mjs. Do not edit. acom-products: products on Spectrum 2 atoms, for Milo. */


const OURS = /^(explore-card|products|acom-products|acom-product-card)$/;
const H = 'h1, h2, h3, h4, h5, h6';
const el = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });

const isCard = (block) => [...block.classList].every((c) => OURS.test(c)) && block.children.length === 1
  && block.firstElementChild.children.length < 3 && !!block.querySelector(H) && !block.querySelector('video, a[href*=".mp4"]');

function readCard(row) {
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

function init(block) {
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

const acomShared=()=>getComputedStyle(document.body).getPropertyValue('--acom-shared')||(window.acomShared??=new Promise(r=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('../../styles/acom-shared.css',import.meta.url),onload:r,onerror:r}))));

export default async function decorate(el) {
  if (location.pathname.startsWith('/kr/')) await import('../../styles/acom-milo-rules.js').then((m) => m.default(el), () => {});
  await acomShared();
  el.classList.add('products');
  return init(el);
}

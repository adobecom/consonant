/* Built by acom/scripts/build-blocks.mjs. Do not edit. acom-news: news on Spectrum 2 atoms, for Milo. */


const CHEVRON = '<svg aria-hidden="true" viewBox="0 0 3 6" overflow="visible"><path d="m0 0 3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TEXT = 'h1,h2,h3,h4,h5,h6,p';
const div = (className) => Object.assign(document.createElement('div'), { className });

const STAGGER = [1.5, 3.25, 5.5, 7.75, 10, 12.25];

function init(block) {
  const [head, ...rows] = block.querySelectorAll(':scope > div');
  if (!rows.length) return block;
  const headline = div('acom-news-headline');
  const src = head.querySelector('img')?.getAttribute('src');
  if (src) headline.innerHTML = `<img class="acom-news-icon" src="${src}" alt="" width="24" height="24" loading="lazy">`;
  const eyebrow = [...head.querySelectorAll(TEXT)].find((e) => !e.querySelector('img') && e.textContent.trim());
  if (eyebrow) headline.append(Object.assign(eyebrow, { className: 'acom-news-eyebrow' }));
  const row = div('acom-news-items acom-stagger');
  row.style.setProperty('--acom-news-count', rows.length);
  for (const r of rows) {
    const item = div('acom-news-item');
    item.style.setProperty('--acom-stagger-index', STAGGER[rows.indexOf(r)] ?? 0);
    const parts = [...r.querySelectorAll(TEXT)];
    const link = r.querySelector('a');
    const title = parts.find((p) => p.tagName[0] === 'H') ?? parts[0];
    const body = parts.find((p) => p !== title && !p.contains(link));
    if (title) item.append(Object.assign(title, { className: 'acom-news-title' }));
    if (body) item.append(Object.assign(body, { className: 'acom-news-body' }));
    if (link) {
      link.className = 'acom-news-link';
      link.innerHTML = `<span class="acom-news-link-text">${link.innerHTML}</span>${CHEVRON}`;
      item.append(link);
    }
    row.append(item);
  }
  block.replaceChildren(headline, row);
  return block;
}

const acomShared=()=>getComputedStyle(document.body).getPropertyValue('--acom-shared')||(window.acomShared??=new Promise(r=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('../../styles/acom-shared.css',import.meta.url),onload:r,onerror:r}))));

export default async function decorate(el) {
  if (location.pathname.startsWith('/kr/')) await import('../../styles/acom-milo-rules.js').then((m) => m.default(el), () => {});
  await acomShared();
  el.classList.add('news');
  return init(el);
}

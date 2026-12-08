/* Built by acom/scripts/build-blocks.mjs. Do not edit. acom-rich-content: rich-content on Spectrum 2 atoms, for Milo. */


const OURS = /^(rich-content|acom-rich-content|center|container|wide|body-(lg|md)|parallax-line-height|spacing-[a-z0-9-]+)$/;
const TEXT = /^(P|H1|H2|H3)$/;

function isHeading(block) {
  if (![...block.classList].every((c) => OURS.test(c))) return false;
  const rows = [...block.children];
  if (rows.length !== 1 || rows[0].children.length !== 1) return false;
  const parts = [...rows[0].firstElementChild.children];
  const headings = parts.filter((p) => /^H[1-3]$/.test(p.tagName));
  return parts.length > 0 && parts.every((p) => TEXT.test(p.tagName)) && headings.length === 1
    && !rows[0].querySelector('a, picture, img, video, blockquote, mas-field') && !rows[0].textContent.includes('|');
}

function readHeading(cell) {
  const parts = [...cell.children];
  const at = parts.findIndex((p) => /^H[1-3]$/.test(p.tagName));
  return { eyebrow: parts.slice(0, at).at(-1) ?? null, heading: parts[at], body: parts.slice(at + 1) };
}

async function handBack(block) {
  const url = (ext) => `${import.meta.url.replace(/[^/?#]*([?#].*)?$/, '')}rich-content.${ext}?acom-fallback`;
  await new Promise((done) => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: url('css'), onload: done, onerror: done })));
  const { default: milo } = await import(url('js'));
  return milo(block);
}

function init(block) {
  if (block.dataset.acomBuilt) return block;
  if (!isHeading(block)) return handBack(block);
  const cell = block.firstElementChild.firstElementChild;
  const { eyebrow, heading, body } = readHeading(cell);
  cell.className = 'acom-rc';
  eyebrow?.classList.add('acom-rc-eyebrow');
  heading.classList.add('acom-rc-heading');
  for (const p of body) p.classList.add('acom-rc-body');
  block.replaceChildren(cell);
  return block;
}

const acomShared=()=>getComputedStyle(document.body).getPropertyValue('--acom-shared')||(window.acomShared??=new Promise(r=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('../../styles/acom-shared.css',import.meta.url),onload:r,onerror:r}))));

export default async function decorate(el) {
  await acomShared();
  el.classList.add('rich-content');
  return init(el);
}

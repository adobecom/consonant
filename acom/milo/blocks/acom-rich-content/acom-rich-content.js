/* Built by acom/scripts/build-blocks.mjs. Do not edit. acom-rich-content: rich-content on Spectrum 2 atoms, for Milo. */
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

const OURS = /^(rich-content|acom-rich-content|center|container|wide|narrow|dark|body-(lg|md)|parallax-line-height|spacing-[a-z0-9-]+)$/;
const HERO = /^(dark|hero|button-lg)$/;
const TEXT = /^(P|H1|H2|H3)$/;
const classes = (block) => [...block.classList];

const VIEWPORT_ROW = /^(mobile|tablet|desktop)(-viewport)?\s*(\(.*\))?$/s;
const viewportOf = (row) => (row.children.length === 1 ? VIEWPORT_ROW.exec(row.textContent.trim().toLowerCase()) : null);
const variantsOf = (match) => (match[3] ?? '').slice(1, -1).split(',').map((c) => c.trim()).filter(Boolean);

function isHeadingRow(row) {
  if (row.children.length !== 1) return false;
  const parts = [...row.firstElementChild.children];
  const headings = parts.filter((p) => /^H[1-3]$/.test(p.tagName));
  return parts.length > 0 && parts.every((p) => TEXT.test(p.tagName)) && headings.length === 1
    && !row.querySelector('a, picture, img, video, blockquote, mas-field') && !row.textContent.includes('|');
}

function isHeading(block) {
  if (!classes(block).every((c) => OURS.test(c))) return false;
  const rows = [...block.children];
  const marks = rows.filter(viewportOf);
  if (!marks.length) return rows.length === 1 && isHeadingRow(rows[0]);
  const content = rows.filter((r) => !viewportOf(r));
  return viewportOf(rows[0]) !== null && content.length === marks.length && content.every(isHeadingRow)
    && marks.every((r) => variantsOf(viewportOf(r)).every((c) => OURS.test(c)));
}

const hasViewportRows = (block) => [...block.children].some(viewportOf);

const isButton = (p) => p.children.length === 1 && /^(EM|STRONG)$/.test(p.firstElementChild.tagName)
  && p.firstElementChild.children.length === 1 && p.firstElementChild.firstElementChild.tagName === 'A'
  && p.textContent.trim() === p.firstElementChild.textContent.trim();

function isHero(block) {
  const cls = classes(block);
  if (!cls.includes('hero') || !cls.includes('dark') || !cls.every((c) => OURS.test(c) || HERO.test(c))) return false;
  const rows = [...block.children];
  if (rows.length !== 1 || rows[0].children.length !== 1) return false;
  const parts = [...rows[0].firstElementChild.children];
  const button = parts.at(-1);
  const text = parts.slice(0, -1);
  return !!button && button.tagName === 'P' && isButton(button) && text.filter((p) => /^H[1-3]$/.test(p.tagName)).length === 1
    && /^H[1-3]$/.test(text[0]?.tagName) && text.every((p) => TEXT.test(p.tagName) && !p.querySelector('a, picture, img, video'))
    && !rows[0].textContent.includes('|');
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

function buildHero(block) {
  const row = block.firstElementChild;
  const cell = row.firstElementChild;
  const parts = [...cell.children];
  const cta = parts.pop();
  row.className = 'foreground';
  cell.className = 'acom-rc content';
  parts[0].classList.add('acom-rc-heading');
  for (const p of parts.slice(1)) p.classList.add('acom-rc-body');
  cta.className = 'acom-rc-cta';
  const solid = cta.firstElementChild.tagName === 'STRONG';
  const [button] = decorateButton(cta, { size: 'l', staticColor: 'white', variant: 'primary', cues: { EM: { fillStyle: 'outline' }, STRONG: { fillStyle: 'fill' } } });
  if (button) {
    if (/^(EM|STRONG)$/.test(button.parentElement.nodeName)) button.parentElement.replaceWith(button);
    button.dataset.treatment = solid ? 'cta-solid' : 'cta';
  }
  block.classList.add('acom-rc-hero');
  return block;
}

const miloLibs = () => globalThis.performance?.getEntriesByType?.('resource')
  .find((e) => /\/[\w-]*libs\/utils\/utils\.js([?#]|$)/.test(e.name))?.name.replace(/\/utils\/utils\.js.*$/, '') ?? null;

const milo = {
  decorate: () => import(/* @vite-ignore */ `${miloLibs()}/utils/decorate.js`),
};

function buildHeading(target) {
  const cell = target.firstElementChild.firstElementChild;
  const { eyebrow, heading, body } = readHeading(cell);
  cell.className = 'acom-rc';
  eyebrow?.classList.add('acom-rc-eyebrow');
  heading.classList.add('acom-rc-heading');
  for (const p of body) p.classList.add('acom-rc-body');
  target.replaceChildren(cell);
  return target;
}

async function buildPerSize(block) {
  const { decorateViewportContent } = await milo.decorate();
  decorateViewportContent(block, (container) => buildHeading(container));
  return block;
}

function init(block) {
  if (block.dataset.acomBuilt) return block;
  if (isHero(block)) return buildHero(block);
  if (!isHeading(block)) return handBack(block);
  if (hasViewportRows(block)) return buildPerSize(block);
  return buildHeading(block);
}

const acomShared=()=>getComputedStyle(document.body).getPropertyValue('--acom-shared')||(window.acomShared??=new Promise(r=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('../../styles/acom-shared.css',import.meta.url),onload:r,onerror:r}))));

export default async function decorate(el) {
  if (location.pathname.startsWith('/kr/')) await import('../../styles/acom-milo-rules.js').then((m) => m.default(el), () => {});
  await acomShared();
  el.classList.add('rich-content');
  return init(el);
}

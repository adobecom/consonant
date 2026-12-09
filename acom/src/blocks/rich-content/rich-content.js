/*
 * rich-content: adobe.com on Spectrum 2, a drop-in for Milo's rich-content.
 * Contract: contracts/acom/rich-content/rich-content.defs.json. Built by scripts/build-blocks.mjs.
 *
 * Authors write Milo's table, unchanged. Ours builds two shapes, with no class beyond the ones below:
 *   the section heading: one row, one cell: [p eyebrow] | h1, h2 or h3 | p … (text only);
 *   the dark hero ('rich-content center dark hero'): one row, one cell: h1-h3 | p … | p > em > a, the
 *     button (strong > a is the solid one). The section's background picture and the garage-door
 *     reveal are the section's (Milo's page styles key the reveal on .foreground .content, so the
 *     hero keeps those two classes as hooks); ours draws the hero's height and overlay, which live in
 *     Milo's rich-content.css.
 * Any other shape (a quote, media, jump links, a price field …) is handed to Milo's own
 * rich-content, loaded for that block
 * only: our file asks for rich-content.{js,css}?acom-fallback beside itself, which the page's swap
 * answers with Milo's (d-rc-fallback). Nothing changes on a page until we build that shape.
 */

import decorateButton from '../../../generated/atoms/button/button.js';

// Classes ours knows. Anything else on the block is a Milo variant we haven't built.
const OURS = /^(rich-content|acom-rich-content|center|container|wide|body-(lg|md)|parallax-line-height|spacing-[a-z0-9-]+)$/;
const HERO = /^(dark|hero|button-lg)$/;
const TEXT = /^(P|H1|H2|H3)$/;
const classes = (block) => [...block.classList];

/** The block is a section heading ours builds. Pure. */
export function isHeading(block) {
  if (!classes(block).every((c) => OURS.test(c))) return false;
  const rows = [...block.children];
  if (rows.length !== 1 || rows[0].children.length !== 1) return false;
  const parts = [...rows[0].firstElementChild.children];
  const headings = parts.filter((p) => /^H[1-3]$/.test(p.tagName));
  return parts.length > 0 && parts.every((p) => TEXT.test(p.tagName)) && headings.length === 1
    && !rows[0].querySelector('a, picture, img, video, blockquote, mas-field') && !rows[0].textContent.includes('|');
}

/** The paragraph is one button: p > em > a or p > strong > a, nothing else. Pure. */
const isButton = (p) => p.children.length === 1 && /^(EM|STRONG)$/.test(p.firstElementChild.tagName)
  && p.firstElementChild.children.length === 1 && p.firstElementChild.firstElementChild.tagName === 'A'
  && p.textContent.trim() === p.firstElementChild.textContent.trim();

/** The block is a dark hero ours builds: heading, text, one button. Pure. */
export function isHero(block) {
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

/** A heading cell -> { eyebrow, heading, body: [] }. Pure. */
export function readHeading(cell) {
  const parts = [...cell.children];
  const at = parts.findIndex((p) => /^H[1-3]$/.test(p.tagName));
  return { eyebrow: parts.slice(0, at).at(-1) ?? null, heading: parts[at], body: parts.slice(at + 1) };
}

async function handBack(block) {
  // Beside this file. Not new URL(…, import.meta.url): Vite (Storybook) rewrites that form into a
  // glob and fails on the query.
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

export default function init(block) {
  // Another of our blocks already built this table (the social proof carousel builds its slides'):
  // leave it alone.
  if (block.dataset.acomBuilt) return block;
  if (isHero(block)) return buildHero(block);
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

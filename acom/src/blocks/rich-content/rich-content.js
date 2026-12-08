/*
 * rich-content: adobe.com on Spectrum 2, a drop-in for Milo's rich-content.
 * Contract: contracts/acom/rich-content/rich-content.defs.json. Built by scripts/build-blocks.mjs.
 *
 * Authors write Milo's table, unchanged. Ours builds one shape, the section heading:
 *   one row, one cell: [p eyebrow] | h1, h2 or h3 | p … (text only)
 * with no class beyond the layout ones below. Any other shape (a quote, a button, media, jump
 * links, a price field, dark, hero …) is handed to Milo's own rich-content, loaded for that block
 * only: our file asks for rich-content.{js,css}?acom-fallback beside itself, which the page's swap
 * answers with Milo's (d-rc-fallback). Nothing changes on a page until we build that shape.
 */

// Classes ours knows. Anything else on the block is a Milo variant we haven't built.
const OURS = /^(rich-content|acom-rich-content|center|container|wide|body-(lg|md)|parallax-line-height|spacing-[a-z0-9-]+)$/;
const TEXT = /^(P|H1|H2|H3)$/;

/** The block is a section heading ours builds. Pure. */
export function isHeading(block) {
  if (![...block.classList].every((c) => OURS.test(c))) return false;
  const rows = [...block.children];
  if (rows.length !== 1 || rows[0].children.length !== 1) return false;
  const parts = [...rows[0].firstElementChild.children];
  const headings = parts.filter((p) => /^H[1-3]$/.test(p.tagName));
  return parts.length > 0 && parts.every((p) => TEXT.test(p.tagName)) && headings.length === 1
    && !rows[0].querySelector('a, picture, img, video, blockquote, mas-field') && !rows[0].textContent.includes('|');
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

export default function init(block) {
  // Another of our blocks already built this table (the social proof carousel builds its slides'):
  // leave it alone.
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

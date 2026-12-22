#!/usr/bin/env node
// Parses the authored homepage content (acom's Milo harness pages, read only) into typed JSON:
//   src/content/home/NN-<name>.json        one file per page section, typed blocks inside
//   src/content/category-cards/NN.json     the category router's cards, one flat file each (the
//                                          block made editable in Stacki: flat fields map to its forms)
// Same text, links and media addresses as the Milo test pages; nothing is rewritten by hand.
import { JSDOM } from 'jsdom';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ORDER, mainOf } from '../bench/compose.mjs';

const ROOT = fileURLToPath(new URL('../src/content/', import.meta.url));
const doc = new JSDOM(`<main>${ORDER.map(([, ours]) => mainOf(ours)).join('\n')}</main>`).window.document;
const txt = (el) => el?.textContent.trim().replace(/\s+/g, ' ') ?? '';
const kids = (el) => [...(el?.children ?? [])];

function picture(pic) {
  if (!pic) return null;
  const img = pic.querySelector('img');
  return {
    sources: [...pic.querySelectorAll('source')].map((s) => ({ type: s.getAttribute('type') ?? '', srcset: s.getAttribute('srcset'), ...(s.getAttribute('media') ? { media: s.getAttribute('media') } : {}) })),
    src: img.getAttribute('src'), alt: img.getAttribute('alt') ?? '',
    ...(img.getAttribute('width') ? { width: +img.getAttribute('width'), height: +img.getAttribute('height') } : {}),
  };
}
const heading = (h) => (h ? { level: +h.tagName[1], text: txt(h), ...(h.id ? { id: h.id } : {}) } : null);
const link = (a) => (a ? { label: txt(a), href: a.getAttribute('href') } : null);
// "path | label" link text (Milo's icon-with-label authoring)
const iconLink = (p) => { const a = p?.querySelector('a'); if (!a) return null; const [src, label = ''] = txt(a).split('|').map((s) => s.trim()); return { src: a.getAttribute('href') ?? src, label }; };
// An image whose alt starts with an .mp4 address is a video with that image as poster (Milo's convention).
const media = (cell) => {
  const pic = picture(cell?.querySelector('picture'));
  if (!pic) return null;
  const m = /^\s*(\S+\.mp4)(#\S*)?\s*\|?/.exec(pic.alt);
  return m ? { video: m[1].replace(/^https?:\/\/[^/]+\/.*\/(media_[0-9a-f]+\.mp4)$/, '/$1'), poster: { ...pic, alt: '' } } : { image: pic };
};

function richContent(block) {
  const classes = [...block.classList].filter((c) => c !== 'rich-content');
  const cell = block.querySelector(':scope > div > div');
  const parts = kids(cell);
  const h = parts.find((p) => /^H[1-6]$/.test(p.tagName));
  const at = parts.indexOf(h);
  const btn = parts.find((p) => p.querySelector(':scope > em > a, :scope > strong > a'));
  if (classes.includes('hero')) {
    return { type: 'rich-content-hero', classes, heading: heading(h), body: parts.slice(at + 1).filter((p) => p !== btn).map(txt),
      cta: { ...link(btn.querySelector('a')), fill: btn.firstElementChild.tagName === 'STRONG' ? 'fill' : 'outline' } };
  }
  return { type: 'rich-content-heading', classes, ...(at > 0 ? { eyebrow: txt(parts[at - 1]) } : {}), heading: heading(h), body: parts.slice(at + 1).map(txt) };
}

function routerMarquee(block) {
  const rows = kids(block);
  const slides = rows.filter((r) => r.children.length === 2).map((r) => {
    const [copy, med] = kids(r);
    const ps = kids(copy);
    const h = copy.querySelector('h1,h2,h3');
    const ctas = ps.find((p) => p.querySelector('em a'));
    return {
      eyebrow: txt(ps[0]), title: txt(h), body: txt(ps[ps.indexOf(h) + 1]),
      primary: link(ctas?.querySelector('strong a')), secondary: link([...(ctas?.querySelectorAll('em > a') ?? [])].at(-1)),
      icon: ps.find((p) => p.querySelector('img'))?.querySelector('img').getAttribute('src'),
      cardLabel: link(ps.at(-1).querySelector('a')), image: picture(med.querySelector('picture')),
    };
  });
  return { type: 'router-marquee', variant: txt(rows[0]), slides };
}

function categoryCards(block) {
  return kids(block).map((r, i) => {
    const [copy, med] = kids(r);
    const ps = kids(copy);
    const m = media(med);
    return { order: i + 1, icon: copy.querySelector('img').getAttribute('src'), eyebrow: txt(ps[1]), title: txt(copy.querySelector('h3')),
      body: txt(ps[3]), href: copy.querySelector('a').getAttribute('href'),
      poster: (m.poster ?? m.image).src, posterLabel: (m.poster ? picture(med.querySelector('picture')).alt.split('|')[1] : '')?.trim() ?? '', video: m.video ?? '' };
  });
}

function cardCopy(cell) {
  const ps = kids(cell);
  const h = cell.querySelector('h1,h2,h3,h4');
  return { icon: iconLink(ps[0]), heading: heading(h), body: txt(ps[ps.indexOf(h) + 1]), cta: link(ps.at(-1).querySelector('a')) };
}
function baseCard(block) {
  const classes = [...block.classList].filter((c) => c !== 'base-card');
  const rows = kids(block);
  const views = [];
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].children.length === 1 && rows[i + 1]) { views.push({ viewport: txt(rows[i]), row: rows[i + 1] }); i++; } else views.push({ viewport: '', row: rows[i] });
  }
  return { type: 'base-card', classes, views: views.map(({ viewport, row }) => { const [copy, med] = kids(row); return { viewport, copy: txt(copy) ? cardCopy(copy) : null, media: media(med) }; }) };
}

function news(block) {
  const [head, ...rows] = kids(block);
  return { type: 'news', classes: [...block.classList].filter((c) => c !== 'news'),
    icon: head.querySelector('a').getAttribute('href'), heading: heading(head.querySelector('h2')),
    items: rows.map((r) => { const a = r.querySelector('a'); const [label, aria = ''] = txt(a).split('|').map((s) => s.trim()); return { heading: heading(r.querySelector('h3')), body: txt(r.querySelector('h3 + p')), link: { label, ariaLabel: aria, href: a.getAttribute('href') } }; }) };
}

function exploreCard(block) {
  const [copy, med] = kids(block.firstElementChild);
  const ps = kids(copy);
  return { type: 'product-card', icon: ps[0].querySelector('a').getAttribute('href'), heading: heading(copy.querySelector('h3')),
    body: txt(copy.querySelector('h3 + p')), href: copy.querySelector('a[href]:not(:first-child)')?.getAttribute('href') ?? ps.at(-1).querySelector('a').getAttribute('href'), image: picture(med.querySelector('picture')) };
}

function testimonial(block) {
  const cell = block.querySelector(':scope > div > div');
  const a = cell.querySelector('em a');
  return { type: 'testimonial', classes: [...block.classList].filter((c) => c !== 'rich-content'), quote: heading(cell.querySelector('blockquote :is(h1,h2,h3,h4,h5,h6)')), name: txt(cell.querySelector('strong')), role: txt(cell.querySelector('strong').parentElement.nextElementSibling),
    cta: link(a) };
}

function metadata(md) {
  const out = { style: [], background: null, extra: {} };
  for (const row of kids(md)) {
    const [k, ...vals] = kids(row);
    const key = txt(k).toLowerCase();
    if (key === 'style') out.style = txt(vals[0]).split(',').map((s) => s.trim()).filter(Boolean);
    else if (key === 'background') {
      const pics = vals.map((v) => picture(v.querySelector('picture'))).filter(Boolean);
      out.background = pics.length ? { pictures: pics } : { color: txt(vals[0]) };
    } else out.extra[key] = txt(vals[0]);
  }
  return out;
}

const sections = [];
let cards = [];
for (const sec of kids(doc.querySelector('main'))) {
  const md = sec.querySelector(':scope > .section-metadata');
  const meta = md ? metadata(md) : { style: [], background: null, extra: {} };
  const blocks = [];
  for (const b of kids(sec).filter((e) => e !== md)) {
    const c = b.classList;
    if (c.contains('acom-router-marquee')) blocks.push(routerMarquee(b));
    else if (c.contains('elastic-carousel')) { cards = categoryCards(b); blocks.push({ type: 'category-router', classes: [...c].filter((x) => x !== 'elastic-carousel'), cards: 'category-cards' }); }
    else if (c.contains('rich-content') && b.querySelector('blockquote')) blocks.push(testimonial(b));
    else if (c.contains('rich-content')) blocks.push(richContent(b));
    else if (c.contains('base-card')) blocks.push(baseCard(b));
    else if (c.contains('news')) blocks.push(news(b));
    else if (c.contains('explore-card')) blocks.push(exploreCard(b));
    else if (c.contains('carousel-c2')) { const [name, label] = kids(b.firstElementChild).map(txt); blocks.push({ type: 'testimonial-carousel', name, label }); }
    else throw new Error(`unknown block: ${b.className || b.outerHTML.slice(0, 80)}`);
  }
  sections.push({ style: meta.style, background: meta.background, ...(Object.keys(meta.extra).length ? { extra: meta.extra } : {}), blocks });
}

const NAMES = { 'router-marquee': 'hero', 'rich-content-heading': 'heading', 'category-router': 'category-router', 'base-card': 'whats-new', news: 'news', 'rich-content-hero': 'products-hero', 'product-card': 'products', 'testimonial-carousel': 'social-proof', testimonial: 'testimonial' };
for (const d of ['home', 'category-cards']) { rmSync(ROOT + d, { recursive: true, force: true }); mkdirSync(ROOT + d, { recursive: true }); }
sections.forEach((s, i) => writeFileSync(`${ROOT}home/${String(i + 1).padStart(2, '0')}-${NAMES[s.blocks[0].type]}.json`, `${JSON.stringify({ order: i + 1, ...s }, null, 2)}\n`));
cards.forEach((c) => writeFileSync(`${ROOT}category-cards/${String(c.order).padStart(2, '0')}.json`, `${JSON.stringify(c, null, 2)}\n`));
console.log(`${sections.length} sections, ${sections.reduce((n, s) => n + s.blocks.length, 0)} blocks, ${cards.length} category cards`);

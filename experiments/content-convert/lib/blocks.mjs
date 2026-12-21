// The typed content model: one entry per Milo block that has an acom contract. For each, the
// shapes the acom block code builds (read from its reader functions), the variant words it knows
// (read from the code's class checks and the contract), a JSON schema for each shape, a strict
// reader (authored table -> typed fields) and a writer (typed fields -> authored table rows).
//
// Strict means: every element in the table must be claimed by a field. Anything the acom reader
// would ignore, any class word it doesn't know, any second heading where it expects one, is
// residue with a reason. Nothing is guessed.
import {
  fail, kids, rows, cells, squash, inline, image, writeImage, linkPara, writeLinkPara, isHeading, heading,
  writeHeading, para, writePara, iconPara, writeIcon, esc, escAttr,
} from './dom.mjs';
import { S } from './schema.mjs';

const R = 'acom/src/blocks';
const C = 'acom/contracts/acom';
const VIEWPORT = /^(mobile|tablet|desktop)(-viewport)?\s*(\((.*)\))?$/s;
const viewportOf = (row) => (cells(row).length === 1 && !kids(cells(row)[0]).length ? VIEWPORT.exec(squash(row.textContent).toLowerCase()) : null);
const oneCell = (row, what) => { const c = cells(row); if (c.length !== 1) fail('shape', `${what}: ${c.length} cells, expected 1`); return c[0]; };
const textOnly = (n, what) => { if (n.querySelector('a, picture, img, video, blockquote')) fail('shape', `${what}: has a link or media`); };

// ---------- rich-content (contract acom.rich-content; reader rich-content.js isHeading/isHero/readHeading)
const RC_VARIANT = /^(center|container|wide|narrow|dark|body-(lg|md)|parallax-line-height|spacing-[a-z0-9-]+|hero|button-lg)$/;

function readHeadingCell(cell, { allowLinks = false } = {}) {
  const parts = kids(cell);
  const at = parts.findIndex(isHeading);
  if (at < 0) fail('shape', 'no heading');
  if (parts.filter(isHeading).length !== 1) fail('shape', 'more than one heading');
  if (parts[at].tagName > 'H3') fail('shape', `${parts[at].tagName.toLowerCase()} (ours builds h1-h3)`);
  if (at > 1) fail('shape', 'more than one paragraph before the heading');
  if (!allowLinks) textOnly(cell, 'section heading');
  if (cell.textContent.includes('|')) fail('shape', "a '|' (Milo's link or field syntax)");
  return {
    eyebrow: at === 1 ? para(parts[0]) : null,
    heading: heading(parts[at]),
    body: parts.slice(at + 1).map(para),
  };
}
const writeHeadingCell = (f) => [f.eyebrow != null ? writePara(f.eyebrow) : '', writeHeading(f.heading), ...f.body.map(writePara)].join('');
const HEADING_FIELDS = S.object({ eyebrow: S.nullable(S.inline), heading: S.heading, body: S.array(S.inline) });

const richContent = {
  milo: 'rich-content', slug: 'rich-content', contract: `${C}/rich-content/rich-content.defs.json`, reader: `${R}/rich-content/rich-content.js`,
  variant: RC_VARIANT,
  shapes: [
    {
      name: 'testimonial',
      source: 'social-proof.js readSlide; contract acom.testimonial-slide',
      schema: S.object({ quote: S.heading, name: S.inline, title: S.nullable(S.inline), cta: S.nullable(S.link) }),
      read(block, ctx) {
        if (!ctx.section.meta?.carousel) fail('gate', 'a quote outside a carousel slide section');
        const cell = oneCell(rows(block)[0], 'slide');
        if (rows(block).length !== 1) fail('shape', 'more than one row');
        const [bq, name, ...rest] = kids(cell);
        if (bq?.tagName !== 'BLOCKQUOTE' || kids(bq).length !== 1 || !isHeading(kids(bq)[0])) fail('shape', 'no blockquote > heading');
        if (name?.tagName !== 'P' || !name.querySelector('strong') || name.querySelector('a')) fail('shape', 'no p > strong name');
        const cta = rest.length && linkPara(rest.at(-1));
        const titleP = rest.length > (cta ? 1 : 0) ? rest[0] : null;
        if (rest.length > (titleP ? 1 : 0) + (cta ? 1 : 0)) fail('shape', 'extra paragraphs in the slide');
        if (titleP) textOnly(titleP, 'title');
        return { quote: heading(kids(bq)[0]), name: inline(name), title: titleP ? para(titleP) : null, cta: cta || null };
      },
      write: (f) => [[`<blockquote>${writeHeading(f.quote)}</blockquote><p>${f.name}</p>${f.title != null ? writePara(f.title) : ''}${f.cta ? writeLinkPara(f.cta) : ''}`]],
    },
    {
      name: 'hero',
      source: 'rich-content.js isHero/buildHero',
      schema: S.object({ heading: S.heading, body: S.array(S.inline), cta: S.link }),
      read(block, ctx) {
        if (!ctx.variants.includes('hero') || !ctx.variants.includes('dark')) fail('gate', 'hero needs dark and hero');
        if (rows(block).length !== 1) fail('shape', 'more than one row');
        const parts = kids(oneCell(rows(block)[0], 'hero'));
        const cta = parts.length && linkPara(parts.at(-1));
        if (!cta || !/^(em|strong)$/.test(cta.wrap ?? '')) fail('shape', 'hero: last paragraph is not one em or strong button');
        const [h, ...text] = parts.slice(0, -1);
        if (!/^H[1-3]$/.test(h?.tagName ?? '')) fail('shape', 'hero: does not open with h1-h3');
        text.forEach((p) => textOnly(p, 'hero text'));
        return { heading: heading(h), body: text.map(para), cta };
      },
      write: (f) => [[`${writeHeading(f.heading)}${f.body.map(writePara).join('')}${writeLinkPara(f.cta)}`]],
    },
    {
      name: 'heading',
      source: 'rich-content.js isHeading/isHeadingRow/readHeading',
      schema: HEADING_FIELDS,
      read(block, ctx) {
        if (ctx.variants.some((v) => v === 'hero' || v === 'button-lg')) fail('gate', 'a heading with hero/button-lg');
        if (rows(block).length !== 1) fail('shape', 'more than one row');
        return readHeadingCell(oneCell(rows(block)[0], 'heading'));
      },
      write: (f) => [[writeHeadingCell(f)]],
    },
    {
      name: 'heading-per-viewport',
      source: "rich-content.js isHeading (viewport rows) + Milo's decorateViewportContent",
      schema: S.object({ sizes: S.array(S.object({ size: { type: 'string', enum: ['mobile', 'tablet', 'desktop'] }, suffix: { type: 'boolean' }, variants: S.array({ type: 'string', pattern: RC_VARIANT.source }), content: S.nullable(HEADING_FIELDS) }), { minItems: 1 }) }),
      read(block, ctx) {
        if (ctx.variants.some((v) => v === 'hero' || v === 'button-lg')) fail('gate', 'a heading with hero/button-lg');
        const rs = rows(block);
        if (!viewportOf(rs[0] ?? block)) fail('gate', 'no viewport rows');
        const sizes = [];
        for (const r of rs) {
          const m = viewportOf(r);
          if (m) {
            const variants = (m[4] ?? '').split(',').map((s) => s.trim()).filter(Boolean);
            for (const v of variants) if (!RC_VARIANT.test(v)) fail('unknown-variant', v);
            sizes.push({ size: m[1], suffix: !!m[2], variants, content: undefined });
            continue;
          }
          const last = sizes.at(-1);
          if (!last || last.content !== undefined) fail('shape', 'more than one row per screen size');
          const cell = oneCell(r, 'heading');
          // An empty row takes the size above's content (Milo's inheritViewportContent).
          last.content = !kids(cell).length && !squash(cell.textContent) ? null : readHeadingCell(cell);
        }
        for (const s of sizes) if (s.content === undefined) fail('shape', `${s.size} has no row`);
        return { sizes };
      },
      write: (f) => f.sizes.flatMap((s) => [[`${s.size}${s.suffix ? '-viewport' : ''}${s.variants.length ? ` (${s.variants.join(', ')})` : ''}`], [s.content ? writeHeadingCell(s.content) : '']]),
    },
  ],
};

// ---------- elastic-carousel -> category-router (contract acom.category-router content.row; reader readRow)
const CR_CARD = S.object({ icon: S.nullable(S.icon), category: S.nullable(S.inline), title: S.heading, description: S.array(S.inline), link: S.link, poster: S.nullable(S.image), video: S.nullable(S.link) });
const categoryRouter = {
  milo: 'elastic-carousel', slug: 'category-router', contract: `${C}/category-router/category-router.defs.json`, reader: `${R}/category-router/category-router.js`,
  variant: /^(parallax-move-up)$/,
  shapes: [{
    name: 'cards',
    source: 'category-router.js readRow; contract content.row, content.intro-row',
    schema: S.object({ intro: S.nullable(S.object({ heading: S.heading, body: S.array(S.inline) })), cards: S.array(CR_CARD, { minItems: 1 }) }),
    read(block) {
      const rs = rows(block);
      let intro = null;
      if (rs[0] && cells(rs[0]).length === 1) {
        const [h, ...ps] = kids(cells(rs[0])[0]);
        if (!isHeading(h)) fail('shape', 'one-cell first row without a heading');
        ps.forEach((p) => textOnly(p, 'intro'));
        intro = { heading: heading(h), body: ps.map(para) };
        rs.shift();
      }
      const cards = rs.map((r) => {
        const [left, right, extra] = cells(r);
        if (!left || extra) fail('shape', `card row with ${cells(r).length} cells`);
        const parts = kids(left);
        const ti = parts.findIndex(isHeading);
        if (ti < 0) fail('shape', 'card without a heading');
        const before = parts.slice(0, ti);
        let icon = null;
        if (before[0] && iconPara(before[0])) icon = iconPara(before.shift());
        if (before.length > 1) fail('shape', 'more than one category line');
        const after = parts.slice(ti + 1);
        const link = after.length ? linkPara(after.at(-1)) : null;
        if (!link) fail('shape', 'card has no destination link');
        const description = after.slice(0, -1).map((p) => { textOnly(p, 'description'); return para(p); });
        const { image: poster, video } = readMediaCell(right);
        return { icon, category: before[0] ? (textOnly(before[0], 'category'), para(before[0])) : null, title: heading(parts[ti]), description, link, poster, video };
      });
      if (!cards.length) fail('shape', 'no cards');
      return { intro, cards };
    },
    write: (f) => [
      ...(f.intro ? [[`${writeHeading(f.intro.heading)}${f.intro.body.map(writePara).join('')}`]] : []),
      ...f.cards.map((c) => [
        `${c.icon ? writeIcon(c.icon) : ''}${c.category != null ? writePara(c.category) : ''}${writeHeading(c.title)}${c.description.map(writePara).join('')}${writeLinkPara(c.link)}`,
        `${c.poster ? writeImage(c.poster) : ''}${c.video ? writeVideo(c.video) : ''}`,
      ]),
    ],
  }],
};

// ---------- base-card -> whats-new card (contract acom.whats-new content.rows; reader readRows/readCopy/readMedia)
const MEDIA = S.object({ viewport: { type: 'string', enum: ['all', 'mobile', 'tablet', 'desktop'] }, image: S.nullable(S.image), video: S.nullable(S.link) });
/** A media cell: pictures (bare or in a p) and at most one video link (p > a, or a bare a, to an .mp4). */
function readMediaCell(cell, { maxImages = 1 } = {}) {
  const images = [];
  let video = null;
  for (const n of kids(cell)) {
    const target = n.tagName === 'P' && kids(n).length === 1 && kids(n)[0].tagName === 'PICTURE' && !squash(n.textContent) ? kids(n)[0] : n;
    if (target.tagName === 'PICTURE') { images.push(image(target)); continue; }
    const l = n.tagName === 'A' ? { href: n.getAttribute('href') ?? '', text: inline(n), wrap: 'bare' } : n.tagName === 'P' && linkPara(n);
    if (l && /\.mp4/i.test(l.href) && !video) { video = l; continue; }
    fail('shape', `media cell: unexpected <${n.tagName.toLowerCase()}>`);
  }
  if (images.length > maxImages) fail('shape', `${images.length} pictures in a media cell (ours: ${maxImages})`);
  return { image: images[0] ?? null, images, video };
}
const writeVideo = (v) => (v.wrap === 'bare' ? `<a href="${escAttr(v.href)}">${v.text}</a>` : writeLinkPara(v));
const writeMedia = (m) => `${m.image ? writeImage(m.image) : ''}${m.video ? writeVideo(m.video) : ''}`;
const whatsNewCard = {
  milo: 'base-card', slug: 'whats-new-card', contract: `${C}/whats-new/whats-new.defs.json`, reader: `${R}/whats-new/whats-new.js`,
  variant: /^(featured|full-width)$/,
  shapes: [{
    name: 'card',
    source: 'whats-new.js readRows/readCopy/readMedia; contract whats-new content.rows',
    schema: S.object({ cards: S.array(S.object({ icon: S.nullable(S.icon), title: S.heading, description: S.array(S.inline), link: S.nullable(S.link), media: S.array(MEDIA) }), { minItems: 1 }) }),
    read(block) {
      const cards = [];
      let screen = 'all';
      for (const r of rows(block)) {
        const cs = cells(r);
        const word = cs.length === 1 ? squash(r.textContent).toLowerCase() : '';
        if (['mobile', 'tablet', 'desktop'].includes(word) && !kids(cs[0]).length) { screen = word; continue; }
        if (cs.length !== 2) fail('shape', `row with ${cs.length} cells`);
        const [copy, media] = cs;
        const { image: img, video: vid } = readMediaCell(media);
        const m = { viewport: screen, image: img, video: vid };
        screen = 'all';
        if (!kids(copy).length && !squash(copy.textContent)) {
          if (!cards.length) fail('shape', 'media row before any card');
          cards.at(-1).media.push(m);
          continue;
        }
        const parts = kids(copy);
        const icon = parts[0] && iconPara(parts[0]) ? iconPara(parts.shift()) : null;
        const ti = parts.findIndex(isHeading);
        if (ti !== 0) fail('shape', ti < 0 ? 'card without a heading' : 'text before the card heading');
        const after = parts.slice(1);
        const link = after.length && linkPara(after.at(-1)) ? linkPara(after.pop()) : null;
        after.forEach((p) => textOnly(p, 'description'));
        cards.push({ icon, title: heading(parts[0]), description: after.map(para), link, media: [m] });
      }
      if (!cards.length) fail('shape', 'no cards');
      return { cards };
    },
    write: (f) => f.cards.flatMap((c) => c.media.flatMap((m, i) => [
      ...(m.viewport !== 'all' ? [[m.viewport[0].toUpperCase() + m.viewport.slice(1)]] : []),
      [i === 0 ? `${c.icon ? writeIcon(c.icon) : ''}${writeHeading(c.title)}${c.description.map(writePara).join('')}${c.link ? writeLinkPara(c.link) : ''}` : '', writeMedia(m)],
    ])),
  }],
};

// ---------- carousel-c2 -> social-proof (contract acom.social-proof; reader readConfig)
const socialProof = {
  milo: 'carousel-c2', slug: 'social-proof', contract: `${C}/social-proof/social-proof.defs.json`, reader: `${R}/social-proof/social-proof.js`,
  variant: /^$/,
  shapes: [{
    name: 'config',
    source: 'social-proof.js readConfig/findSlides',
    schema: S.object({ name: S.text, label: S.text }),
    read(block) {
      const rs = rows(block);
      if (rs.length !== 1 || cells(rs[0]).length !== 2) fail('shape', 'expected one row of two cells');
      const [n, l] = cells(rs[0]);
      for (const c of [n, l]) if (kids(c).length) fail('shape', 'config cell has markup');
      return { name: squash(n.textContent), label: squash(l.textContent) };
    },
    write: (f) => [[esc(f.name), esc(f.label)]],
  }],
};

// ---------- news (contract acom.news, composition news-item; reader news.js)
const news = {
  milo: 'news', slug: 'news', contract: `${C}/news/news.defs.json`, reader: `${R}/news/news.js`,
  variant: /^(quiet)$/,
  shapes: [{
    name: 'headline-and-items',
    source: 'news.js init (head row, item rows); contract news.milo.authored-as',
    schema: S.object({ icon: S.nullable(S.icon), eyebrow: S.nullable(S.object({ tag: { type: 'string', enum: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }, text: S.inline })), items: S.array(S.object({ title: S.heading, body: S.nullable(S.inline), link: S.nullable(S.link) }), { minItems: 1, maxItems: 6 }) }),
    read(block) {
      const [head, ...items] = rows(block);
      if (!items.length) fail('shape', 'no items');
      const hp = kids(oneCell(head, 'headline'));
      const icon = hp[0] && iconPara(hp[0]) ? iconPara(hp.shift()) : null;
      if (hp.length > 1) fail('shape', 'headline has more than an icon and an eyebrow');
      if (hp[0]) textOnly(hp[0], 'eyebrow');
      const eyebrow = hp[0] ? { tag: hp[0].tagName.toLowerCase(), text: inline(hp[0]) } : null;
      if (eyebrow && !/^(p|h[1-6])$/.test(eyebrow.tag)) fail('shape', 'eyebrow is not p or a heading');
      return {
        icon, eyebrow,
        items: items.map((r) => {
          const ps = kids(oneCell(r, 'item'));
          if (!isHeading(ps[0])) fail('shape', 'item does not open with a heading');
          const link = ps.length > 1 && linkPara(ps.at(-1)) ? linkPara(ps.pop()) : null;
          if (ps.length > 2) fail('shape', 'item has more than one body paragraph');
          if (ps[1]) textOnly(ps[1], 'item body');
          return { title: heading(ps[0]), body: ps[1] ? para(ps[1]) : null, link };
        }),
      };
    },
    write: (f) => [
      [`${f.icon ? writeIcon(f.icon) : ''}${f.eyebrow ? `<${f.eyebrow.tag}>${f.eyebrow.text}</${f.eyebrow.tag}>` : ''}`],
      ...f.items.map((i) => [`${writeHeading(i.title)}${i.body != null ? writePara(i.body) : ''}${i.link ? writeLinkPara(i.link) : ''}`]),
    ],
  }],
};

// ---------- explore-card -> product-card (contracts acom.product-card, acom.products; reader isCard/readCard)
const productCard = {
  milo: 'explore-card', slug: 'product-card', contract: `${C}/product-card/product-card.defs.json`, reader: `${R}/products/products.js`,
  variant: /^$/,
  shapes: [{
    name: 'card',
    source: 'products.js isCard/readCard',
    schema: S.object({ icon: S.nullable(S.icon), title: S.heading, body: S.array(S.inline), link: S.nullable(S.link), background: S.nullable(S.image) }),
    read(block) {
      const rs = rows(block);
      if (rs.length !== 1) fail('shape', `${rs.length} rows (ours builds one)`);
      if (block.querySelector('video, a[href*=".mp4"]')) fail('shape', 'video');
      const [copy, bg, extra] = cells(rs[0]);
      if (extra) fail('shape', 'more than two cells');
      const parts = kids(copy);
      const icon = parts[0] && iconPara(parts[0]) ? iconPara(parts.shift()) : null;
      if (!isHeading(parts[0])) fail('shape', 'no heading after the icon');
      const after = parts.slice(1);
      const link = after.length && linkPara(after.at(-1)) ? linkPara(after.pop()) : null;
      after.forEach((p) => textOnly(p, 'card line'));
      let background = null;
      for (const n of kids(bg)) {
        const t = n.tagName === 'P' && kids(n).length === 1 && kids(n)[0].tagName === 'PICTURE' && !squash(n.textContent) ? kids(n)[0] : n;
        if (t.tagName !== 'PICTURE' || background) fail('shape', `background cell: unexpected <${n.tagName.toLowerCase()}>`);
        background = image(t);
      }
      return { icon, title: heading(parts[0]), body: after.map(para), link, background };
    },
    write: (f) => [[`${f.icon ? writeIcon(f.icon) : ''}${writeHeading(f.title)}${f.body.map(writePara).join('')}${f.link ? writeLinkPara(f.link) : ''}`, ...(f.background ? [writeImage(f.background)] : [])]],
  }],
};

// ---------- tabs (contract acom.tabs; reader readTable, isOurs)
const TAB_KEYS = /^(active-tab|id|pretext|remember)$/;
const tabs = {
  milo: 'tabs', slug: 'tabs', contract: `${C}/tabs/tabs.defs.json`, reader: `${R}/tabs/tabs.js`,
  variant: /^(quiet|radio|dark)$/,
  shapes: [{
    name: 'tab-set',
    source: "tabs.js readTable/isOurs; Milo's tabs config rows",
    schema: S.object({ label: S.nullable(S.inline), listTag: { type: 'string', enum: ['ol', 'ul'] }, items: S.array(S.inline, { minItems: 1 }), config: S.array(S.object({ key: { type: 'string', pattern: TAB_KEYS.source }, value: S.text })) }),
    read(block, ctx) {
      if (!ctx.variants.some((v) => /^(quiet|radio|dark)$/.test(v))) fail('gate', 'a set with no quiet/radio/dark class (handed back to Milo)');
      const [first, ...conf] = rows(block);
      const parts = kids(oneCell(first, 'labels'));
      const list = parts.find((p) => p.tagName === 'OL' || p.tagName === 'UL');
      if (!list) fail('shape', 'no list of tab labels');
      const others = parts.filter((p) => p !== list);
      if (others.length > 1 || (others[0] && others[0].tagName !== 'P')) fail('shape', 'labels cell has more than one label paragraph');
      const items = kids(list).map((li) => { if (li.tagName !== 'LI') fail('shape', 'list child is not li'); return inline(li); });
      const config = conf.map((r) => {
        const cs = cells(r);
        if (cs.length !== 2) fail('shape', 'config row is not key | value');
        const key = squash(cs[0].textContent).toLowerCase().replace(/\s+/g, '-');
        if (!TAB_KEYS.test(key)) fail('unknown-config', `tabs: ${key}`);
        if (kids(cs[1]).some((n) => n.tagName !== 'P') || cs[1].querySelector('a, picture')) fail('shape', 'config value has markup');
        return { key, value: squash(cs[1].textContent) };
      });
      return { label: others[0] ? para(others[0]) : null, listTag: list.tagName.toLowerCase(), items, config };
    },
    write: (f) => [
      [`${f.label != null ? writePara(f.label) : ''}<${f.listTag}>${f.items.map((i) => `<li>${i}</li>`).join('')}</${f.listTag}>`],
      ...f.config.map((c) => [esc(c.key.replace(/-/g, ' ')), esc(c.value)]),
    ],
  }],
};

// ---------- router-marquee (contract acom.router-marquee; reader readGroups/buildSlide)
// A slide whose text cell is empty borrows the same slide's text from the size below (readGroups).
const SLIDE_TEXT = S.object({
  eyebrow: S.nullable(S.inline), title: S.heading, body: S.array(S.inline), ctas: S.nullable(S.inline),
  icon: S.nullable(S.icon), label: S.nullable(S.inline),
});
const SLIDE = S.object({ text: S.nullable(SLIDE_TEXT), media: S.array(S.image, { maxItems: 2 }), video: S.nullable(S.link) });
function readSlideText(text) {
  const parts = kids(text);
  if (!parts.length && !squash(text.textContent)) return null;
  const ti = parts.findIndex((p) => /^H[12]$/.test(p.tagName));
  if (ti < 0) fail('shape', 'slide without an h1/h2 title');
  if (ti > 1) fail('shape', 'more than one paragraph before the title');
  const after = parts.slice(ti + 1);
  const ii = after.findIndex((p) => !!iconPara(p));
  const icon = ii >= 0 ? iconPara(after[ii]) : null;
  const labelP = ii >= 0 ? after[ii + 1] ?? null : null;
  const ctasP = after.find((p, i) => i !== ii && p !== labelP && p.tagName === 'P' && p.querySelector(':scope > em'));
  const body = after.filter((p, i) => i !== ii && p !== labelP && p !== ctasP);
  body.forEach((p) => { if (p.tagName !== 'P') fail('shape', `<${p.tagName.toLowerCase()}> in slide text`); if (p.querySelector('picture, img')) fail('shape', 'picture in slide text'); });
  if (labelP && labelP.tagName !== 'P') fail('shape', 'label is not a paragraph');
  // decorateCtas keeps only the em runs; a line break means a second field shares the paragraph.
  if (ctasP?.querySelector('br')) fail('shape', 'the buttons paragraph also holds another line (br)');
  return { eyebrow: ti === 1 ? para(parts[0]) : null, title: heading(parts[ti]), body: body.map(para), ctas: ctasP ? inline(ctasP) : null, icon, label: labelP ? inline(labelP) : null };
}
const writeSlideText = (s) => (s ? `${s.eyebrow != null ? writePara(s.eyebrow) : ''}${writeHeading(s.title)}${s.body.map(writePara).join('')}${s.ctas != null ? writePara(s.ctas) : ''}${s.icon ? writeIcon(s.icon) : ''}${s.label != null ? writePara(s.label) : ''}` : '');
const routerMarquee = {
  milo: 'router-marquee', slug: 'router-marquee', contract: `${C}/router-marquee/router-marquee.defs.json`, reader: `${R}/router-marquee/router-marquee.js`,
  variant: /^(promo-placeholder|promo-placeholder-slide-\d+)$/,
  shapes: [{
    name: 'viewport-groups',
    source: 'router-marquee.js readGroups/buildSlide/buildMedia/decorateCtas',
    schema: S.object({ groups: S.array(S.object({ viewport: { type: 'string', enum: ['mobile', 'tablet', 'desktop', 'implicit'] }, slides: S.array(SLIDE) }), { minItems: 1 }) }),
    read(block) {
      const groups = [];
      for (const r of rows(block)) {
        const cue = cells(r).length === 1 ? squash(r.textContent).toLowerCase().replace(/-viewport$/, '') : '';
        if (['mobile', 'tablet', 'desktop'].includes(cue)) { groups.push({ viewport: cue, slides: [] }); continue; }
        if (!groups.length) groups.push({ viewport: 'implicit', slides: [] });
        const [text, media, extra] = cells(r);
        if (!text || extra) fail('shape', `slide row with ${cells(r).length} cells`);
        const m = readMediaCell(media, { maxImages: 2 });
        groups.at(-1).slides.push({ text: readSlideText(text), media: m.images, video: m.video });
      }
      if (!groups.some((g) => g.slides.length)) fail('shape', 'no slides');
      return { groups };
    },
    write: (f) => f.groups.flatMap((g) => [
      ...(g.viewport !== 'implicit' ? [[g.viewport]] : []),
      ...g.slides.map((s) => [writeSlideText(s.text), `${s.media.map(writeImage).join('')}${s.video ? writeVideo(s.video) : ''}`]),
    ]),
  }],
};

export const BLOCKS = Object.fromEntries([richContent, categoryRouter, whatsNewCard, socialProof, news, productCard, tabs, routerMarquee].map((b) => [b.milo, b]));

// M@S references: the content is not in the document but in M@S Studio, already structured JSON
// (merch-card.js readCard reads its fields). The document holds only the link; converting it is
// carrying the id over. Milo's own patterns (utils.js AUTO_BLOCKS).
export const MAS = [
  { name: 'merch-card-collection', slug: 'merch-card', test: /mas\.adobe\.com\/studio\.html#.*content-type=merch-card-collection/ },
  { name: 'mas-compare-chart', slug: null, test: /mas\.adobe\.com\/studio\.html#.*content-type=mas-compare-chart/ },
  { name: 'merch-card', slug: 'merch-card', test: /mas\.adobe\.com\/studio\.html#/ },
];
export const masId = (href) => /query=([0-9a-f-]{36})/.exec(href.replaceAll('&amp;', '&'))?.[1] ?? null;
export { escAttr };

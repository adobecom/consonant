// Every block the rebuild reads evidence for, and where each one is: the live fragment it is
// authored in, its frames in the final design, and how Milo builds it on adobe.com. The evidence
// scripts take --slug and read this, so a new block is one entry here (2026-12-06; the category
// router's own *-category-router.mjs scripts predate it and still work).
//
//   import { block, FIGMA_FILE } from './blocks.mjs';  const b = block();  // reads --slug=<slug>

export const FIGMA_FILE = 'fMKQndDRSNu4yTjDYyiQoN'; // Home — A.com, page "Home — Final" (8450:13352)
export const LIVE = 'https://www.adobe.com/';
export const WIDTHS = [1920, 1440, 1024, 375];
const FRAGMENTS = 'https://www.adobe.com/homepage/fragments/loggedout/redesign/default/';

export const BLOCKS = {
  pricing: {
    name: 'Pricing (product-pricing filter bar and card collection)',
    // Another design file: Plans — A.com, page "↳ Updates 11/12/26", section "Pricing" (17489:26435).
    // Read only (owner, 2026-12-14). Its lg frame is 1280 wide and its xl frame 2560, so the keys
    // here are our widths and `frameWidth` says what the design drew.
    file: 'brgxjoNmioT7z6zFk1QHbR',
    live: 'https://www.adobe.com/pricing.html',
    fragment: 'https://www.adobe.com/pricing.plain.html',
    figma: {
      375: { section: '17489:28326', panel: '17489:28298', frameWidth: 375 },
      1024: { section: '17489:27548', panel: '17489:27526', frameWidth: 1024 },
      1440: { section: '17489:26971', panel: '17489:26949', frameWidth: 1280 },
      1920: { section: '17489:26458', panel: '17489:26437', frameWidth: 2560 },
    },
    milo: { bar: '.product-pricing-filter-bar', cards: 'merch-card' },
  },
  'router-marquee': {
    name: 'Router marquee (the homepage hero)',
    fragment: `${FRAGMENTS}marquee/marquee.plain.html`,
    // The hero's content (section) and the hero frame around it with the nav (panel), per width.
    figma: {
      375: { section: '8473:16515', panel: '8473:16496' },
      1024: { section: '8473:18041', panel: '8473:18040' },
      1440: { section: '8473:16973', panel: '8473:16972' },
      1920: { section: '9944:4079', panel: '9944:4078' },
    },
    milo: { cards: '.router-marquee .card' },
  },
  'category-router': {
    name: 'Category router',
    fragment: `${FRAGMENTS}everything-you-need/everything-you-need.plain.html`,
    // Section and the page panel ("Body") around it, per width.
    figma: {
      375: { section: '8473:16613', panel: '8473:16612' },
      1024: { section: '8473:18202', panel: '8473:18201' },
      1440: { section: '8473:17134', panel: '8473:17133' },
      1920: { section: '8473:17667', panel: '8473:17666' },
    },
    milo: { heading: 'Everything you need to make anything.', cards: '.elastic-carousel-item' },
  },
  'whats-new': {
    name: "What's New",
    fragment: `${FRAGMENTS}explore-whats-new/explore-whats-new.plain.html`,
    figma: {
      375: { section: '8473:16727', panel: '8473:16612' },
      1024: { section: '8473:18328', panel: '8473:18201' },
      1440: { section: '8473:17209', panel: '8473:17133' },
      1920: { section: '8473:17744', panel: '8473:17666' },
    },
    // Milo: a rich-content heading section, then base-card sections (one full-width featured, then
    // three-up). The block runs from the heading's section to the last section with a card.
    milo: {
      heading: "Explore what's new.",
      cards: '.base-card',
      parts: {
        foreground: '.foreground', title: 'h1, h2, h3, h4, h5, h6', body: '.foreground > p:not(:has(a))',
        link: '.foreground a', media: '.media', picture: '.media > picture:not(.icon) img, .media video',
        icon: '.media picture.icon img', play: '.play-pause-button',
      },
    },
  },
  'social-proof': {
    name: 'Social Proof',
    // Milo: one carousel-c2 block; each slide is a section (section-background picture + a dark
    // rich-content quote, name, title, CTA). The design calls it "Social Proof".
    fragment: `${FRAGMENTS}customer-testimonials/customer-testimonials.plain.html`,
    figma: {
      375: { section: '8473:16774', panel: '8473:16612' },
      1024: { section: '8473:18378', panel: '8473:18201' },
      1440: { section: '8473:17259', panel: '8473:17133' },
      1920: { section: '8473:17794', panel: '8473:17666' },
    },
    milo: {
      heading: null,
      cards: '.carousel-c2',
      parts: {
        slide: '.carousel-wrapper > .section:not([data-cloned])', quote: '.rich-content h2, .rich-content h3, .rich-content p:first-of-type',
        cta: '.rich-content a', background: '.section-background', prev: '.carousel-prev, button[aria-label*="revious"]',
        next: '.carousel-next, button[aria-label*="ext"]', indicators: '.indicators-container',
      },
    },
  },
  news: {
    name: 'News',
    // Milo: one news block ("news quiet"): a headline row (icon + "Adobe News"), then one row per item
    // (headline, body, link), laid out two-, three-, four- or six-up. It sits in the page panel's last
    // section (rounded-corners-bottom).
    fragment: `${FRAGMENTS}news/news.plain.html`,
    figma: {
      375: { section: '8473:16802', panel: '8473:16612' },
      1024: { section: '8473:18418', panel: '8473:18201' },
      1440: { section: '8473:17301', panel: '8473:17133' },
      1920: { section: '8473:17834', panel: '8473:17666' },
    },
    milo: {
      heading: null,
      // The headline row and each item, measured as "cards" in reading order.
      cards: '.news-headline, .news-item',
      parts: { icon: 'img.icon', eyebrow: '.eyebrow', title: '.news-item-headline', body: '.news-item-body', link: '.news-item-link a' },
    },
  },
  products: {
    name: 'Products',
    // Milo: two sections. The page's own (not a fragment): a dark rich-content hero ("Tools that
    // work for you."), section style parallax-garage-door-reveal over a background picture. Then the
    // all-products-card fragment: nine explore-cards (icon, name, one line, background picture; the
    // whole card one link) in a section styled three-up container dark parallax-stagger-ltr
    // product-grid. The design calls it "Product Router" (Hero + Product Grid).
    fragment: `${FRAGMENTS}all-products-card/all-products-card.plain.html`,
    figma: {
      375: { section: '8473:16828', panel: '8473:16827' },
      1024: { section: '8473:18445', panel: '8473:18444' },
      1440: { section: '8473:17328', panel: '8473:17327' },
      1920: { section: '8473:17861', panel: '8473:17860' },
    },
    milo: {
      heading: 'Tools that work for you.',
      cards: '.explore-card',
      parts: { icon: '.icon img', title: 'h3', body: 'p.body-md', link: 'a.explore-card-link-container', background: '.explore-card-background img' },
    },
  },
};

export function block(slug = process.argv.find((a) => a.startsWith('--slug='))?.slice(7)) {
  const b = BLOCKS[slug];
  if (!b) { console.error(`--slug=<${Object.keys(BLOCKS).join('|')}> (add a new block to scripts/blocks.mjs)`); process.exit(2); }
  return { slug, ...b };
}

/** In the page (pass to evaluate): the sections a block spans, from its heading's (or, with no
 * heading, the block's own) to the last with a card. */
export const SPAN = ([heading, cards]) => {
  const all = [...document.querySelectorAll('main .section')].filter((s) => !s.querySelector('.section'));
  // No section heading (Social Proof, News): the block's own section.
  const h = heading ? [...document.querySelectorAll('h1, h2, h3')].find((e) => e.textContent.trim() === heading) : document.querySelector(`main ${cards}`);
  const first = all.indexOf(h?.closest('.section'));
  if (first < 0) return null;
  let last = first;
  for (let i = first + 1; i < all.length; i++) { if (all[i].querySelector(cards)) last = i; else if (last > first && all[i].offsetHeight) break; }
  all.slice(first, last + 1).forEach((s, i) => { s.dataset.acomSpan = i; });
  return last - first + 1;
};

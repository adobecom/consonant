# The redesign pages: what they are made of

Read live on 2026-12-17 (backlog C2-37). Each page was opened as a visitor sees it, in Chrome,
and every block Milo loaded was listed: fragments, blocks made from links, and the default
personalization included. Re-run it with `node scripts/inventory-pages.mjs`; the full list, every
block with its classes, is in `generated/reports/pages.inventory.json`.

## TL;DR

- **10 live pages carry the redesign mark** (`foundation=c2`): the homepage, 4 product pages,
  2 offer pages, 2 plans pages and /pricing.html. Chip counts about 12. The two hubs and Creator
  plans were not found at any address tried; their addresses are needed.
- **137 blocks** are on those 10 pages, of **23 kinds**, plus 130 merch cards.
- **Today ours draws a small part of it outside the homepage.** All nine of our blocks swap in
  under Milo's own names (`scripts/serve-milo.mjs` SWAPS), but only rich-content hands a shape it
  doesn't build back to Milo's. The other eight are built for the homepage's shapes: on another
  page they would draw a different shape wrongly, or leave it undecorated (Products).
- **rich-content is on all 10 pages (38 uses, 26 authored shapes).** On 2026-12-17 ours took at most 12 of the 38 by
  their classes; the product pages' headings were added the same day (C2-22). The rest go back to Milo's: `dark` sections, `narrow`, `indent`, jump links,
  the grid widths, Firefly's prompt.
- **The new work, by reach:** tabs (5 pages), then base-card, brand-concierge and floating-cta
  (4 each), then explore-card, side-by-side, split-hero, split-aside-grid, hover-list and quote
  (3 each).

## The pages

| Page | Address | Redesign | Blocks | Merch cards |
|---|---|---|---|---|
| Homepage | / | yes | 15 | 0 |
| Acrobat (product) | /acrobat.html | yes | 20 | 6 (pro) |
| Photoshop (product) | /products/photoshop.html | yes | 20 | 5 (pro) |
| Premiere (product) | /products/premiere.html | yes | 16 | 3 (pro) |
| Firefly (product) | /products/firefly.html | yes | 8 | 0 |
| CC Pro offer | /creativecloud/pro.html | yes | 28 | 0 |
| Acrobat Studio offer | /acrobat/acrobat-studio.html | yes | 22 | 0 |
| CC Pro plans | /creativecloud/pro/plans.html | yes | 3 | 4 (pro) |
| Business Pro plans | /acrobat/plans.html | yes | 3 | 3 (pro) |
| Pricing (all plans, in a test) | /pricing.html | yes | 2 | 109 (108 product-pricing, 1 pro) |
| CC Pro hub | not found (tried /creativecloud.html: not the redesign) | | | |
| Business Pro hub | not found (tried /business.html, /acrobat/business.html) | | | |
| Creator plans | not found (/creativecloud/plans.html is the old design) | | | |

Block counts leave out section-metadata (85 uses) and the homepage's one visually-hidden heading.

## Every block, by how many pages use it

"Ours" says what we have today. Every block of ours replaces Milo's under Milo's name; only
rich-content hands a shape it doesn't build back to Milo's. To reach another page safely, the
other blocks need the same hand-back, or their shapes there built.

| Block | Pages | Uses | Shapes | On | Ours |
|---|---|---|---|---|---|
| rich-content | 10 | 38 | 26 | all ten | Takes the section heading (one row, or per screen size, light or dark, from 2026-12-17) and the dark hero; any other shape goes to Milo's |
| tabs | 5 | 8 | 3 | Acrobat, Photoshop, Premiere, CC Pro plans, BizPro plans | New |
| base-card | 4 | 13 | 3 | Home, Acrobat, CC Pro offer, Acrobat Studio | Homepage shapes only (What's New) |
| brand-concierge | 4 | 4 | 2 | Home, Photoshop, CC Pro offer, Acrobat Studio | New (the AI assistant entry) |
| floating-cta | 4 | 4 | 2 | Photoshop, Premiere, CC Pro offer, Acrobat Studio | New |
| explore-card | 3 | 28 | 10 | Acrobat, CC Pro offer, Acrobat Studio | Homepage shape only (Products); every one here has a variant ours doesn't build (grid widths, `dark`, `scrim`, `show-link`) |
| side-by-side | 3 | 13 | 11 | Photoshop, Premiere, Firefly | New |
| split-hero | 3 | 3 | 1 | Acrobat, Photoshop, Premiere | New |
| split-aside-grid | 3 | 3 | 3 | Acrobat, Photoshop, Premiere | New |
| hover-list | 3 | 3 | 2 | Acrobat, Photoshop, Premiere | New |
| quote | 3 | 3 | 2 | Photoshop, Premiere, CC Pro offer | New |
| modal | 3 | 3 | 2 | Photoshop, Premiere, Pricing | New (link-opened dialogs) |
| social-proof | 2 | 2 | 1 | Acrobat, Acrobat Studio | New. Not our Social Proof: Milo has a block of this name; ours rebuilds the homepage's carousel-c2 |
| faq | 2 | 2 | 1 | Photoshop, CC Pro offer | New |
| offer-hero | 2 | 2 | 1 | CC Pro offer, Acrobat Studio | New |
| router-marquee | 1 | 1 | 1 | Home | Built (acom-router-marquee) |
| elastic-carousel | 1 | 1 | 1 | Home | Built (category router) |
| carousel-c2 | 1 | 1 | 1 | Home | Built (Social Proof) |
| news | 1 | 1 | 1 | Home | Built |
| product-marquee-grid | 1 | 1 | 1 | Firefly | New |
| unity | 1 | 1 | 1 | Firefly | New; not in Milo's repo (served from elsewhere) |
| quick-actions | 1 | 1 | 1 | Firefly | New |
| roller-carousel | 1 | 1 | 1 | CC Pro offer | New |

Merch cards are not blocks (Milo's merch block loads M@S cards). The `pro` card is on 6 pages
(22 cards); ours builds it. The 108 `product-pricing` cards on /pricing.html are new; ours builds
that page's filter bar.

## What it means for the rest of the pages

1. **rich-content first.** It hands back what it doesn't build and is on every page, so each shape
   built there reaches pages with no re-authoring. Started 2026-12-17: the product pages' section
   headings (per screen size, `dark`, `narrow`) are ours.
2. **tabs next.** Five pages, three shapes, and it holds the merch cards on the plans and product
   pages (`staggered-intro-merch-cards`).
3. **Give the homepage blocks a hand-back.** base-card and explore-card are on 3–4 more
   pages in shapes ours doesn't draw. Built as rich-content is, an unbuilt shape goes back to
   Milo's and nothing breaks.
4. **The product pages share a set:** split-hero, split-aside-grid, hover-list, side-by-side,
   quote. Building them once covers Acrobat, Photoshop and Premiere.

## Not settled by this read

- The two hubs and Creator plans: addresses needed (Chip).
- The homepage read showed no explore-card (our Products block comes from the homepage's
  all-products fragment). The default homepage may have dropped it, or personalization moved it;
  check before Products' next measurement.
- Shapes are read from classes only. A rich-content whose classes ours knows still goes back to
  Milo's when its content has a link, a picture or a quote, so "at most 12" is a ceiling.
- Personalized variants beyond the default were not followed.

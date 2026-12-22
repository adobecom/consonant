# The real scale of adobe.com's Milo-authored content

Measured 2026-12-18. Raw data: `/private/tmp/claude-503/s/912550176384/scratchpad/deepdive/corpus/`
(`sitemap-urls.tsv`, `counts.json`, `sample.json`, `pages/*.json`, `qi/*.json`) and
`/private/tmp/claude-503/s/912550176384/scratchpad/deepdive/analysis.json`.

## TL;DR

- adobe.com's public sitemaps list **156,323 URLs**. About **126,700 of them are Milo / Edge Delivery
  pages**. The other ~29,700 are `/learn`, which is a separate Next.js app, not Milo.
- Those ~126,700 pages come from only **~14,600 distinct source paths**. **89% of non-US URLs mirror a US
  path**, and 22 of 25 locale pages we compared have the exact same block structure as the US page.
- The content is very concentrated. **19 block types cover 95% of block instances** (34 cover 99%) once
  Express is set aside. With Express included, it is 34 and 69. **`text` alone is 43%** of all instances.
- A converter that understands **about 110–155 structural shapes** (block plus its non-style variant
  words) covers 95% of instances. Counting every class combination, including spacing and type-size
  words, the number is ~800. Most of that long tail is styling, not structure.
- C2 (the redesign) is **under 1% of pages**: about 740 estimated, with a wide range of roughly
  90–2,500.

**How this was measured, and the stop.** We read the sitemaps listed in robots.txt and fetched a seeded,
stratified sample of 473 pages as `.plain.html`. We used a plain user agent at about one request per
second. Nothing was blocked. We also fetched 21 US source pages for the locale comparison and 3 public
query indexes. Then fetching was stopped on purpose, because adobe.com's robots.txt says automated access
needs Adobe's permission. That stop left the locale comparison at 25 pairs, not the ~200 planned. The
50–100 page check of the rendered `<head>` for C1 versus C2 never ran. **A full-site inventory should run
from the authoring source (the content repos and the DA/SharePoint trees behind them) with permission,
not by crawling the public site.**

Labels: **[E]** means evidenced (counted directly). **[I]** means inferred (extrapolated, or based on
reasoning).

## 1. Page counts

### Sitemaps

robots.txt lists 8 sitemap roots: creativecloud, acrobat, home, plans-catalog, learn, express, naver and
edu. They expand into 355 sitemap files. Four of them returned 404.

| Measure | Count | |
|---|---|---|
| Unique URLs in all sitemaps | **156,323** | [E] |
| Locales present | 90 (US plus 89 prefixes) | [E] |
| US (no prefix) | 9,524 | [E] |
| Non-US | 146,799 | [E] |
| `/learn` (Next.js app; 0 of 80 sampled had a `.plain.html`) | 29,665 | [E] |
| **Milo / Edge Delivery pages in sitemaps** (the 393 of 393 non-learn pages we sampled all answered `.plain.html`) | **126,658** | [E] for the count; [I] that every non-learn URL is Edge Delivery (393/393 sampled, so the 95% lower bound is about 99%) |
| Distinct locale-free paths behind those 126,658 URLs | **14,573** | [E] |

### Top-level sections (all locales)

| Section | URLs | US only | Note |
|---|---|---|---|
| products | 55,547 | 1,268 | about 44 locale copies per US page |
| learn | 29,665 | 1,692 | not Milo (Next.js) |
| creativecloud | 20,109 | 853 | |
| acrobat | 17,339 | 1,285 | |
| express | 16,189 | 3,234 | its own Edge Delivery project and block library |
| legal | 3,729 | 103 | |
| education | 3,162 | 51 | |
| privacy | 1,947 | 50 | |
| about-adobe | 1,635 | 30 | |
| trust | 1,281 | 545 | |
| solutions | 1,179 | 5 | |
| howtobuy | 1,135 | 18 | |
| offer-terms | 1,048 | 35 | |
| subscription | 575 | 103 | |
| 18 other sections | 1,783 | | ai, accessibility, procurement, home, offers and more |

### Top locales

us 9,524 · jp 6,659 · de 6,444 · fr 6,017 · kr 4,994 · uk 4,927 · br 4,314 · es 4,283 · in 3,637 ·
it 3,530 · tw 3,346 · nl 3,328. There is a long tail of about 40 locales with roughly 1,400–2,800 URLs
each. About 25 English-variant locales (ae_en, be_en, ie, sg and others) have fewer than 60 URLs each. [E]

### What the sitemaps miss

- **Noindex and unlisted pages.** The public query indexes list more pages than the sitemaps [E]:
  - CC: 3,795 in the index against 3,257 in the sitemap (+17%).
  - DC: 1,639 against 1,285 (+28%).
  - German CC: 2,283 against 2,060 (+11%).
  - Express: 45,261 against 3,234 in the US sitemap. 43,831 of those are `/express/print/...`, which are
    generated print-product pages.

  Taken together, the real authored page count is about **150,000 non-Express pages, plus ~45,000 or
  more Express pages**. [I] We scaled the +11–28% ratios across locales; the Express figure is US only.
- **Fragments.** Fragments under `/fragments/`, `/cc-shared/fragments/`, `/dc-shared/fragments/` and
  `/federal/` are not in any sitemap or query index, except 268 under `/express/fragments`. Within the
  sample, 57% of pages link at least one fragment (1.24 per page on average). 264 distinct fragments
  appeared, and 199 of them appeared only once. Each new page brings roughly 0.5 new fragments. Applied
  to ~14,600 source paths, that suggests **several thousand fragments per locale tree, and likely tens
  of thousands across locales**. [I, weak] This can't be counted from outside; the authoring source can
  count it.
- **Nav and footer.** These come from `/federal/` (gnav, footer, thin-gnav for C2). They are a small
  number of documents, but every page uses them. [E for their existence: `gnav-source` meta; count not
  measured]
- **business.adobe.com** (bacom) is a separate host and is not included in any figure here.

## 2. Sample

- 473 pages fetched, drawn from a seeded (20261218), stratified random sample. The strata were the 14
  largest sections plus "other". Each stratum got at least 10 pages and otherwise a share proportional
  to its size. The sample spans 80+ locales. [E]
- 393 pages returned `.plain.html` (200). 80 returned 404, and all 80 were `/learn`. [E]
- Estimates are weighted by stratum (N_h / n_h). The ranges are 90% bootstrap intervals (200 resamples
  within strata). They do not include sitemap undercount. [E for the method]

## 3. Blocks

**About 1.80 million block instances** sit in the ~126,700 sitemap-listed Milo pages (range 1.69–1.93M).
That is **14.2 blocks per page** on average. Products pages average 17.1 and Express pages average 8.0.
Metadata-only blocks (`section-metadata`, `metadata`, `martech-metadata`, `block-group-*`) are excluded
from these counts. [I, extrapolated from 393 pages]

102 distinct block names appear in the sample. 23 of them appear on exactly one sampled page. Express
contributes 49 names of its own: 54 block names on just 43 Express pages. [E]

### Concentration: how many block types cover X% of instances

| Coverage | All Milo pages | Without Express |
|---|---|---|
| 80% | 10 (9–12) | 7 (6–8) |
| 95% | **34** (28–37) | **19** (17–20) |
| 99% | 69 (55–70) | 34 (28–35) |

### Top 30 blocks (all Milo pages; weighted)

| # | Block | % of instances | % of pages using it |
|---|---|---|---|
| 1 | text | 43.2% | 79.2% |
| 2 | editorial-card | 10.0% | 24.0% |
| 3 | media | 6.7% | 18.0% |
| 4 | icon-block | 5.2% | 13.3% |
| 5 | breadcrumbs | 4.9% | 69.7% |
| 6 | aside | 2.9% | 16.0% |
| 7 | accordion | 2.6% | 31.9% |
| 8 | marquee | 2.1% | 29.0% |
| 9 | notification | 1.5% | 20.6% |
| 10 | hero-marquee | 1.4% | 20.2% |
| 11 | unity | 1.2% | 16.8% |
| 12 | firefly-share | 1.0% | 14.7% |
| 13 | firefly-howto | 1.0% | 14.4% |
| 14 | share | 1.0% | 13.9% |
| 15 | card | 0.9% | 3.5% |
| 16 | upload-marquee | 0.9% | 12.4% |
| 17 | action-item | 0.8% | 2.3% |
| 18 | how-to | 0.8% | 10.0% |
| 19 | template-x | 0.7% | 7.1% |
| 20 | columns | 0.7% | 6.0% |
| 21 | brick | 0.6% | 2.4% |
| 22 | aside-carousel | 0.6% | 8.5% |
| 23 | table | 0.6% | 3.3% |
| 24 | template-x-promo | 0.5% | 1.8% |
| 25 | long-text | 0.5% | 5.9% |
| 26 | search-marquee | 0.4% | 5.9% |
| 27 | seo-nav | 0.4% | 5.6% |
| 28 | browse-by-category | 0.4% | 5.4% |
| 29 | collapsible-rows | 0.4% | 0.3% |
| 30 | tabs | 0.3% | 3.0% |

Some of these blocks come from a single product's own code, not shared Milo blocks:

- Express: template-x, template-x-promo, action-item, search-marquee, browse-by-category, how-to and
  others.
- Firefly / SEO pages: firefly-share, firefly-howto, upload-marquee, unity.

These are high in the table because the products section is large (55.5k URLs) and repeated across
locales. Each sampled products page stands for about 370 pages, so a pattern seen on a few sampled
pages lands high in the weighted table. Treat the exact percentages for blocks below 1% as ±50%. [I]

**The long tail (singletons in the sample):** comparison-table-c2, offer-hero, explore-card,
social-proof, blog-posts, gnav-brand, large-menu, product-entry-cta, profile, collapsible-card,
login-page, susi-light, floating-panel, mini-editor, collapsible-rows, frictionless-quick-action(-mobile),
sticky-promo-bar, floating-button, how-to-steps, quick-facts, trustcenter-library-gate,
universal-promo-terms. [E] A crawl of the full corpus would find more. Expect 150–250 block names site
wide. [I]

## 4. Variants

| Measure | Sample count | |
|---|---|---|
| Distinct variant words | 362 | [E] |
| Variant words seen exactly once | 121 (33%) | [E] |
| Distinct block + variant-word pairs | 673 | [E] |
| Share of variant-word uses that are spacing or alignment utilities (`*-spacing-*`, `center`, `left`, `*-top`/`*-bottom`) | 37% | [E] |
| Distinct full class combinations ("exact shapes") | 1,121 | [E] |
| Exact shapes needed for 95% of instances | ~835 in the sample. The bootstrap range (510–620) sits below that because resampling drops rare shapes, so treat it as "hundreds, likely more in the full corpus". | [I] |
| **Structural shapes** (block plus variant words, with size, spacing, alignment, theme and breakpoint words removed) | 348 distinct; **154 cover 95%**; 46 cover 80% | [E] for the count; [I] for the 95% figure |
| Structural shapes, without Express | 283 distinct; **108 cover 95%**; 32 cover 80% | [E]/[I] |

Most common variant words: center, l-body, long-form, large, static-links, xl-spacing-bottom,
xl-heading, l-rounded-corners, left-mobile, left-tablet, l-heading, m-spacing-bottom, small, no-border,
l-title. [E] Most of the variety is type scale (`xl-heading`, `l-body`) and spacing. The structural
variants (`vertical`, `seo`, `ribbon`, `long-form`, `two-up` and similar) are far fewer.

**Section metadata.** Pages have 9.4 sections and 4.3 section-metadata tables on average. The keys used
are style (1,515 uses in the sample), background (758), tab (88), anchor (64), layout (38),
carousel (28), and then a tail of 12 more. There are 139 distinct style tokens. The most common are
"static links", "two up", "grid width 8", "xl-top-rounded-corners", "center", "dark", "three up" and
"grid width 10". [E] Note that authors write the same token several ways: "static links" and
"static-links", "xl spacing" and "xl-spacing". [E]

## 5. Locale copies

- At the sitemap level: **88.7% of non-US URLs (130,271 of 146,799) have a matching US path**. The share
  is 98% for products, 100% for legal and education, and 73–76% for creativecloud, acrobat and express.
  [E]
- Overall, 126,658 Milo URLs come from 14,573 distinct locale-free paths, or **about 8.7 URLs per
  source path**. [E]
- At the structure level: of 25 sampled locale pages whose US source we fetched (21 of them products
  pages), **22 had an identical block sequence, including variants (88%; 95% range 69–97%)**. 3 had
  diverged. [E, small n] The planned ~200-pair comparison was cut short by the stop.
- What this means [I]: a converter that handles the ~14,600 source pages structurally can replay the
  same mapping on about 85–90% of locale copies. Only the text changes. Locale-specific pages and
  divergent copies (around 10–15%) need their own pass.

## 6. Fragments and Merch at Scale

- 223 of 393 pages (57%) link fragments, at 1.24 per page on average. There were 264 distinct fragments
  in the sample. [E]
- Reuse is lopsided. A few hub fragments are everywhere: `/cc-shared/fragments/products/firefly/features/explore`
  appears on 24 sampled pages, which projects to about 9,000 pages, and `see-what-you-can-do-carousel`
  appears on 20. The other 199 fragments (75%) appeared only once. [E for the sample; I for the
  projection]
- Merch at Scale: 55 of 393 pages (14%) carry M@S Studio or offer links, 143 links in total. In the
  corpus that is roughly 15,000–20,000 pages with commerce content that Milo does not own. [I]

## 7. C1 versus C2

- The rendered-head check was planned and not run (see the stop above). Here is what we have:
  - Six head checks done by hand early on [E]. `foundation=c2` is on /creativecloud/pro/plans,
    /acrobat and /products/photoshop. It is not on / (the homepage) or /products/illustrator. Note that
    illustrator carries `gnav-foundation=c2`, so the C2 nav reaches pages whose bodies are still C1.
  - The prior inventory: 10 of 13 candidate redesign pages carry the C2 mark. [E]
- A proxy from authored content: 2 of 393 sampled pages use C2-only blocks (rich-content, base-card,
  comparison-table-c2). Both are locale copies: kr /acrobat/acrobat-studio and my_en
  /acrobat/pricing/students. [E] Weighted, that is **about 740 pages, or 0.6% (95% range ~90–2,500)**.
  [I] This fits ~12 US redesign pages each copied into up to ~60 locales.
- **C1 is therefore about 99% of the Milo corpus.** [I]

## 8. What this means for migrating to a new system

1. **Stop saying "millions of pages."** The public footprint is ~127k Milo pages in sitemaps, roughly
   ~150k with noindex pages, plus Express's ~45k mostly generated pages. Behind that are **~14,600
   source documents**. Locales multiply the URLs, not the work. [E]/[I]
2. **The shared Milo layer is small.** Without Express, 19 block types carry 95% of all block
   instances, and `text` alone carries 43%. A converter for text, editorial-card, media, icon-block,
   breadcrumbs, aside, accordion, marquee, notification and hero-marquee handles about 80%. [I, ±3
   types]
3. **The work is in variants, not blocks.** About 110–155 structural shapes cover 95% of instances. The
   ~800 exact class combinations mostly differ in spacing and type-size words, which a token map can
   absorb instead of a per-shape rule. [I]
4. **Product-owned blocks are a separate negotiation.** Express runs its own Edge Delivery project with
   about 50 blocks of its own on 16k–45k pages. The Firefly and SEO page families have their own blocks
   too. They are a large share of instances but have one owner each. [E] for their existence; [I] for
   how to scope them
5. **Fragments and M@S cards are content that sits outside the page.** 57% of pages pull fragments and
   14% pull M@S cards. A migration has to treat both as their own documents, or the same visual block
   gets converted in thousands of places. [I]
6. **Authoring is inconsistent.** The same section style appears with spaces in one place and hyphens
   in another, and a third of variant words appear only once. A migration needs a normalization pass
   and a rule for what happens to unknown words: drop them or flag them. [E]
7. **Do the full count from the source, with permission.** Every number here comes from a 393-page
   public sample and the public sitemaps. A permissioned run over the authoring source would replace the
   ranges with exact counts. That covers fragments, noindex pages, every variant, and C1 versus C2
   through the `foundation` metadata. [E for the limitation]

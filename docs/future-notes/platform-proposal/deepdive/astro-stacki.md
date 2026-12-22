# The adobe.com homepage on Astro + Stacki, measured against Milo

Read 2026-12-18. Prototype: `experiments/astro-stacki/` (README there). Raw lab data:
`deepdive/astro-stacki-lab.json` and `experiments/astro-stacki/bench/results/lab.json`.
Tags: **[E]** evidenced here (run, measured or seen), **[I]** inferred.

## TL;DR

- **It works, with acom's own block code.** The homepage test content rebuilt as a static Astro 7.5.1
  site renders the same page as Milo + acom blocks: same page height at 1440 and 390, 5.2% and 2.1%
  of pixels differ (moving media, Milo's scroll motion not ported). [E]
- **In the lab, Astro static shipped 86% less JS and loaded the hero sooner on a slowed phone.** JS
  15.5 KB gzip in 4 files against 114 KB in 26 (Milo) and 110 KB in 25 (Milo + acom). Phone LCP
  median 872 ms against 1,544 (Milo) and 1,444 (Milo + acom), 20 loads each. Desktop LCP is the
  same in all three (52 to 56 ms). CLS 0 and TBT 0 in all arms. [E]
- **Stacki works as a form editor for flat content, not as a page editor for this kind of site.**
  Studio 1.4.32 installed into the project; an author can edit a category card's fields in a form
  and see it on the canvas. Nested block data (every other block) does not show in its forms, and
  on the canvas a data-driven block is one opaque node. It needed two changes to run at all. [E]
- **Scale is where the static model breaks for adobe.com.** 10,000 pages build in 13 s, but any
  edit rebuilds every page (14.7 s for one changed entry). Through Astro's content layer, 50,000
  pages took 100 s and 29 GB of memory, and 100,000 failed ("Map maximum size exceeded"). [E]
- **Missing for adobe.com:** localization (Milo placeholders already show as `{{premiere}}`),
  MEP personalization, M@S commerce, per-page preview and publish, incremental builds. Each is a
  runtime or service layer Astro does not bring. [E] for the placeholder, [I] for the rest.

## 1. Setup

### What was built [E]

| Piece | What |
|---|---|
| Content | `scripts/extract-content.mjs` parses the authored rows of acom's Milo harness pages (`acom/harness/milo/ours.html`, `category-router.html`, `whats-new.html`, `news.html`, `products.html`, `social-proof.html`, read only) into typed JSON: 13 section entries with 23 typed blocks (`src/content/home/`), plus the category router's 5 cards as their own flat collection (`src/content/category-cards/`). Zod schemas in `src/content.config.ts`. Same text, links and media paths. |
| Static blocks, no JS | Headings (rich-content), the Products hero, News, 9 product cards: Astro templates that write the decorated markup acom's block JS would write. |
| Interactive blocks, islands | Hero router marquee, category router, What's New cards, testimonial carousel: Astro writes the authored rows, and acom's own block JS (`acom/milo/blocks/*`, unchanged) decorates them. The hero is bundled and runs at once (`client:load`); the others load when near the viewport (`client:visible`). Hidden until decorated, as Milo hides the body. |
| Sections | Milo's section-metadata done at build time: style words to classes, background to a `.section-background` layer. |
| CSS | The same files the Milo page loads (Milo C2 `styles.css`, section and video sheets, 7 acom block sheets), bundled by Vite into one file. |
| Media | The local fixtures, copied to `public/` at the same paths. |

The reused acom and Milo files are copied into `src/vendor/` (gitignored) by `npm run sync`.
They started as imports across the repo; Stacki forced the copy (section 4).

### The three arms [E]

All three pages carry the same content, in the order of the live homepage: hero, category router,
What's New, News, Products, Social Proof. One local server (`bench/serve.mjs`) serves all three,
uncompressed and `no-store`, the way acom's harness server does.

| Arm | Page | How it was made |
|---|---|---|
| Milo | `/home-milo.html` | `bench/compose.mjs` joins the `*-milo.html` harness pages: Milo's own blocks, Milo's loader |
| Milo + acom | `/home-ours.html` | Joins the drop-in harness pages: acom blocks under Milo's names, Milo's loader |
| Astro | `/astro/` | `astro build`, static output |

The two Milo pages are composed from acom's per-block harness pages because there is no single
homepage test page; `ours.html` holds only the hero. The filler "screen of space" sections were
dropped.

### Versions [E]

Node 24.22.1 · astro 7.5.1 (npm latest that day 7.5.2) · Stacki Studio 1.4.32 via
`npm create stacki@latest -- --yes` (create-stacki on npm) · Stacki desktop app 1.0.12 not
installed (it is a GUI app; Studio is the same editor in the browser) · Playwright from the repo
root · Milo from `context/milo` (submodule, read only).

## 2. Lab results

Settings are acom's scorecard settings (`acom/scorecard/lcp-breakdown.mjs`,
`merch-card-swap.mjs`): phone 390 x 844 at DPR 3, 4x CPU, 150 ms latency, 4 Mbps down, 1.5 up;
desktop 1440 x 900, no throttling. 20 loads per arm per device, interleaved across arms. Each load
runs to the load event plus 3 s. Requests to other hosts (Typekit, Adobe Launch, Milo's federal
placeholders, the privacy script) were blocked in every arm, so only local files count; the Milo
arms tried 5 to 9 of them per load, and a real page would make them. Headless Chromium. These are
lab numbers on one machine. They compare the arms with each other; they are not field data. [E]

### Speed (median of 20; p75 in brackets) [E]

| | Milo | Milo + acom | Astro static |
|---|---|---|---|
| Phone LCP | 1,544 ms (1,544) | 1,444 ms (1,448) | 872 ms (876) |
| Phone FCP | 1,544 ms | 1,444 ms | 872 ms |
| Phone CLS | 0 | 0 | 0 |
| Phone TBT | 0 ms | 0 ms | 0 ms |
| Desktop LCP | 56 ms (56) | 52 ms (52) | 52 ms (52) |
| Desktop FCP | 56 ms | 52 ms | 28 ms |
| Desktop CLS | 0 | 0 | 0 |
| Desktop TBT | 0 ms | 0 ms | 0 ms |

The LCP element is the hero title in every arm. Phone LCP ranges across 20 loads: Milo
1,536–1,560, Milo + acom 1,432–1,452, Astro 868–912. TBT is 0 because no task went over 50 ms on
this machine, even at 4x; it does not say the pages do no work.

### Weight and requests [E]

Gzip sizes of every file the page loads after scrolling to the end, so lazy blocks and islands are
counted. Media are counted in requests only.

| | Milo | Milo + acom | Astro static |
|---|---|---|---|
| HTML | 5.8 KB | 5.8 KB | 6.2 KB |
| CSS | 33.8 KB in 12 files | 34.8 KB in 12 files | 23.1 KB in 1 file |
| JS | 113.9 KB in 26 files | 109.6 KB in 25 files | 15.5 KB in 4 files |
| Requests, whole page | 74 | 73 | 38 |
| Code requests (HTML, CSS, JS), whole page | 42 | 41 | 6 |
| Requests before any scrolling, phone | 40 | 44 | 7 |
| Requests to other hosts (blocked) | 9 | 5 | 0 |

Where Milo's JS goes: the loader (`utils.js` 35.5 KB), `decorate.js`, martech, Lenis, RUM,
placeholders, accessibility and notification helpers, and each block. The Astro page has only the
four interactive blocks' code: a 7.9 KB entry file (the island loader plus the hero), then 2.2,
2.5 and 2.9 KB for the category router, What's New and the testimonials. The Astro CSS file is 138 KB raw, all of it
render-blocking, against 66 KB for Milo's first sheet; it still painted first, because nothing
waits for JS before the first paint. [E]

### What changed the Astro number, and why the first figures were worse [E]

- **First full run: Astro phone LCP 1,336 ms** (20 loads). The What's New videos were written as
  `<video poster>` in static HTML; browsers fetch a poster at once, so 2.6 MB of PNG competed with
  the CSS on the slow connection. Milo creates those videos with JS later, so it never pays this.
  Fixed by writing the poster as a lazy `<picture>` beside the video. Final run: 872 ms.
- **Hero as a `client:visible` island** (3-load smoke test only): 1,572 ms, slower than Milo + acom,
  because the hero's code waited for a second request. Bundling the hero into the entry script
  (`client:load`) brought it to 1,340, then to 872 with the poster fix.

Lesson: a static build is only as fast as its first-screen discipline; the gain is real but it
came from fixing two mistakes a team would also make. [E]

### Visual match [E]

Same page height in both: 6,122 px at 1440, 9,387 px at 390. Pixels that differ, full page: 5.2%
at 1440, 2.1% at 390, all between the hero's bottom and the testimonials (video frames, progress
bars, carousel timing, and Milo's scroll motion, which the Astro page does not run). [E] for the
numbers; [I] that motion explains most of it.

## 3. Redesign drill

Both systems were changed for real, built, and checked in a browser. Times are build times on this
machine, not people's time.

### (a) A design token site-wide: card corner radius 16 → 4 px, solid button black → red [E]

| | Milo + acom | Astro static |
|---|---|---|
| Files a person edits | 1: `acom/tokens/theme.json` (two entries; done in a scratch worktree, then removed) | 1: `src/styles/overrides.css` (3 lines). Or, if the site took acom's tokens as a package, the same `theme.json` change, then a package bump |
| Build | `build-tokens` + `build-blocks`: 0.24 s | `astro build`: 1.6 s for this page; 13–15 s at 10,000 pages; 100 s at 50,000 |
| Files the build changes | 16: 3 that ship (`acom-shared.css`, `acom-router-marquee.css`, `tokens.css`) and 13 reports | Every HTML page (the CSS file's hash changes) and the CSS |
| To go live | Export the 3 files into Milo's repo; every page has it on its next view. No page rebuilt | Redeploy the whole site |
| Content changed | None | None |
| Result | Computed in the browser: card, What's New and product-card radius 4 px; `--s2-neutral-background-color-default` #eb1000 | Same values |

In both, the section corners (`rounded-corners-top/bottom`, 32 px) did not change: they use Milo's
S2A token (`--s2a-border-radius-22`), which neither the acom theme nor the Astro override reached.
Changing those is an S2A token release synced into Milo, in both systems, because the Astro page
reuses Milo's CSS. The red button does not show on this page: its solid buttons sit on dark
backgrounds with a static-white treatment. The token value was checked in computed style. [E]

### (b) One block's layout: the product grid from three across to four across [E]

The category router is an elastic carousel, not a column grid, so the Products grid was used
instead (its section style says "three-up").

| | Milo + acom | Astro static |
|---|---|---|
| Where the layout is decided | The authored section metadata: a content cell, "three-up, container, dark…" | The same word, now in `09-products.json` |
| Change | One word in the document, on every page that has the grid | One word in one JSON entry per page; or a rule in the Section component to change every page at once |
| Code changed | None | None |
| Build / publish | Preview and publish the document | `astro build` 1.25 s here, then redeploy |
| Result | 4 columns of 292 px | 4 columns of 292 px |

In both systems this layout is a content decision, so it is a content change. The difference: in
Astro, a developer can also move that decision into code for every page at once; in Milo, CSS
in the block would override what authors wrote. [E] for both changes; [I] for the alternative.

Found while doing it: the Astro page shows the product card text "Illustrator, {{premiere}}, and
Acrobat Pro". Milo resolves `{{…}}` from its placeholders dictionary (localized strings) at run
time; the Astro build has no such step. [E]

## 4. Stacki

### Installing [E]

- Stacki is a desktop app (1.0.12) and an npm installer, `create-stacki`, that adds "Stacki
  Studio" (the same editor, in the browser) to an existing Astro project. MIT licensed.
- `npm create stacki@latest -- --yes` installed Studio 1.4.32 into `studio/` in 23 s: 754 MB on
  disk (573 MB of its own `node_modules`, 102 MB built). Stacki says to commit `studio/`; here it
  is gitignored. Studio says it is tested with Astro 7.3.8; it ran on 7.5.1.
- `npm --prefix studio run dev` serves the editor at `localhost:4350/studio`.

### Two changes the project needed before Studio worked [E]

1. **Base path ignored.** The site was built under `base: '/astro'` (for the bench). Studio's
   preview always opens `/`, so it showed "The page loaded, but its editor script has not
   answered." Fixed by making the base an environment variable (default `/`).
2. **Imports out of the project broke.** Studio edits a copy of the project
   (`studio/.studio/workspace`), so imports that climb out to `acom/` and `context/milo/` failed
   ("Could not import ../../../../context/milo/libs/c2/styles/styles.css"). Fixed by copying the
   reused files into `src/vendor/`. On a real project they would come from an npm package. [I]

### What an author sees (screenshots in `deepdive/stacki/`) [E]

| Screenshot | What it shows |
|---|---|
| `02-canvas.png` | The live page on Stacki's canvas, hero decorated by acom's island, the navigator showing `Page > sections.map` |
| `04-collections-list.png` | Collections read from `content.config.ts`: Home (13), Category cards (5), Synthetic (0) |
| `05-category-cards.png` | The category router's 5 cards as a list |
| `06-card-form.png` | One card as a form generated from the Zod schema: Slug, Order (number), Icon, Eyebrow, Title, Body, Href, Poster, Poster label, Video (text fields) |
| `12-canvas-category-router-edited.png` | After typing a new title in the form: saved to the JSON in about 0.3 s, formatting kept, and the canvas shows "Create with the best tools, edited in Stacki." |
| `08-home-news-entry.png` | A Home section entry: only Slug, Order and Style (a list) appear. Background and the blocks, with all their text, are not in the form at all |
| `10-canvas-news-title.png`, `13-canvas-category-card-click.png` | Clicking News or a category card on the canvas selects one node, `B block={b}`: no text to edit in place, only a `block = {b}` attribute |

What this means:

- **The block made editable is the one shaped for Stacki:** flat fields, one file per card. That
  is the price of entry: Stacki documents string, number, boolean, date, enum, list of strings,
  reference and image fields, and nested lists of objects did not show up. [E]
- **Images are text fields** unless the schema uses Astro's `image()` helper; the poster here is a
  string, so the author types a path. [E]
- **The canvas edits literal markup, not data.** Every block on this page is rendered from data in
  a loop, and the interactive ones are rebuilt by JS after render, so the canvas cannot reach their
  text. Stacki's documented route for this is the form, not the canvas. [E]
- **Edits go to a draft copy** in standalone Studio; publishing is a Git commit to GitHub and a
  deploy to Cloudflare, with GitHub sign-in. Not set up here. [E] from Studio's own docs and output.

## 5. What the Astro route needs at adobe.com scale

### Build time, measured [E]

Synthetic pages (`scripts/gen-synthetic.mjs`): each is a typed page with four sections (hero,
heading, news, product grid; about half the homepage's blocks) and its own text, rendered by the
same components. One machine, Apple silicon laptop.

| Pages | Route | Wall time | Peak memory | Note |
|---|---|---|---|---|
| 1,000 | content collection | 2.5 s | | |
| 5,000 | content collection | 6.6 s | | |
| 10,000 | content collection | 13.0 s | | cold |
| 10,000 | content collection | 13.2 s | | again, nothing changed |
| 10,000 | content collection | 14.7 s | | one entry changed: all 10,000 pages re-rendered |
| 50,000 | content collection | 99.9 s | 29 GB | 7.7x the time for 5x the pages |
| 100,000 | content collection | failed after 25 s | 7.7 GB | `RangeError: Map maximum size exceeded` in Astro's content store |
| 100,000 | JSON read in `getStaticPaths`, no content layer | 68 s | 3.6 GB | 100,000 pages written |

Output is about 20 KB of HTML per page (10,000 pages: 264 MB with 59 MB of media). [E]

What follows [I]: a full adobe.com (pages times locales, full-length pages) is a several-minute
build per change on one machine, more in CI; Astro's content layer, the part Stacki reads, does
not reach 100,000 entries as tested; and there is no incremental static build, so a token change,
a shared-component fix or one author's edit all rebuild and redeploy everything. The way out is
rendering on demand (server or edge, with caching), which gives up the "static" in this arm's
numbers.

### Gaps, against what Milo does today [I unless marked]

| Need | Milo today | Astro + Stacki |
|---|---|---|
| Localization | Locales from config, geo routing, placeholders dictionary resolved at run time, federated fragments | Astro has i18n routing; content per locale, translation workflow and placeholders are to build. Placeholders already fail on this page [E] |
| Personalization (MEP) | Manifests swap, insert or remove blocks per visitor at run time | Static HTML is the same for everyone; needs an edge or client layer that rewrites the page, which brings back the JS the static build removed |
| M@S commerce | Merch cards and prices from M@S and WCS at run time | Possible as islands (acom's merch-card block exists); prices stay client-side; checkout links and offer logic to wire |
| Preview and publish | Per page, seconds, from the authoring tool | Per commit, build plus deploy (seconds at 1 page, minutes at scale); Stacki's drafts and Publish go through GitHub and Cloudflare |
| Incremental builds | None needed: pages are documents, code is fetched at run time | Not available for static output [E: one edit re-rendered 10,000 pages] |
| Authoring | Word, Google Docs, Document Authoring; tables are the block model | Stacki forms for flat collections; nested blocks need a CMS (Sanity, Storyblok) or code edits |
| Shared nav, footer, fragments | Fetched at run time, federated across sites | Build-time components; a nav change rebuilds every site |
| Analytics, RUM, consent | Built into Milo's loader | To add |

## 6. Honest limits

- **One machine, one run of 20 loads per arm.** Medians were tight (phone LCP spread under 50 ms
  per arm), but nothing was repeated on another machine or in CI. [E]
- **Fonts did not load in any arm** (Typekit blocked), so text paints in fallback fonts everywhere.
  Real pages wait on fonts. [E]
- **Other hosts blocked.** Milo's real page also loads Launch (175 KB), Typekit and federal
  placeholders; Astro would need its own analytics and consent. The comparison is code we own. [E]
- **The Astro page does less.** No Milo scroll motion (parallax, Lenis smooth scroll), no RUM, no
  martech, no placeholders, no MEP. Some of Milo's JS bytes are those features. [E]
- **Images are the same files, unoptimized,** in all arms; Astro's image pipeline was not used. [E]
- **The page is a composition** of acom's per-block harness pages, not the live homepage document.
  Desktop numbers sit at the timing floor (about 50 ms) and say nothing beyond "no difference". [E]
- **The static blocks are template ports** of acom's block JS: two copies of the same markup to
  keep in step. A real migration would split each block into render (server) and behavior
  (client), which acom's blocks are not built for today: they are decorate-only. [E] for the shape,
  [I] for the cost.
- **Stacki was driven headless by script,** not used by an author; screenshots show what is on the
  screen, not how it feels to use. [E]

## Files

- Prototype: `/Users/mhuntsberry/Desktop/consonant-2/experiments/astro-stacki/` (README.md)
- Lab data: `deepdive/astro-stacki-lab.json`
- Screenshots: `deepdive/stacki/*.png`, drills `deepdive/drill-a-*.png`, `drill-b-*.png`,
  token diff `deepdive/drill-a-milo-theme.diff`

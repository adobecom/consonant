# Profile: acom (adobe.com on Spectrum 2)

The worked example. The router marquee (hero) and the category router were rebuilt with it,
2026-12-01 to 12-05; their work logs show every stage in practice.

## System
- **What we build on:** Spectrum 2 web components as Adobe ships them, pinned in `acom/source/s2/`
  (read only), plus a thin adobe.com layer. Start at `acom/README.md`.
- **Token namespace and tiers:** `--acom-*` over `--s2-*`; every token has a tier (primitive,
  semantic, component) read from Spectrum's files (`acom/tokens/`, `scripts/token-tiers.mjs`).
- **Block code:** `acom/src/blocks/<slug>/<slug>.{js,css}` (hand-written), fixtures beside it.
- **Judgment:** `acom/contracts/acom/<slug>/<slug>.defs.json` (pieces, layout, motion, a11y,
  performance budget, drift, decisions). Atoms and card/row layers: `acom/contracts/acom/<atom>/` (product-lockup, button, category-card…).
- **Generated, never edited:** `acom/milo/` (what a Milo page loads), `acom/generated/`,
  `*.contract.json`.
- **Build:** `cd acom && npm run build` (or `node scripts/build-blocks.mjs` for blocks). Refuses JS
  over Milo's file, a token in the wrong tier or defined twice, a rule in both the shared sheet and
  a block. The shared sheet ships inside the first block's CSS (`milo["carries-shared-sheet"]` in
  the hero's defs); every block loads `/styles/acom-shared.css` once if it's missing.

## Design (the target)
- **Source:** Home — A.com `fMKQndDRSNu4yTjDYyiQoN`, page "Home — Final" (8450:13352).
- **How it's read:** REST API with `FIGMA_ACCESS_TOKEN` from the repo's `.env`
  (`scripts/read-figma-<slug>.mjs`, `scripts/read-figma-type.mjs`). Writes
  `contracts/acom/<slug>/<slug>.figma.evidence.json`.
- **Widths:** 1920 / 1440 / 1024 / 375.

## Reference implementation (the bar)
- **What it is:** Milo's own block on the live homepage (c2 foundation), e.g. `router-marquee`,
  `elastic-carousel` + `rich-content`.
- **Where it ships:** https://www.adobe.com/ — headed Chrome only (headless is refused).
  Measurement beacons are blocked in every script.
- **Source, read only:** `context/milo/libs/c2/blocks/<name>/` (git submodule).
- **Budget:** Milo's block JS and CSS as shipped, comments stripped, gzip -9, in the defs
  `performance.budget` with `measured-from`.

## Harness
- **Test pages:** `acom/harness/milo/<page>.html` (ours) and `<page>-milo.html` (Milo's block), same
  content, Milo's real loader; author the live section metadata (backgrounds, spacing) too.
- **Serve:** `cd acom && npm run serve:milo`. Scorecard pages: `PAGES` / `CR_PAGES` in `scorecard/lib.mjs`.
- **Story:** `apps/storybook/stories/dotcom/<Name>.stories.js`, title `adobe.com/Blocks/<Name>`
  (atoms and molecules: `adobe.com/Atoms/<Name>`; pages: `adobe.com/Pages/<Name>`, file
  `<Name>.page.stories.js`), Storybook on 6006. Content is the live fragment
  (`fixtures/live-fragment.plain.html`). Every built atom, molecule and block gets a story of its
  own, with `parameters.contract: 'acom.<slug>'` in its default export; `scripts/check-stories.mjs`
  (in `check:fast`) refuses one without. Pieces built before the rule are its WAITING list (C2-48).

## Scripts per stage
From the third block on (2026-12-06), evidence scripts take `--slug` and read
`acom/scripts/blocks.mjs` (fragment URL, Figma frames per width, Milo selectors): add the block
there first. `fetch-block-fragment.mjs`, `read-figma-block.mjs`, `read-milo-block.mjs`,
`record-milo-block.mjs`. Overlay scripts for What's New (`overlay-whats-new.mjs`,
`overlay-whats-new-milo.mjs`, `check-whats-new-storybook.mjs`) are the newest to copy; motion and
speed are still the category router's. News (2026-12-08) is the smallest full set to copy for a
block with no section heading (`blocks.mjs` falls back to the block's own section): `overlay-news.mjs`
(design, plus a links-line-up check), `check-news-motion.mjs` (compares at the same point of each
row's own entry, not the same scroll, when the rows differ in height), `news.test.mjs`, its
`check-a11y.mjs` entry, and a `live-swap.mjs` arm without the block (`ours-nonews`) for its own cost.

### The category router's (copy for a new block)
| Stage | Script or command | Notes |
|---|---|---|
| evidence | `scripts/read-milo-category-router.mjs`, `scripts/record-milo-category-router.mjs`, `scripts/read-figma-category-router.mjs`, `scripts/read-figma-type.mjs`, `scripts/fetch-category-router-posters.mjs` | Milo layout + scroll recording; design evidence; real media (gitignored) |
| teardown | `npm run check:composition` (`scripts/composition.mjs`), `npm run derive:contracts` | base library first: `contracts/s2/`; models: `category-card`, `category-card-row`, `whats-new-card` |
| build | `npm run build`, `node --test scripts/<slug>.test.mjs`, `npm test`, `scripts/pieces.mjs`, `scripts/decisions.mjs`, `npm run derive:contracts`, `npm run check:coverage`; add the block's floor and must-keep assertions to `scripts/check-a11y.mjs` (`npm run check:a11y -- --slug=<slug>`) | atoms first (`scripts/own-atom.mjs` for a part S2 lacks). Figma rebuild: `scripts/shoot-whats-new-media.mjs` (pictures per width), `scripts/measure-whats-new-code.mjs` (code boxes to compare); components go in "acom — S2 wrappers" (16612:198389), frames in a section on the board page |
| overlay | `scripts/overlay-category-router.mjs` (design), `scripts/overlay-category-router-milo.mjs` (live Milo), `npm run check:category-router-storybook`, `npm run check:storybook` | Figma overlay: design · ours at 50% · ours, per width |
| motion | `scripts/record-milo-category-router.mjs`, `npm run check:category-router-motion`, `npm run check:motion` (Figma keyframes + video + code), `scripts/figma-motion-evidence.mjs`, `scripts/figma-motion-keyframes.mjs` | |
| speed | `scripts/measure-block.mjs --slug=<slug> [--no-video]`, `scorecard/checks/<slug>-performance.mjs`, `npm run scorecard`, `node scorecard/live-swap.mjs --check` then `--loads=60 --only=desktop|phone --arms=milo,ours`, `node scorecard/ledger.mjs` | the `scorecard` skill runs the routine |
| board | figma-console `figma_execute` + `figma_capture_screenshot` | |
| every gate | `npm run check:all` (every check; Storybook ones when it runs on 6006), `npm run check:fast` (no browser, seconds) | a failure anywhere stops the gate, not only the block's own |

## Board
- **Where:** file `BbK14RqKK7Cz1NoXl8AVnj` ("s2a x s2 x forge x milo"), page "↳ Homepage rebuild"
  (16660:210055). Open the s2a-toolkit plugin first (it is the figma-console bridge).
- **Templates to clone:** sub-chapter header `16741:202492`; note card `16682:10128` (eyebrow,
  title, body, labeled blocks); "Play me" pill `16680:218287`; speed card `16828:5674` and
  decisions card `16828:5704` (chapter 8, the category router, is the most recent example).

## Records
- **Work log:** `acom/contracts/acom/<slug>/WORKLOG.md`, numbered entries.
- **Speed findings:** `acom/scorecard/FINDINGS.md`, newest first.
- **Status:** `acom/STATUS.md`; Storybook changes also `apps/storybook/STATUS.md`.
- **Handoff:** the `handoff` skill (`context/HANDOFF.md`).

## People
- **Owner:** Matt (design infrastructure), signs off each stage.
- **Design questions:** the homepage design team; layout changes need Will's sign-off.
- **Platform / Spectrum questions:** through Mariah, who stays on every Spectrum-team message.

## Team rules
- American English. Figma comments untagged. Never brand red on doc surfaces.
- Any Figma component edit stamps its `s2a:meta` version in the same turn.
- Commit trailer per the session's attribution; leave `token-pipeline.png` and the `context/milo`
  submodule out of commits.

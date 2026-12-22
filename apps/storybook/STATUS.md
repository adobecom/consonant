# Storybook (apps/storybook): status

- 2026-12-15 (later): `Pages/CC Pro plans` replaced by `Pages/Plans pages` (CC Pro plans and Pricing as
  live, dashed boxes for sections not rebuilt; C2-49). New `acom/scripts/check-sheet-order.mjs`.
- 2026-12-15: new adobe.com stories: Blocks/Merch card, Atoms/Filter pill, Atoms/Search field,
  Pages/CC Pro plans (the Pricing bar over our cards). Each adobe.com story file now names its
  contract (`parameters.contract`); `acom/scripts/check-stories.mjs` refuses a built piece without
  a story; 15 older pieces wait (C2-48). `check:storybook` 42 of 42.
- 2026-12-08: the category router story renders the heading as our rich-content in its own
  section, with Milo's page styles (as What's New's), matching the test page 46 of 46.
  `check:storybook` measured a 0px stylesheet as the block and refused What's New and Social Proof
  since 2026-12-07; fixed. Remaining refusal: the category router's live story (no local media).

## What it is

The catalogue of every component and variant. `Generated/` holds our
components, rendered from their contracts. `Spectrum/` mounts Adobe's real
`<swc-*>` elements from stories the contracts generate, plus a "design only"
group per component for variants the design file has and the code cannot
show. The design overlay and the visual parity eval run here.

## Run and deploy

```
npm run storybook            dev server on 6006 (start from a terminal, not an agent)
npm run storybook:build      storybook-static; deployed to GitHub Pages by CI
npm run specs:render -- --all          regenerate Generated/
npm run specs:render:spectrum          regenerate Spectrum/
```

Config is at the repo root: `.storybook/main.js` (static dirs for fonts,
goldens and `acom/source/s2/assets`; Vite aliases that resolve
`@adobe/spectrum-wc/...` into `acom/source/s2/node_modules`),
`.storybook/preview.js` (tokens, fonts, the Theme toolbar, the design overlay).

## Now

- **2026-12-14: `adobe.com/Blocks/Pricing filter bar`** (1440, 1280, 1024, 375; each sets its viewport,
  since the bar's layout follows the window) from what the live page hands the bar
  (`acom/src/blocks/pricing/fixtures/live-bar.json`). `acom/scripts/check-storybook.mjs` now skips
  controls hidden from assistive tech on purpose (`aria-hidden`, out of the tab order), as axe does.
  Later the same day (overlays): the story checks each group's default and labels the trigger "All Filters (2)"
  as Milo does, so it draws the bar exactly as the live page (`acom/scripts/check-pricing-storybook.mjs`,
  `npm run check:pricing-storybook`, in `check:all`). Check: 29 of 29 pass (the Homepage refusal is gone).

- **2026-12-08: `adobe.com/Blocks/News`** (Live adobe.com, Phone) from the live fragment: section
  metadata to classes, the icon link to a picture (local Experience Cloud icon), link names split as
  Milo's loader does. On the homepage story after Social Proof (`renderNews({ tag: 'div' })`);
  the News placeholder is gone, Products is the last one.
- **2026-12-08: `adobe.com/Blocks/Social Proof`** (Content only, Live adobe.com, Phone). The story
  builds each slide's `.section-background` as Milo's loader does, then runs our carousel. It
  reuses What's New's scoped Milo stylesheet through a new `miloStyle` export (excluded from
  stories). Matches the Milo test page box for box at 1440, 1024 and 390. Local pictures from
  `acom/src/blocks/social-proof/fixtures/media` (gitignored), adobe.com otherwise.

- **2026-12-04: the category router's live stories prefer a local copy of the media**
  (`acom/src/blocks/category-router/fixtures/media/`, gitignored; `node scripts/fetch-category-router-posters.mjs`
  in acom), falling back to adobe.com as before. Not fetched yet, so check:storybook still refuses
  the Live adobe.com and Homepage stories. New `npm run check:category-router-storybook` (acom):
  the story draws the block as the Milo test page does (45/46; Milo's section bottom spacing is
  the known difference).

- **2026-12-04: the homepage page's hero carries Milo's `parallax-move-up-fast` style**, so it
  pins and rolls under the white panel (rule in `acom/src/page/panel.css`). The panel now pads its
  first section (128 desktop, 80 below 1280), so the category router's heading has room above it.

- **2026-12-04: the category router opens the page panel.** Its section carries
  `rounded-corners-top`; the story imports `acom/src/page/panel.css` and, alone, renders a dark
  hero stand-in above so the 32px (16 on phones) corners show. Same on the homepage page story.

- **2026-12-04:** the category router story and the homepage page now show the section heading
  (ours: heading-2 + body-lg), moved from the fragment's rich-content into the block's first row.
  The homepage's heading slot is gone. `check:storybook` refuses the two live stories only because
  its headless browser can't load adobe.com's pictures.

- **2026-12-07, evening: What's New on the homepage story** (under the category router, Milo's three
  sections with our code). Token audit fixes: `import.meta.glob` takes an array of plain globs (a
  `{mp4,png}` brace glob reads as CSS to `audit-tokens.mjs`, and broke `storybook:build` since
  c875d976); a CSS-looking template literal is joined from parts. `npm run storybook:build` passes.
- **2026-12-07, later: What's New's story is the drop-in** (C2-6): Milo's three sections (rich-content
  heading, featured base-card, three-up base-cards) with our rich-content and cards, under Milo's own
  c2 stylesheet scoped to the story's `<main>` (`@scope`; @font-face, @property and @keyframes lifted
  out). Matches the test page 115/115 at four widths. Gotcha: Vite rewrites
  `new URL(\`…${x}…\`, import.meta.url)` into a glob and 404s the module; build such URLs from
  `import.meta.url` as a string.
- **2026-12-07: What's New's story draws the block as the Milo test page does** (115 of 115 at four
  widths, resting and hovered; `node scripts/check-whats-new-storybook.mjs` in acom, Storybook on 6006).

- **2026-12-06: adobe.com/Blocks/What's New** (content only, live adobe.com, phone), from the live
  fragment, authored as one block. Uses the local media copy when present (gitignored), adobe.com
  otherwise. Not yet on the Homepage page story.

- **2026-12-03: adobe.com/Blocks/Category router** (content only, live adobe.com, phone), from the
  live fragment fixture. The cards are on adobe.com/Pages/Homepage under the hero; the heading above
  them is a slot (stays Milo's rich-content, proposed). The live story needs a real browser
  (adobe.com refuses headless ones).

- 2026-12-03 (uncommitted): adobe.com leads the sidebar (Pages, Blocks, Atoms, in `.storybook/preview.js`).
  Router marquee stories: "Content only" (live copy over a flat placeholder) and "Live adobe.com"
  (+ phone), with a `media` none/live control. Live assets come from the committed
  `acom/src/blocks/router-marquee/fixtures/live-homepage.json` (copy plus each asset's adobe.com
  address, written by `npm run fetch:media`): local copies when fetched, otherwise loaded from
  adobe.com, so the PR preview should show the real hero. Not yet seen in a hosted build.
  New `adobe.com/Pages/Homepage` (`stories/dotcom/Homepage.page.stories.js`): the live hero, then a
  dashed slot per section not built yet, in page order. The old S2A homepage is now
  "S2A pages (previous)/Homepage", sorted last; nothing deleted.
- The dev server had been running since before the Storybook upgrade from main and failed with a
  missing chunk; restarted. Restart it after any `npm install` that touches Storybook.

- 2026-11-30: new section `adobe.com/Atoms` (`stories/dotcom/`): the Milo atoms
  from `acom/generated/atoms/` with adobe.com's looks, beside Spectrum's
  own element under `Spectrum/`. serve and build in `project.json` now run
  `acom/scripts/build-tokens.mjs` and `build-atoms.mjs` first.
  Also generated `Spectrum/ActionButton` and `Spectrum/ProgressBar` (Adobe's own
  elements) with `render.mjs --system=spectrum --target=upstream`. Gotcha:
  `--target=lit` for a spectrum slug writes into `stories/generated/` and breaks
  Storybook with an unresolved `./assets/spectrum-icons.js` import; use
  `--target=upstream`. New story files need a server restart to show up.

## Open threads

- 2026-11-30: new story `adobe.com/Blocks/Router marquee` (`stories/dotcom/RouterMarquee.stories.js`), importing the built block from `acom/generated/`. Written, not yet opened in Storybook. Its card icons load from adobe.com.
- 2026-12-01 (later): the router marquee story's body copy now comes from the fetched `bodyHtml` (paragraphs, links, struck-through prices; no hidden or screen-reader-only text), so it reads like live adobe.com. Rerun `npm run fetch:media` in `acom` to refresh it. The title draws in Adobe Clean Display through the block's new `--acom-display-font-family`.
- 2026-12-01: the router marquee stories show the live adobe.com hero (copy, tiles, videos) when `npm run fetch:media` has been run in `acom`. (Superseded 2026-12-03: the committed snapshot now gives CI and the preview the live copy, with assets from adobe.com.) The Phone story really renders at 390 now (viewport set through globals). The older `Organisms/RouterMarquee` and this block shared Milo's `rm-` class names and the older stylesheet broke the new story; the block's classes are now `acom-rm-*`. `npm run check:storybook` in `acom` loads every adobe.com story inside the full Storybook and refuses collisions, failed assets, unnamed controls and empty labels.

- A shipped element's hover cannot be forced (no `data-state` seam), so the
  Spectrum button matrix's Hover column equals Default until the parity run's
  behaviour pass hovers it.
- Spectrum WC loads its own Lit alongside Storybook's: a console warning, no
  effect seen.
- The OS kills the dev server when memory is low; it happened four times in
  one session when an agent started it in the background.

## Decisions

- 2026-12-03: adobe.com comes first in the sidebar; the old S2A homepage keeps its stories but
  sorts last (owner: the new homepage gets pieced together under adobe.com/Pages).
- 2026-12-03: hosted stories load the hero's images and videos from adobe.com rather than
  committing 17 MB of Adobe marketing assets.

- 2026-10-28: Storybook is the one place a component is drawn. The Contract
  Book shows Storybook's frame rather than rendering anything itself.
- 2026-10-28: Spectrum stories import the registering module
  (`components/<x>/swc-<x>.js`); `components/<x>` alone exports the class and
  defines no element.
- 2026-10-28: Slotted workflow glyphs go through `<swc-icon>`, which is what
  colours them; a bare `<svg>` painted #222 on every background.
- 2026-10-29: Every Spectrum story has a `ground` control (canvas | layer). A
  story whose variant paints in the canvas colour is placed on the layer
  automatically.

- **2026-12-01:** `adobe.com/Blocks/Router marquee` gained the story "Proposed: controls stay in one row" (arg `stack: false`), the proposal sent to Chip and Mariah (`d-controls-fit`). Remove it once they decide.

- 2026-12-02: adobe.com atom stories (`stories/dotcom/ProgressBar`, `ActionButton`) set props as data
  attributes (`data-size`, `data-treatment`) to match the new Milo output
  (`docs/decisions/milo-props-as-data-attributes.md`). `check:storybook` 9/9.

- 2026-12-08: the PR preview's homepage panel was see-through. Vite 8's CSS minifier (Lightning CSS) lowered every `light-dark()` into a fallback our pages never switch on, so those colors came out invalid. Fixed with `build.cssTarget` in `.storybook/main.js` (Chrome/Edge 123, Firefox 120, Safari 17.5). Dev was never affected; only built Storybook.
- 2026-12-08: builds sped up and clean up after themselves. Deleted 27 previews of merged/closed PRs from gh-pages (1.1 GB to 314 MB; Pages re-uploads the whole site each deploy, so publish was 10+ min). `pr-preview.yml` no longer waits on the S2A Studio checks (they run beside it; about 6 min saved), cancels a stale build on a newer push, and uses `npm ci` with the npm cache. New `prune-previews.yml` deletes any closed PR's preview after every main deploy and weekly.
- 2026-12-08: Social Proof is on the homepage story (after What's New), replacing its placeholder. Its story now applies the carousel section's own metadata as Milo's loader does (`style` to classes, `background: white`), which closed the see-through gaps between slides on the page.

## Piece stories (C2-48, 2026-12-17)

Every built adobe.com piece has a story (`adobe.com/Atoms/*`, `adobe.com/Molecules/*`, Rich content under Blocks): 71 adobe.com stories in all. A piece story renders its block with the block story's own renderer and copies the piece out (`stories/dotcom/piece.js`); the copy is static and drawn at rest, so hover and focus work but the block's scripts don't run on it. Dot pagination is built by its atom directly. `check-storybook` and `check-sheet-order` cover them.

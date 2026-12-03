# Storybook (apps/storybook): status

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

- Nothing in flight.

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
- 2026-12-01: the router marquee stories show the live adobe.com hero (copy, tiles, videos) when `npm run fetch:media` has been run in `acom`; the files are gitignored, so CI and the PR preview show placeholder copy. The Phone story really renders at 390 now (viewport set through globals). The older `Organisms/RouterMarquee` and this block shared Milo's `rm-` class names and the older stylesheet broke the new story; the block's classes are now `acom-rm-*`. `npm run check:storybook` in `acom` loads every adobe.com story inside the full Storybook and refuses collisions, failed assets, unnamed controls and empty labels.

- A shipped element's hover cannot be forced (no `data-state` seam), so the
  Spectrum button matrix's Hover column equals Default until the parity run's
  behaviour pass hovers it.
- Spectrum WC loads its own Lit alongside Storybook's: a console warning, no
  effect seen.
- The OS kills the dev server when memory is low; it happened four times in
  one session when an agent started it in the background.

## Decisions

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

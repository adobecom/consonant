# acom

adobe.com's design system, built on Spectrum 2. It replaces S2A for new work.
S2A is in maintenance in `packages/` and nothing here depends on it at run time.

This folder is self-contained, so it can move to its own repo in one piece.

## The idea in one paragraph

Spectrum 2 is the starting point. Where S2 has a part, we use it and add a thin
layer of our own on top: tokens we rebind, props we pin, a few overrides. Where
S2 has no part (the product lockup), we make our own. Every component has a
contract, every contract lives in `contracts/`, and every file Milo loads is
generated into `milo/` from those contracts, then checked to be no heavier than
Milo's own blocks.

## Where things live

```
acom/
  source/s2/      Spectrum 2 as Adobe ships it, pinned. Read only.
  tokens/         Our thin token layer: --acom-* over S2's tokens (theme.json, motion.json).
  contracts/      Every contract. See contracts/README.md.
    s2/<slug>/      What Spectrum 2 ships, written down (s2.button). S2 has no contracts, so we write them.
    acom/<slug>/    What adobe.com uses (acom.button extends s2.button; acom.product-lockup stands alone).
  src/blocks/     Hand-written block code (router-marquee.js and .css) and its test page.
  milo/           Generated. What a Milo page loads: styles/acom-shared.css (in the head) and blocks/acom-<slug>/. Never edit.
  generated/      Generated, not shipped: S2 renders, full atom builds, the block's dev build, reports.
  scripts/        The pipeline: build, check, measure. One job per script.
  harness/milo/   A real Milo page that loads ours and Milo's own block side by side.
  docs/           The breakdown of the homepage, and the history of the S2 contracts.
  test-assets/    Screenshots and scratch files. Gitignored.
```

The pipeline engine itself is `packages/spec-dictionary`. It knows nothing about
acom; acom calls it. When acom moves out, the engine is copied in.

## How a component gets to a Milo page

For a Milo engineer: what a page loads and the steps to make a block are in
[`docs/build-a-block.md`](docs/build-a-block.md).
The videos on the board, as text: [`docs/videos/`](docs/videos/README.md).

1. **Source.** Spectrum 2's code and tokens (`source/s2`), the acom Figma file,
   and live Milo where the design says nothing. All read, never edited.
2. **Contract.** Evidence (what tools read) plus defs (our judgment) give a
   derived contract. S2 contracts are in the golden schema
   (Southleft's ds-contracts-poc). acom defs add what that schema has no room
   for: layout, motion, performance, drift, decisions.
3. **Build.** `scripts/` turns contracts into `generated/` and `milo/`.
4. **Show.** Storybook (`adobe.com/…` and `Spectrum/…`) and the Milo harness.

## Commands

Run from `acom/`:

```
npm run build              S2 contracts, acom contracts, tokens, atoms, blocks (in that order)
npm run check:contracts    the acom contracts are fresh and pass the golden schema
npm run build:s2           S2 contracts and their renders only
npm test                   the unit tests (47)
npm run check:blocks       the accessibility floor, in a browser, at two widths
npm run check:motion       Figma, Figma's video and the code against the contract's motion
npm run check:milo-trim    the trimmed Milo CSS drops nothing a visitor can see
npm run measure:milo       ours against Milo's own block on a real Milo page
npm run check:storybook    the adobe.com stories inside the full Storybook (needs it on 6006)
npm run decisions          check drift decisions and write each block's decisions sheet
npm run pull:s2            re-vendor Spectrum 2 from @adobe/spectrum-wc
```

## Rules

- Semantic tokens only. Any literal needs a reason written beside it.
- Never edit anything in `milo/` or `generated/`. Change the contract and rebuild.
- Never edit `source/s2`. Pull it again instead.
- The final design wins where it speaks; live Milo where it is silent.
- A block is never heavier than Milo's own (the build refuses it).

Status and open threads: `STATUS.md`. The plan behind this layout:
`docs/future-notes/acom-architecture-plan.md` at the repo root.

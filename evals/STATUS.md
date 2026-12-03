# Evals and gate (evals/): status

## What it is

The checks that say whether a contract is trustworthy. The gate
(`evals/gate.mjs`) runs schema, schema lock, defs, composition, tokens, Figma,
freshness, grid and eval checks over every spec. The visual evals
(`evals/visual/`) shoot Storybook with Playwright and compare against committed
Figma renders: a golden sheet per component (the State matrix) and single
variant renders.

## Run and deploy

```
npm run gate                                       the whole gate; report in evals/gate/out/gate.json
npm run goldens:sheet -- --slug=<slug|system:slug> composite a golden sheet (needs FIGMA_ACCESS_TOKEN)
npm run goldens:variants -- --slug=spectrum:avatar Figma renders for design-only stories
npm run eval:visual:matrix -- --slug=<slug>        score the matrix against its sheet (Storybook on 6006)
npm run eval:visual:milo -- --slug=spectrum:button score a Milo atom on the same grid, no Storybook (--against=<png> --cols=a,b for another reference)
npm run eval:visual:contracts                      per-variant parity
```

Goldens live under `evals/datasets/contracts/golden/<slug>/`; a second
system's under `golden/<system>:<slug>/`. Render output goes to
`evals/visual/out/` (gitignored).

## Now

- Gate: RED, 1 failure, 169 warnings. The failure is `SCHEMA_LOCK`, deliberate
  (two schema loosenings awaiting the owner's relock or revert). The warning
  count has been stable through the Spectrum work.

- `npm run eval:visual:s2-card`: the generated S2 merch card against its Figma
  renders, light and dark, with size, pixel difference, text contrast from the
  browser and undefined-variable checks. Pass `--milo=<styles.css>` to load Milo's
  stylesheet. `eval:visual:milo` now also fails if a radius differs from the number
  Figma types in. Goldens: `datasets/contracts/golden/spectrum:s2-merch-card/`.

## Open threads

- `golden/spectrum:button/sheet.png` and `golden/spectrum:badge/sheet.png` were
  re-shot on 2026-11-04 from the corrected cell mapping (uncommitted). Badge's
  matrix has not been re-scored since; that needs Storybook. `milo-parity.mjs`
  refuses a sheet that does not match its manifest; `matrix-parity.mjs` does not.
- `evals/datasets/contracts/golden/spectrum:avatar/` and `spectrum:badge/`
  are untracked (variant renders fetched on 2026-10-29).
- `golden/button/sheet.png` is modified in the working tree; check it was an
  intended re-shoot before committing.
- 2026-11-19: ran the owner's measure kit (`page.mjs`, from their other repo,
  not in this one) on S2A Studio's production build: the homepage fixture and
  fixture 1, mobile and desktop, five runs each. 35 of 36 checks passed. The one
  failure: on desktop, `home-rail-slide-in` and `home-rail-gap-shrink`
  (`packages/components/src/homepage-sections/homepage-sections.css:309`) animate
  the hub-router rail's margins on a scroll timeline, so layout is redone every
  frame. It is ported Milo motion, so changing it means diverging from Milo on
  purpose. No change made. Numbers are a best case: the build loads no web font.
  The kit adds page speed and a layout-animation check that
  `evals/motion/homepage-motion.mjs` does not have; whether to bring it into
  `evals/` is open. Results stayed out of the repo; an anonymized copy went to
  the owner as `~/Downloads/measure-results.zip`.

## Decisions

- 2026-10-28: Composite slugs (`spectrum:badge`) are resolved through
  `packages/spec-dictionary/systems.mjs`; the golden stays filed under the
  composite slug, which is the key the Book and Storybook ask for.
- 2026-10-28: The matrix parity screenshots the story as Storybook renders it
  (`<title>-<slug>--state-matrix`), so a shipped library's own element is
  what gets scored.

# Our components (packages/components): status

## What it is

The S2A component source: one folder per slug with the hand-written code
(`<slug>.js`, `<slug>.css`), the evidence (`<slug>.figma.evidence.json`,
`<slug>.code.evidence.json`), the judgment (`<slug>.defs.json`), and the
derived contract, spec and catalog. Eighteen components are contracted; the
rest have a spec only. `defs.schema.json` is the schema every defs is
validated against.

## Run and deploy

```
npm run evidence:code -- --slug=<slug>                       extract code evidence (postcss; structured rules)
node packages/components/scripts/code-evidence.mjs --root=<src> --ns=<ns> --slug=<slug>   another system
npm run defs:validate -- --slug=<slug>                       validate a defs
npm run specs:build -- --slug=<slug>                         build the derived files
/contract-ship <slug>                                        validate, build, gate, render, sheet, parity
```

## Now

- Nothing in flight here. The Spectrum work (`acom/contracts/s2`) is the
  active front; it reuses these scripts with `--root` and `--ns`.

## Open threads

- 2026-12-02: product-lockup evidence re-extracted from ProductLockup — v2 2.0.1 in the
  branch file (BbK14RqKK7Cz1NoXl8AVnj; anchors now point there) through `S2A.extract` and the
  sync server. The October read had missed the vertical layout and every gap binding. The
  defs' anatomy was re-taken from a fresh scaffold; props, a11y and decisions kept. Its gap
  tokens (`s2a/product-lockup/gap-*`) are DESIGN ONLY in Figma, so the defs keep the values
  as raw: (decision pl-gap-tokens-design-only, tokens owner). The scaffold also added seven
  draft decisions. Milo render (`milo-blocks/product-lockup`) not re-rendered.

- 2026-11-09: a renderer fix (spec-dictionary STATUS) changed two generated Milo
  files of ours. `milo-atoms/radio`: unselected label now uses
  `--s2a-color-content-subtle`, and `selected` is a class the decorator adds.
  `milo-blocks/collapsible`: the open gap now applies. Both rules existed before but
  never matched. Owner to confirm.
- 2026-11-09: `milo-blocks/app-icon` sizes are now classes like `size-16`. They were `.16`, which CSS cannot parse, so no size ever applied.

- Atom contracts (button, checkbox, control-button, helper-text, link, radio)
  now render to `packages/milo-atoms/`; their old `packages/milo-blocks/`
  folders were deleted on 2026-10-29. The remaining `milo-blocks` CSS is
  stale against the renderer.
- Button's `outline-inverse` row scores 0.0% in every parity cell: the golden
  sheet row is probably empty. Worth a look next time Button is open.
- Two deliberate schema loosenings (`defs.schema.json`) are unlocked; see the
  contract pipeline STATUS.

- The redesign team has said it will not use the S2A Figma library (2026-11-02).
  Every redesign page in Figma still sits on S2A components and tokens; shipped
  code never used S2A components. A six-step reconciliation plan (inventory,
  map, order, swap, verify, retire) is on the Agentic S2A board, chapter 0.
  Step 1 — an inventory of S2A instances and token bindings per page — can
  run through the toolkit bridge once the owner gives the file link.

- 2026-11-03 — The playbook audit (`docs/audits/forge-s2-milo-s2a-audit-2026-11-03.md`)
  placed all four codebases on the atoms → pages taxonomy. Forge builds its
  components on `@react-spectrum/s2` 1.4.0 (29 components in 43 files), so a
  contract that serves Forge needs a React renderer target. Milo's atoms are
  `decorateButtons()` classes (28 C2 files, 44 references), the same shape as
  our Milo atom mode; both can sit on a page, both cannot own the button.

## Decisions

- 2026-11-02 — S2A stays on the board only as the library being reconciled
  and as the contract pipeline that carries over. The layer between Spectrum
  2 and Milo is called "a thin token layer", not S2A (owner's wording).

- 2026-10-28: Code evidence records every stylesheet rule as structured
  `{ selector, declarations }` (nested `&` rules resolved flat). The flat
  token list stays; nothing downstream changed hash.
- 2026-10-28: The evidence extractor takes `--root` and `--ns`, so a second
  design system's tree uses the same scripts.

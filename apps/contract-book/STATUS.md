# Contract Book (apps/contract-book): status

## What it is

The place a contract is edited and signed off. Left: the library and a Figma
link field to extract a new set. Centre: the defs, editable, with refusals by
name. Right: the derived artefacts, the evidence, the component as Storybook
renders it, and the parity score against the golden sheet. It draws nothing of
its own.

## Run and deploy

```
npm run contract-book        dev server on 6007; needs Storybook on 6006 for Render and Parity
npm run build (nx)           static snapshot to dist/apps/contract-book; GitHub Pages hosts it read-only
```

`FIGMA_ACCESS_TOKEN` in `.env` is read by the extract plugin for REST calls.
`STORYBOOK_URL` / `VITE_STORYBOOK_URL` override the Storybook address.

## Now

- 2026-12-03: the dev server showed a blank page. The pipeline's upstream renderer
  (`packages/spec-dictionary/lib/renderers/upstream.mjs`) now imports `relative` and `sep` from
  `node:path` and `fileURLToPath` from `node:url`, which the browser shims lacked. Added both to
  `src/shims/node-path.ts` and a new `src/shims/node-url.ts` (aliased in `vite.config.ts`). Dev
  and production build both load again. Any new Node import in the pipeline needs a shim here.

- Nothing in flight. Next change is to make the Draft button run the
  code-first drafter (`--from=code`) when code evidence exists, with the design
  used only to anchor and bind.

- 2026-11-04: `engine.ts` skips the Milo renderer for other systems. Without
  this, the renderer's refusal (no token map) failed every Spectrum contract.
  Confirmed at the renderer; not yet seen in the running Book.

- 2026-11-04: owner asked to clear the Book's contracts for now. All 25 are
  listed in `shelved.json` and hidden from the list; nothing is deleted. Remove
  a slug or the file to bring contracts back. A committed shelf also empties
  the Pages snapshot. Re-extracting a shelved slug stays hidden until unshelved.

- Milo render (2026-11-04): a contract with `x-authored.sample` shows its generated
  Milo code in the Render tab, in light and dark, through `vite-plugin-milo-preview.mjs`.
  It needs no Storybook. It shows the last render, not unsaved defs. `spectrum:button`,
  `divider` and `icon` came off the shelf so the card's atoms are visible; the other
  22 stay hidden. The static Book still uses Storybook. The Milo tab shows the
  generated JS, CSS and tokens files as they are on disk.

## Open threads

- The Book shows contracts and defs, not the generated Milo atoms of another
  system: its Milo tab is hidden for Spectrum, so the token-mapped output in
  `acom/generated/s2/<slug>/milo/` and `x-compound` have no view here yet.
- `vite-plugin-extract.mjs` and `vite-plugin-s2a-data.mjs` carry their own
  SYSTEMS tables; they should read `packages/spec-dictionary/systems.mjs`.
- Parity scores the build on disk, not the editor: edit, sign off, build,
  score. Stated in the tab; still a round trip per iteration.
- The Book's `curationRefusals` duplicates parts of `validate-defs.mjs`.
- Both the Book and Storybook get killed by the OS when memory is low if an
  agent starts them; start them from a terminal.

## Decisions

- 2026-10-28: The Book never renders a component. It had grown a preview with
  controls, a story index and a design wipe that reconstructed every component
  from its contract, so every gap in the reconstruction was ours to chase.
  Render is Storybook's iframe; Parity drives headless Chromium at Storybook.
  Deleted: `preview.ts`, `matrix.ts`, `matrix.html`, the `/__assets` and
  `node-image` routes, the verbatim token CSS in the data bundle.
- 2026-10-28: "Save defs" is "Sign off": write the defs, run that system's
  build, regenerate the stories, Storybook follows.
- 2026-10-28: Lit, CSS and Milo tabs show only for our own system; a shipped
  library is not generated from its contract.
- 2026-10-28: An extraction names its target system in the rail. Two systems
  can call a set "Button"; guessing from the name overwrote ours.

# Decompose: the method for an organism, and the wizard that walks it

Written 2026-11-03, from the merch-card work. The owner's question: when an
organism like the merch card arrives, how do I break it down to the smallest
atom, find what exists and what Spectrum 2 has as the equivalent, translate
the tokens, replicate the design with Spectrum parts, and then compose it
back up; and how does that become a step-by-step GUI in the Contract Book,
automated as far as it honestly can be.

The Book's rule stays: the human edits the defs, nothing else. Every step
below writes into the defs or reads from evidence; nothing is a second file.

## The method, seven steps

| step | the human does | the tool does | reads | exists today |
|---|---|---|---|---|
| 0 Pick | pastes the Figma link of the organism | extracts evidence: axes, variants, the layer tree per variant, every nested instance with its set key and props | Figma via REST or the toolkit | yes (Book: Library pane, extract) |
| 1 Break down | marks each node: atom · molecule · part of its parent · ignore | builds the tree from the layer tree (instance inside instance), proposes the class (button, checkbox, badge, link → atom; anything holding instances → molecule; text and frames → parts), dedupes by set | `evidence.instances`, `evidence.anatomy.tree` | half: `composition[]` in the defs and the schema exist; no tree view, no proposal |
| 2 Match | picks, per node: Spectrum X · ours · none | finds the equivalent: exact match against our contract index by set key; nearest Spectrum component from design data by name, category, slots and options, top three with a confidence; the Milo thing that does the job today; and whether Adobe ships it as web code | `contracts.index.json`, `spectrum-design-data/components/*.json` (97), the vendored `spectrum-wc` component list, a small Milo index | no: the matcher and the Milo index are new |
| 3 Translate tokens | confirms each row; decides the rows that differ | lists every token the organism and its parts bind; for each, the Spectrum token with the same value (alias), the one with a different value (decide, both values shown), or none (ours, the thin layer) | the contracts' token refs, the comparison tables made machine-readable (this is the adapter's map) | half: the tables exist as prose in `docs/references/s2-vs-s2a-tokens.md`; the map is not a file yet |
| 4 Contract the leaves | reviews refusals, answers decisions | drafts each Spectrum atom from the shipped code (`--from=code`), reuses our existing contracts, validates, leaves first | the vendored package, our defs | yes on the command line; the Book's Draft button still runs the design-first scaffold |
| 5 Compose | orders the authored rows, names what each row accepts | writes `anatomy.parts` with `slot.accepts` into the organism's defs, builds, renders Lit (composition exists) and Milo (decorator calls exist) | the defs, the renderers | yes in the renderers; no UI |
| 6 Compare | looks | Storybook grid scored against the Figma sheet; Spectrum atoms mounted as Adobe ships them beside ours; the live Milo block screenshotted beside the generated one | goldens, Storybook, the parity runner's Chromium | mostly: the live-Milo side-by-side is new |
| 7 Ship | clicks once, per layer | sign off, build, gate; the Milo export opens the PR (never without the click); the contract index updates for Forge | `milo-export.yml` (planned), `contracts.index.json` | half |

## What is honestly automatic

- 0, 6 and the index update in 7: fully.
- 1: the tree and the first guess; the human confirms. Archetype names are
  reliable for atoms (button, checkbox, radio, badge, link, helper text);
  molecules are anything that holds instances; the only judgment is "part
  of its parent" versus "its own thing", which is exactly what the
  `composition[]` field records.
- 2: a ranked guess. Names agree often (button, divider, checkbox); they do
  not for marketing ideas (product lockup has no Spectrum equivalent, and the
  tool should say "none, nearest is thumbnail, confidence low").
- 3: alias rows are automatic (same value, same category). Decide rows are
  not, and should not be: text colour black versus gray-800 is Chip's call.
  The wizard shows both values side by side and records the answer once; it
  then applies to every component.
- 4: automatic draft, human review of refusals. Refusals are the point.
- 5: the rows come from the tree in step 1; the human confirms the order
  because the authored table is what an author will type.

## The GUI, in the Contract Book

One entry in the Library pane: **Break down an organism**. It opens a
stepper with the seven steps across the top. Each step is one pane: the
tool's result on the left, the judgment controls on the right, and a footer
that says what it will write into the defs when you press Next. Nothing is
written until Next; Back re-reads.

- Step 1 shows the tree as nested cards, each with a class pill the human
  can change. The merch card tree is nine cards under one root.
- Step 2 adds, to each card, three columns: ours (exact or none), Spectrum
  (top match with confidence, and "shipped as web code: yes / no"), Milo
  today. The human clicks the one to use.
- Step 3 is the token table: name · ours · Spectrum · outcome pill
  (alias / decide / ours). Decide rows have two radio buttons with the
  values rendered as swatches or type specimens, not only as numbers.
- Step 4 lists the leaves with their draft status and refusal count; click
  through to the ordinary defs editor.
- Step 5 is the authored table, draggable rows, each with its accepts list.
- Step 6 is the existing Render and Parity panes, plus the Milo side-by-side.
- Step 7 is Sign off, with the export as a separate, labelled button.

## Build order for the wizard

1. The token map as a file (`packages/spec-dictionary/lib/token-map.json`,
   generated from the comparison tables plus the value match). This is also
   step 1 of the merch-card build plan; one piece of work serves both.
2. The Spectrum matcher: an index built from design data (name, category,
   slots, options, anatomy part names) and a scorer. Small.
3. The tree and class proposal from evidence (step 1), writing
   `composition[]`.
4. The stepper shell in the Book, steps 1 to 3 first; 4 to 7 reuse panes
   that exist.
5. The live-Milo side-by-side in Parity.

## Where this is not the right home

The S2A Studio prototype (`apps/authoring-poc`) is for authoring pages, not
for curating components; the MCP server answers questions, it does not
walk a process. The Book already holds the defs, the evidence and the
refusals, and its one rule (edit the defs, derive the rest) is the wizard's
rule too.

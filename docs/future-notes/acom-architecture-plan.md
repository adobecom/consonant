# acom: one system, built on Spectrum 2

**Done, 2026-12-02.** The owner approved all four decisions and the move was made the
same day (see `acom/STATUS.md`). Where the result differs from this plan:

- Spectrum's own files (`<slug>.css`, `.js`, `.d.ts`) stay beside each S2 contract in
  `contracts/s2/<slug>/`, because the code evidence was read from them there.
  `source/s2/` holds the pinned package, its tokens, assets and pull scripts.
- `spectrum2/out` was not dropped: those S2 renders are what acom's atoms build on.
  They are in `generated/s2/`.
- Block code lives in `src/blocks/`; the Milo test page in `harness/milo/`.
- Tools still address the system as `spectrum:<slug>` (evals, the Contract Book);
  only contract ids changed to `s2.<slug>`.
- Not done yet: derived `acom.*` contracts in the golden shape, and the router card
  and card row as molecule contracts.

Board: "↳ Homepage rebuild", beside the code map.

## TL;DR

- S2A goes into maintenance. It stays where it is, untouched.
- The new system is **acom**. It lives in one top-level folder, `acom/`, so it can move to its
  own repo later in one piece.
- **Every contract lives in one place, `acom/contracts/`, in one shape.** That shape is the
  golden data set's schema (Southleft's ds-contracts-poc), plus our additions: layout, motion,
  performance and drift.
- **There are two kinds of contract.**
  - `s2/` describes what Adobe ships, read from Spectrum 2's code and design data. Spectrum 2
    has no contracts of its own, so we write them.
  - `acom/` describes what adobe.com uses: an S2 component plus our thin layer, or a piece of
    our own.
- **There is one output Milo loads, `acom/milo/`.** It's generated, kept fresh and lean, and
  checked against Milo's size.

## Why

Today there are three systems, five places for contracts, four contract shapes (counting
`atom.json`), and "out" means three different things. See the code map on the board. The cause
is history: each system grew its own folders. The new system starts from one rule. The golden
data set splits folders by **what uses them**, not by topic: packages are imported, apps are
run, scripts are the pipeline.

## Where the truth comes from

| Source | What it decides | Where we keep a copy |
|---|---|---|
| Spectrum 2: `@adobe/spectrum-wc` and design data | What S2's parts are: props, parts, tokens | `acom/source/s2/`, pinned and read only |
| The acom Figma file (from the branch file today) | What adobe.com looks like, where it differs from S2 | Evidence read into `acom/contracts/evidence/` |
| Live Milo | Behavior and copy where the design is silent | Evidence and captures, read only |
| Our judgment | Names, choices, reasons, decisions | `acom/contracts/defs/`, the only hand-written file |

## The layout

```
acom/                              the new system; lifts out to its own repo unchanged
  source/
    s2/                            Spectrum 2 as shipped, pinned (today: packages/spectrum2 src + tokens + assets)
  tokens/                          the thin layer: --acom-* over S2's tokens (theme, motion, layout)
  contracts/
    schema/                        the golden schema, vendored and pinned, plus acom's additions
    defs/<id>.defs.json            judgment, one file per contract (hand-written)
    evidence/<id>/                 read, never typed: s2-code, s2-design, figma, milo
    s2/<slug>.contract.json        derived: what Spectrum 2 ships (s2.button)
    acom/<slug>.contract.json      derived: what adobe.com uses (acom.button, acom.product-lockup,
                                   acom.router-card, acom.router-marquee)
    crosswalk.json                 S2A to acom, for anything brought over (product lockup)
  milo/                            generated, what Milo loads: tokens.css, atoms/, blocks/
  scripts/                         the pipeline: extract, derive, render, check; gate.mjs runs it all
  stories/                         Storybook stories (apps/storybook picks them up)
  STATUS.md
```

**Tiers** go in a `tier` field, not in the folder: `atom`, `molecule`, `block`, `page`.
Folders stay flat, like the golden set. A block names the contracts it is built from, so the
layout story (lockup, card, card row, marquee) is just following those references.

**An acom contract extends an S2 contract** where S2 has the part (`"extends": "s2.button"`).
Our thin layer is the difference: tokens it rebinds, props it pins, parts it adds. When S2
updates, we re-read the S2 contract and every acom contract on top of it shows its drift.
Where S2 has no part (product lockup), the acom contract stands alone. Its evidence is the acom
Figma file, and the crosswalk records where it came from in S2A.

## What happens to what exists

| Today | Goes to | Note |
|---|---|---|
| `packages/dotcom/tokens/` | `acom/tokens/` | Same output, byte for byte |
| `packages/dotcom/atoms/*/overrides.json`, `atom.json` | `acom/contracts/defs/` | Overrides become the "extends" difference |
| `packages/dotcom/blocks/*/*.block.json` | `acom/contracts/defs/` plus derived contract | Splits judgment from what is derived |
| `packages/dotcom/scripts/` | `acom/scripts/` | Checks unchanged |
| `packages/dotcom/out/milo/` | `acom/milo/` | The one shipped output |
| `packages/dotcom/milo/` (harness) | `acom/scripts/milo-harness/` | It's a test, not output |
| `packages/spectrum2/src/*` contracts | `acom/contracts/s2/` | Re-derived in the golden shape |
| `packages/spectrum2/{tokens,assets}`, upstream copy | `acom/source/s2/` | Read only, pinned |
| `packages/spectrum2/out/` | Dropped | Storybook renders from the contracts |
| `packages/spectrum2/poc/` | Archived, out of the tree | The theming POC is done |
| `packages/spec-dictionary/` | Stays; acom imports it | The golden rule: the engine knows nothing about the project. Copied in when acom leaves |
| S2A: `components`, `milo-atoms`, `milo-blocks`, `s2a-specs`, `tokens`, `grid`, `animation`, `validators` | Stay put, maintenance | `main` still ships them. Each gets a one-line README note |
| `toolkit-tokens`, older plugins | Archived | Not used |

## Lean for Milo

- One `tokens.css`, trimmed to the tokens the page uses. Each atom and block gets its own
  small CSS and JS. No runtime library.
- The gate fails a block that is heavier than Milo's own (it does today) and a `milo/` file
  that is stale against its contract (byte comparison, as in the golden set).
- The trim check stays: nothing in use may be cut.

## Moving, one proven step at a time

Each step ends with the same checks green: tests, the accessibility floor, the trim check,
motion, Storybook, and **`acom/milo/` byte-identical to `dotcom/out/milo/`**. If the output
changes, the step was wrong.

0. Agree on this plan. Vendor the golden schema into `acom/contracts/schema/`.
1. Scaffold `acom/` and move the tokens.
2. Move the four atoms (button, action button, progress bar, product lockup): S2 contracts
   into the golden shape, acom contracts as "extends".
3. Move the router marquee: split `block.json` into defs and a derived contract, with the
   router card and card row as their own molecule contracts (the layout build-up).
4. Point Storybook and the Milo harness at `acom/`. Delete `packages/dotcom`.
5. Move Spectrum 2's source into `acom/source/s2`. Archive the POC. Retire `packages/spectrum2`.

## Decisions for the owner

1. Folder: one top-level `acom/` (recommended, it lifts out whole) or `packages/acom-*`.
2. Two kinds of contract, `s2.*` and `acom.*` with "extends" (recommended), or one acom
   contract per component that carries S2's facts inline.
3. Schema: the golden schema plus acom's additions (recommended), or keep ours.
4. The name `acom` for the system, folders and ids.

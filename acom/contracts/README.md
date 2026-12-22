# Contracts

Every acom contract, in one place. Two kinds.

| Folder | Id | What it says | Written from |
|---|---|---|---|
| `s2/<slug>/` | `s2.<slug>` | What Spectrum 2 ships: props, parts, tokens | S2's shipped code and Figma, read by tools |
| `acom/<slug>/` | `acom.<slug>` | What adobe.com uses | An S2 contract plus our layer, or our own part |

## In each folder

| File | Who writes it | What it is |
|---|---|---|
| `<slug>.defs.json` | People | Judgment: names, choices, reasons, decisions. The only hand-written file. |
| `<slug>.code.evidence.json`, `<slug>.figma.evidence.json`, `evidence/` | Tools | What was read. Never typed by hand. |
| `<slug>.contract.json` | The build | Derived. Validates against the golden schema. |
| `<slug>.spec.json`, `.catalog.json`, `.spec.md` | The build | Derived views of the same contract. |
| `<slug>.css`, `.js`, `.d.ts` (s2 only) | `npm run pull:s2` | Spectrum's own files, copied in as the evidence was read from them. |
| `<slug>.decisions.md` (blocks) | `npm run decisions` | The sheet to walk through with each decider. |
| `WORKLOG.md` (blocks) | People | Every comparison and change on the block, as it happened. |

## acom defs

Each has `id` and `tier` (`atom`, `molecule`, `block`, `page`).

- An atom that builds on S2 says `"extends": "s2.<slug>"` and lists its
  `overrides`: the S2 props it uses, and the few values adobe.com changes.
- An atom of our own says `"kind": "own"`. If it came from S2A, `broughtFrom`
  points at the copy in `from-s2a/`. S2A keeps its own, untouched.
- A block carries pieces, layout, motion, accessibility, performance, drift and
  decisions.

The golden schema is strict, so these acom-only sections stay in the defs, the
same way the golden workbench keeps guidance out of its contracts.

## Derived acom contracts

`npm run derive:contracts` writes `acom/<slug>/<slug>.contract.json` for each atom, in the
golden shape, and validates it (`npm run check:contracts` writes nothing and fails if one is
stale). An atom that extends S2 gets S2's contract plus one prop, `treatment` (`none` or one
value per override, added in code as the class `acom-<name>`); every value an override sets
is keyed on it. An atom of our own gets the contract its defs point at, re-identified.
Reasons, evidence, a11y notes and rtl rules stay in the defs. Blocks are not derived.

All four atoms pass (action-button, button, product-lockup, progress-bar), and so do all 13
S2 contracts. Keys starting with `x-` (the button's `x-compound` rules on more than two props)
are our extensions, kept in the contract and removed before the schema judges it (decision
2026-11-04). `npm run build` derives them after the S2 contracts.

## Molecules

`router-card` and `router-card-row` (tier `molecule`). Their defs name parts by CSS
selector and say which atom each part is (`component`) and which parts repeat
(`repeat`). Every value in the derived contract is read from the block's CSS by those
selectors, so the contract can't disagree with the code, and a renamed class is refused.
When two contracts touch one selector, `only` and `except` say who owns which
properties (the row owns a card's width in it). Raw values inside a state (the focus
ring) stay in the code; the description says so.

The layout build-up, each step a contract: `acom.product-lockup` → `acom.router-card` →
`acom.router-card-row` → `acom.router-marquee` (the block; its defs are its contract).

---
name: block-teardown
description: Stage 1b of rebuild-block, between evidence and build. Tear a block down into what it is composed of — rows, cards, atoms, text in type roles — decide for each piece whether the base library has it, the team already has a contract for it, or it is new, and write the composition tree into every contract before any code. Use after block-evidence, before block-build, or to retrofit a block that was built as one piece. Arg: [profile] <slug>.
---

# block-teardown: a block is a composition, not one piece

Read the profile and `rebuild-block/rules.md` first. This stage writes contracts (judgment) and
changes no block code.

A block is almost never one thing. What's New looks like one section; it is a heading, one big card
and a row of three cards, and each card is media, an icon, a pause button, a title, a description
and a link. Built as one piece, nothing in it can be reused, checked or drawn on its own. Torn down,
the card is a contract that Figma, the code and the next block share.

## The tiers

| tier | what it is | example |
|---|---|---|
| block | a page section an author places | `acom.whats-new` |
| molecule | a repeated or reusable group: a card, a row of cards, a lockup with a label | `acom.whats-new-card`, `acom.whats-new-card-row` |
| atom | one control or element the base library (or the team) ships | `s2.action-button`, `acom.product-lockup` |
| internal | part of one contract only: text in a type role, a media element, decoration | title (heading-5) |
| icon | an icon or brand asset | the product icon |

Rule of thumb: if it repeats, or the design draws it as a component, or another block could use
it, it is a molecule with a contract. If it is only text in a type role, it is internal.

## Steps

1. **Read both truths for the shape** (the evidence from `block-evidence`): the design's layers per
   width, and the reference's DOM. Write the tree on one screen: block → groups → repeated units →
   their parts. Count repeats ("card ×3").
2. **For every unit above an atom, look for it before inventing it**, in this order:
   - the base library's contracts (profile: *System*; acom: `contracts/s2/`). Record the check as
     `s2Fit` (checked date, against what, verdict, why, what was kept), even when the answer is no;
   - the team's existing contracts (acom: `contracts/acom/`): a card another block already has;
   - the design's own components (a set the design file already has).
   Only then is it new.
3. **Write the composition**, on the block and on every molecule, in the shared `composition` field:
   `{ name, treatment: contract | internal | icon, id, count, role, why, note }`. A contract part
   names its contract by `id`; an internal part names its type `role` or says `why` it has no
   contract. Each composed contract lists who uses it in `usedBy`.
4. **Write a contract (defs) for each new molecule**, from the closest existing one (acom:
   `category-card` for a card, `category-card-row` for a row): props with their Figma bindings,
   conditions, anatomy by the selectors the code will use, a11y, drift. Selectors that don't exist
   yet are fine before build; the derivation will refuse them until the code has them.
5. **Check:** the profile's composition check (acom: `npm run check:composition`): every molecule
   and block has a composition, every contract part resolves, `usedBy` agrees both ways. Print the
   tree.
6. **The authoring shape follows the tree.** Note in the work log what an author writes for the
   block (the table: one row per card, the intro row) and whether that changes from the
   reference's. The tree is also what can generate the author's library example later.
7. **Report and stop for the owner:** the tree, what is reused, what is new and why the base
   library didn't fit. The owner signs off the tree before `block-build` starts.

## Retrofitting a block built as one piece

Same steps, against the code that exists: the block's `pieces` (each class and what it is built
from) is the class-level tree; lift it to contracts. The code may keep building the card inside the
block's file (`code.builder` names the function), as the category card does; the contract is what
makes it a unit. Then make the design tool match: one component per molecule (`block-build` step 7).

## Pitfalls seen
- A block built and signed off as "one block" meant one block *for authors* (one table instead of
  four), not one component. Keep the two apart: the authoring unit and the composition tree.
- The design may draw cards as plain frames, not components. Still a molecule; the Figma rebuild
  makes the component.
- A part that looks like a type role may not be one: the router marquee's text uses its own type
  tokens. Read the CSS before writing `role`.

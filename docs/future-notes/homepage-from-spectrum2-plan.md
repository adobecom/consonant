# The adobe.com homepage, rebuilt from Spectrum 2

Plan written 2026-11-30, after the owner's meeting with Mariah on 2026-11-24.
Nothing here is built yet. This says what we agreed, where it will live, and
the order to build it in.

## What we agreed

- **Build a system that grows.** Start from Spectrum 2, but treat it as the
  starting point, not something we owe changes back to. We take what we need
  and add our own thin layer of token bindings on top.
- **Spectrum's design data is the source of truth for now.** It has gaps, and
  where it does, the shipped Spectrum 2 code decides, as it already does in
  `acom/contracts/s2/`.
- **Whether Figma stays is not the question.** The foundation has to work
  wherever it ends up.
- **Milo first, with an eye on React.** Mariah asked for an end-to-end proof on
  Milo: tokens, then atoms, then molecules, then blocks, then a whole page.
  On Milo that means Milo's way: plain decorators over authored markup, no Lit,
  no web-component library, no React. Forge may still need React output later,
  so nothing in a contract can assume Milo.
- **Keep it in this repo, apart from S2A.** A new package, so the S2A packages
  keep working as they are.

## The page

The homepage, because it is built in Milo already (the redesign blocks under
`context/milo/libs/c2/`) and because S2A Studio has a full rebuild of it with
motion evidence (`evals/datasets/homepage/motion.json`). Its sections, top to
bottom: global navigation, router marquee, category router, features, social
proof, news, products, footer. The S2A version and what it still lacks are in
`docs/future-notes/s2a-homepage-gap-register.md`.

A fact worth knowing before we start: Milo's redesign blocks reference S2A
tokens 1,470 times, and 305 of those are primitives (`--s2a-color-gray-25`,
`--s2a-spacing-16` style) rather than semantic tokens.

## Where it lives

A new package, proposed name `acom/` (name open):

```
acom/
  tokens/       Spectrum 2 tokens in, our bindings on top (including motion)
  atoms/        button, link, icon, badge … each: defs, contract, generated Milo code
  molecules/    lockups, cards, router items
  blocks/       router-marquee, news, social-proof … the page's sections
  pages/        homepage.json: which blocks, in what order, with what content
  STATUS.md
```

It reuses the pipeline in `packages/spec-dictionary/` (defs in, contract out,
refuse what can't be derived; the `milo` renderer exists, React is one more
renderer module) and the Spectrum 2 contracts in `acom/contracts/s2/`.

## What a contract carries

Beyond props, states and token bindings, which we already do:

| Part | What it says | How it's checked |
|---|---|---|
| Performance | JS and CSS byte budget per block; whether it can hold the page's largest content and so must load eagerly; no layout animation | the measure kit (`page.mjs`) per page; a byte check per block |
| Layout | which grid it sits on and how it spans at each breakpoint, pointing at the existing contracts in `packages/grid/contracts/` (Will's grid), not new grid contracts | grid gate checks, visual eval |
| Motion | what animates, which properties (`animates`), motion tokens for duration and easing, what reduced motion does | `evals/motion/homepage-motion.mjs` |
| Accessibility | roles, keyboard, focus, WCAG criteria (the `a11y` block we have) | a11y scan per block |
| Content | the authored markup a Milo author writes, and the fields a React prop would take | the renderer refuses markup that doesn't match |
| Theming | which tokens a theme may change; light and dark | theming proof-of-concept checks |

Others to decide as we go: right-to-left and long translations, analytics
attributes, image loading and sizes.

## Boards

Diagrams and boards for this work go in the section "POC" (`2692:4806`) on the
story page of the Agentic S2A Figma file.

## Order

0. **Break the page down.** Every section into blocks, molecules and atoms.
   For each atom: does Spectrum 2 have it, and is it contracted yet? Output:
   one table, the build list.
1. **Tokens.** Spectrum 2 tokens plus our bindings. Add motion tokens (the
   easing typed ten times today) so motion contracts have something to point at.
2. **Atoms**, from Spectrum 2 contracts, rendered as Milo atoms.
3. **Molecules**, composed from atoms only.
4. **Blocks**, composed from molecules and atoms, with performance, layout and
   motion filled in.
5. **The page on Milo.** Run it in a local Milo, then measure it against the
   live homepage with the same kit. The proof is: same page, built from the
   foundation, and at least as fast.

## Open

- Package name and whether it later moves to its own repo.
- Where the Milo proof runs: a local Milo with our blocks, or a Milo branch.
- Which of Will's grid contracts the homepage blocks map to.
- Motion: keep Milo's margin animation on the category rail, or switch to
  transform and record why (it is the one failure in the last measure run).

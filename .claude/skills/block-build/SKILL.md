---
name: block-build
description: Stage 2 of rebuild-block. Write the block's contract (judgment), build it from the base library's atoms and the team's shared parts, keep it within the reference's budget, and give it a test page and a story. Use after block-evidence is signed off, or to change a block's code. Arg: [profile] <slug>.
---

# block-build: contract first, shared parts first, then the block

Read the profile and `rebuild-block/rules.md` first.

## Steps

0. **The teardown is signed off** (`block-teardown`): the block's composition tree and each new
   molecule's contract exist. Build the molecules first, then the block from them.
1. **The judgment file** (profile: *System → Judgment*). From the evidence, not from memory:
   - `pieces`: each part by the class the code will give it; base-library match or proof there is
     none (where you looked, in which library); parts flattened into others, with why.
   - `layout` per width, `motion` (what moves, how far, on what curve, reduced-motion behavior),
     `a11y` (the floor in `rules.md` plus anything the block needs), `performance.budget` (the
     reference's files, how measured, `measured-from`), `must-keep` (the reference's loading
     behavior: lazy media, poster first, preload none).
   - `drift`: every place we differ from the design, the reference or the base library, each with a
     reason; a difference that needs a person gets a decision (ask, decider, recommend, status).
2. **Shared parts first.** Reuse the team's atoms and shared sheet (a lockup, a panel). A part the
   base library lacks becomes the team's own atom with its own contract, built once, never copied
   into the block.
3. **The block.** Read every authoring shape from step 1 of the evidence; build the DOM once; no
   timers where an event will do; media lazy until near the screen; hover/focus behave the same;
   reduced motion stops all motion. Keep the reference's class names off our elements.
4. **Build** (profile: *Build*). Read every refusal and warning: over budget, token tier, a rule
   defined twice. Over budget means trim or simplify, never raise the budget without the owner.
5. **Test page** on the real loader, both arms (ours and the reference), same content, with the
   live section metadata authored too (a section background on the live page covered our heading
   once because the test page lacked it).
6. **Stories, one per built piece**: the block from the live fragment, upgraded in place as on the
   live page; and each new atom and molecule on its own, with its states (selected, disabled,
   typed, open), drawn by the block's own code, not a copy of its markup. Real media when the local
   copy exists, the live URL otherwise. If the block sits on a page with other rebuilt blocks, add
   it to that page's story. Each story names its contract (profile: *Story*); the profile's story
   check refuses a built piece without one.
7. **The block in the design tool** (profile: *Board*). Rebuild it there too: people who don't work
   in code need a version they can open, reuse and change. The block's own card or part becomes a
   component cloned from the design's own frames (they keep their bound tokens), with the base
   library's and team's components inside it; one frame per width with the live copy and our
   build's pictures; then measure every piece against the code at each width and name each miss.
8. **Tests**: unit tests for the readers (authoring shapes, edge cases), the team's test suite, the
   contract derivation and decision checks.
9. **Work log entry**, then report: what was built, the budget numbers, refusals, open decisions.

## Pitfalls seen
- The reference's loader may already have changed the authored markup before the block runs
  (a picture turned into a video link); read all shapes.
- Wrapping code (live-swap shims, harness wrappers) can depend on the block's export shape; change
  the shape (e.g. `async decorate`) and the wrappers too.
- At budget means at budget: the next addition is refused until something else goes.
- The shared sheet may load after the block's own CSS (a page without the block that carries it,
  where the guard adds it late; Storybook, once another story loaded it): an atom's rule of equal
  specificity then wins over the block's. Scope the block's settings on an atom with two classes.
  On 2026-12-15 the router card's timer lost its position and the lockup drew 0px; the profile's
  sheet-order check now loads the shared sheet last on purpose.
- A design text style can render different sizes per width (breakpoint modes); REST reports only
  the base. Read rendered sizes with the design tool's plugin before calling it a design question.

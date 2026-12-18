---
name: rebuild-block
description: Rebuild one block (a page section) from its design, held to a reference implementation that already ships — evidence, contract, build, overlays, motion, speed, board — one stage at a time, with an owner signing off between stages. Works for any team that declares a profile (acom, Milo, Consonant, S2A, Bacom…). Use when starting a block, resuming one, or asking "where is block X and what's next". Arg: [profile] <slug> [stage] (stage = evidence | build | overlay | motion | speed | board | status; default: status, then the next unfinished stage).
---

# rebuild-block: one block, seven stages, any team

The method is the same for every team; the values are not. Like `packages/spec-dictionary/systems.mjs`
does for the contract pipeline, the skills hold the method and a **profile** holds what differs:
where the design is, what the reference implementation is, which scripts measure it, where the
board lives, who decides.

- Profiles: `profiles/<team>.md` beside this file. `profiles/acom.md` is the worked example (the
  router marquee and category router were rebuilt with it). `profiles/_template.md` is the blank.
- No profile named and only one exists: use it. Several: ask which.
- A team without a profile: copy the template, fill what it knows, mark the rest `TODO`, and say
  which stages can't run until those are filled. Never guess a value.
- Rules every team follows: `rules.md`. A profile can add rules, never drop one.

Read the profile and `rules.md` once per session before any stage.

## The stages

| # | Stage | Skill | Done when |
|---|---|---|---|
| 1 | Evidence: what the reference does, what the design draws | `block-evidence` | reference measured at the profile's widths, design read from its source, breakdown in the work log |
| 1b | Teardown: what the block is composed of | `block-teardown` | composition tree on the block and every molecule, each new molecule's contract written, the base library checked first, `check:composition` passes, owner signed off the tree |
| 2 | Contract and build, shared parts first | `block-build` | judgment written, block builds within budget, test page + story, tests pass |
| 3 | Overlays against the design and the reference | `block-overlay` | every piece within 1px or named KNOWN at every width; the story matches the test page |
| 4 | Motion parity | `block-motion` | scroll, hover and reduced-motion checks pass against the reference's recording |
| 5 | Speed: lab, then live | `block-speed` | lab check for the block; live claim at 60 loads per arm per width, or the gap explained |
| 6 | Board chapter | `board-chapter` | the block's chapter on the board, screenshot-checked |
| 7 | Handoff | `handoff` | status files updated; commit only when asked |

Stages 3 and 4 can swap. Never start 5 before 3 passes: a speed number on a block that looks
wrong measures the wrong thing. A stage the profile can't support (no live site to swap into,
no motion in the design) is skipped with a one-line reason in the work log, not silently.

## Steps

1. **status** (always first): read the block's work log tail (profile: *Records*), its status
   paragraph, and its open decisions. TL;DR: the stage it's at, what's open, the pending calls and
   whose they are. No work log: the block hasn't started; next is evidence.
2. **Run the stage's skill** with the profile and slug. Every stage ends with a work-log entry.
3. **Stop at the gate.** Report to the owner with numbers and open calls; ask before the next stage.
4. **End of session:** the board is current and the handoff is saved.

## Adding a stage script for a new block

Profiles list their scripts per stage. Where a team's scripts are per-block (acom's are named
`*-category-router.mjs`), copy the closest one and change the slug, selectors and widths; each
script's header says what it reads and writes. Make a script take `--slug` once a third block needs
it, not before.

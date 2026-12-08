# Rules for every team, every stage

Each was a correction once, during the acom rebuilds. A profile may add rules; it never drops one.

## Truth and evidence
- **The design is the target for the team's own blocks.** A mismatch means fix the code. Never edit
  the design to match the code, and never edit a library someone else ships. If the design looks
  wrong, ask its owner.
- **The reference implementation is the target for behavior** (motion, loading, authoring) and the
  bar for speed and weight. Read it where it ships, not from memory. Its source is read only.
- **Evidence is read, never typed.** Design values come from the design tool's API or plugin;
  reference values from a recording script. Numbers are committed as fixtures; screenshots are not.
- **Never edit a derived or generated file.** Change the judgment or the source and rebuild.
- **Never print a secret.** Name the variable and the file it lives in, never its value.

## Code
- The team's base library first; a part of its own only with written proof the library lacks it.
- Tokens: semantic only. A primitive or a literal needs an inline reason.
- Shared parts come from one shared place, never copied into each block.
- What a page loads for the block is weighed against the reference's own file. Over budget is refused.
- Accessibility floor (WCAG 2.2 AA): one link per card named by its visible text (2.5.3), no media
  URL in accessible text, nothing moves under reduced motion, no timers where an event will do.
  Fixes beyond the reference are kept and named.
- Every rule is checked. A block's contract carries `a11y.floor` and `must-keep` as items with an
  id, the rule and the check that proves it (`browser:` or `unit:` naming the script, or `manual:`
  with the reason and a date), plus `motion` and `performance`. A molecule carries `a11y`; an atom
  carries it or inherits it from the contract it extends. The team's coverage check refuses a
  missing section, an item without a check, or a check that never mentions the item's id.
- Every stage gate runs the team's full check set, not only the block's own scripts: a shared
  checker can break quietly (the Storybook smoke check refused two blocks' stories for a day
  because each block was checked only by its own script).

## Measuring
- **Like for like:** same harness page, same content, same machine; phone at 4x slower CPU.
- **A live claim needs 60 loads per arm per width,** arms interleaved, a bootstrap range and a rank
  test. 20 loads can only say "at the edge of measurable". Drop loads where the page never drew.
- **Wording:** "no measurable speed cost in lab tests" or "…on the live page". Never "faster",
  "outperforming", "proven" or "no performance hit". Lab numbers are not field data; say which.
- One headed-browser measurement at a time.
- Investigate before fixing; keep a fix only if pixels and the other checks hold.

## Records and people
- A numbered work-log entry per step: who asked, what was done, the numbers, what's open, whose call.
- Plain short sentences, a TL;DR first in every reply. No jargon the owner would have to define.
- Diagrams and boards go to the design tool (Figma/FigJam), not to chat artifacts.
- Never commit, push or open a PR unless asked.

---
name: block-speed
description: Stage 5 of rebuild-block. Measure the block against the reference — lab first (load, scroll, hover, weight), then on the live site with the reference swapped out (60 loads per arm per width) — find the cause of any gap, and state the claim in approved wording. Use after the block looks right (block-overlay passed), before any speed claim to stakeholders. Arg: [profile] <slug> [lab | live | claim].
---

# block-speed: lab, live, then a claim that holds

Read the profile and `rebuild-block/rules.md` first (Measuring section). If the team has a
scorecard routine (acom: the `scorecard` skill), use it for records.

## Lab
1. **Load**: the team's lab check on both test pages (main-thread work, largest paint, layout
   shift, blocking time, interaction, style + layout, bytes and requests, element count). Medians.
2. **Scroll and hover**: scroll the block through in small steps, one frame each, read the
   browser's own counters; open each card in turn. Phone at 4x slower CPU. Separate video cost
   (refuse video files in both arms) from the block's own.
3. **Weight**: what a page loads for the block, against the reference's file (the build already
   refuses over-budget JS). Report the shared sheet separately.

## Live
4. **Check first**: one load per arm per width (`--check`): did ours draw, does nothing cover it,
   screenshots. Any change to the block or the live page means a new check.
5. **The swap**: the live page with the reference's block replaced by ours, everything else equal.
   Our files take the same road as theirs (the real request goes out, the body is swapped).
   Content pinned equal, beacons blocked, cold profile per load, arms interleaved.
6. **Sample size**: 20 loads per arm to look; **60 per arm per width for a claim.** Report medians,
   the 95% range of the difference and the rank test; "real" only when the range excludes zero.
7. **A gap**: isolate with extra arms, one cause per arm (ours hero-only, the reference plus our
   head link, our sheet inlined, our sheet inside the first block's CSS). Swapping a block in that
   makes no difference is not the cause. Fix the cause, then re-run at 60.
8. **CSS ledger**: whole-page CSS by owner, ours vs the reference's, with what the page uses.

## Claim
9. Write it in approved wording, with the conditions: "With <setup>, our <blocks> show no
   measurable speed cost against <reference>'s own blocks on the live <page>, phone and desktop
   (60 loads each, lab conditions)." Only for what ships: if the claim needs a change, ship it and
   measure again. Name what's still failing.
10. **Records**: findings file (newest first), work log, the board's speed card.

## Pitfalls seen
- A sheet linked in the page head is one more file before first paint (+57 ms desktop); inside
  the first block's CSS, which the loader already waits for, it cost nothing measurable.
- The live site times out sometimes: a script must survive a network error and drop blank loads,
  not crash or count them.
- Eager media (a video `poster` attribute loads at once) shows up only on the live page.
- Two headed runs at once skew both.

---
name: block-motion
description: Stage 4 of rebuild-block. Make the block's scroll and hover motion match the reference's recorded motion, honor reduced motion, animate only transform and opacity, and mirror the motion in the design tool. Use after block-overlay, or after any motion change. Arg: [profile] <slug>.
---

# block-motion: the reference's motion, measured, not eyeballed

Read the profile and `rebuild-block/rules.md` first. The recording comes from block-evidence
step 3; re-record if the live block changed.

## Steps

1. **Write the motion into the judgment**: what moves, from where to where, on which scroll range
   or event, duration and curve as tokens, and what reduced motion does (nothing moves; cards rest
   where motion would end).
2. **Check against the recording** (profile: *Scripts → motion*):
   - desktop: at each recorded step, scroll ours to the same block position and compare gaps and
     fades (gaps, not positions: a hovered card in the recording moves the others);
   - phone: the end state of any stacking or sticky behavior;
   - reduced motion at both widths;
   - only `transform` and `opacity` animate in the block's own motion.
3. **Hover and focus**: same growth origin and timing as the reference; video plays on hover or
   focus (phones: when in view), never under reduced motion, and rewinds when left.
4. **In the design tool**: keyframes from the tokens (keyframes can't bind variables, so write the
   resolved numbers by script), recorded to video and checked against the code. Animate frames
   inside the top-level frame, never instances nested deeply.
5. **Work log entry** and report: each check's result, differences kept on purpose.

## Pitfalls seen
- Site-wide motion classes from the reference's page (parallax) add to the block's own motion:
  author them on the test page as the live page does.
- Recording with the pointer parked on the block measures hover, not scroll.

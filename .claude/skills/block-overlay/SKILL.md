---
name: block-overlay
description: Stage 3 of rebuild-block. Hold the built block against the design and against the live reference at every width, piece by piece within 1px, name every chosen difference as KNOWN, check the story matches the test page, and put the overlays on the board. Use after block-build, or after any layout or type change. Arg: [profile] <slug>.
---

# block-overlay: within 1px, or named

Read the profile and `rebuild-block/rules.md` first.

## Steps

1. **Against the design** (profile: *Scripts → overlay*). At each width, motion off, the active
   card hovered as the design draws it: every piece's box against the design evidence. Measure
   from a stable anchor inside the block (the heading's top), so container padding measured
   elsewhere doesn't shift every number. Within 1px is a match.
2. **Against the live reference.** Same widths, resting and hovered, with the reference's own
   media on both. Measure from the container's top edge so its padding counts. Shoot the viewport,
   not the full page: a full-page capture moves sticky elements.
3. **Name the differences.** Each one is either a bug to fix in the code (the design is the
   target), or a chosen difference: write it into the script as KNOWN with its reason, and into
   the judgment's `drift`. What's left unnamed is what nobody decided.
4. **Story against the test page.** Same widths and states; differences come only from the page
   around the block (e.g. site-wide section spacing the story doesn't load) and are named KNOWN.
5. **In the design tool:** per width, the design · ours at 50% over it · ours alone, plus live
   reference vs ours on a phone mid-scroll. Use the team's note-card style for captions.
6. **Work log entry**, then report: matches per width, fixes made, KNOWN differences, questions
   for design.

## Pitfalls seen
- An overlay that only prints can't fail a run: it must exit 1 on an unnamed difference. And a KNOWN
  rule that matches a key at any size excuses any size: pin each named difference to its measured
  size: use `scripts/overlay-pins.mjs` (acom), and `--pin` after a change made on purpose. Prove it with `npm run check:prove` (acom): it plants a 6px move and
  expects a refusal.
- Placeholder media change card heights; overlay with the real pictures.
- A test page missing the live section metadata (backgrounds, spacing) hides real bugs.
- Fixing the design to match the code is never the fix.
- A scroll-driven reference animation is wherever the scroll left it, and scrolling back rewinds
  it: move each one to the document clock and finish it before measuring (`read-milo-block.mjs`).
- Author the test page as the live page is, down to the picture's `<source>` tags and full media
  URLs: the reference's loader decides posters and videos from them.
- A design text box that is shorter than its line (a label 9 tall on an 18 line) is Figma's
  vertical trim; match it with CSS `text-box`, not with padding.

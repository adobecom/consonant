---
name: board-chapter
description: Stage 6 of rebuild-block. Write or update a block's chapter on the team's Figma board — numbered sub-chapters (how it's built, the rebuild, overlays, motion, speed, open decisions) cloned from the board's own templates, screenshot-checked, nothing clipped or stray. Use at the end of a block's stages or whenever its numbers change. Arg: [profile] <slug> [chapter number].
---

# board-chapter: the block's story, in the board's own style

Read the profile (*Board*) and `rebuild-block/rules.md` first. Use the figma-console MCP; the
team's bridge plugin must be open in the board file.

## The chapter's shape
| Sub | Title | Holds |
|---|---|---|
| N.1 | How it is built | status card (dated), build-up diagram |
| N.2 | The rebuild in the design file | the component and section frames |
| N.3 | Against the design and the live reference | overlay sections |
| N.4 | Motion | recordings, with a "Play me" pill |
| N.5 | Speed | note card: lab, live, CSS, fixed along the way |
| N.6 | Waiting on a decision | note card: each call, with whose it is (owner, design, platform) |

## Steps
1. **Find what exists**: the chapter header and its sections on the board page; reuse them.
2. **Clone, never draw**: sub-chapter headers and note cards from the profile's template ids.
   Note cards are eyebrow, title, body, then labeled blocks. Text uses the board's text styles.
3. **Write plainly**: short sentences, real numbers with what they're against, dates on anything
   that will change, no design-tool jargon, approved speed wording only.
4. **Lay out**: sub-chapters in order, top to bottom, the board's spacing, section fills matching
   the board's other sections; resize a section with `resizeWithoutConstraints` to its card plus
   the board's padding. Nothing left floating outside a section.
5. **Check every changed section by screenshot** (target the section, never the page): clipped
   labels (set text to auto width/height), cards taller than their section, overlaps.
6. **Updating later**: change the note text in place (load the fonts first), then re-check.
7. Report the section ids changed; add the board update to the block's work log.

## Pitfalls seen
- Cloned headers keep fixed label widths: set auto-resize or the label clips.
- A status card with a fixed height clips new text; check after every update.

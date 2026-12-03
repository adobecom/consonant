# Category router: work log

A running record of what we looked at, what we found, and what was decided, in the order it
happened. Each entry says what we saw, who was off, what we did, and when to revisit.

The category router is the homepage section under the hero: a heading, then five category cards
(Creativity and design, Content creation, PDF and document essentials, Adobe for Business,
Students and teachers). In Milo it is `rich-content` plus `elastic-carousel`.

---

## 1. What Milo's category router does on the live page (2026-12-03)

Recorded with `node scripts/record-milo-category-router.mjs` (real Chrome, live adobe.com, analytics
calls blocked). Numbers: `src/blocks/category-router/fixtures/milo-scroll.json`. Pictures at 25 scroll
positions per run: `test-assets/screenshots/category-router-milo/` (gitignored). Milo's code read at
main (`context/milo`, 9a2df5410), which matches live.

### How it moves

All of it is CSS scroll-driven animation (`animation-timeline: view()`): the scroll position drives
each animation, with no script. Easing `cubic-bezier(0.42, 0, 0, 1)` (Milo's `--parallax-easing`).

**Desktop and tablet (768 px and up): the row slides in.**
- The row of cards starts 200 px to the right and invisible, then slides into place and fades in
  while the block crosses the first 40% of its scroll range.
- The gaps between cards start wide (44, 36, 28, 16, 8 px from the first card) and close to 4 px.
- Hover and focus widen a card to show its media.
- Measured: row offset 200 px at entry, 92 px at 12% of the scroll, 0 by 38%. Gaps 4 px by 38%.

**Phone (under 768 px): the cards stack.**
- Each card sticks near the top of the screen while the next one slides up over it.
- A covered card narrows (side margin 0 to 24-48 px), moves up (to -28 to -40 px), loses contrast
  (down to 0) and the first card fades to 20%.
- Each card's video plays when it is in view and rewinds when the next card covers it (script).

### Reduced motion

- **Milo's carousel stylesheet has no reduced-motion rule.** It is switched off by a site-wide rule
  in Milo's `styles.css`: anything inside an element whose class contains `parallax-` gets
  `animation: none`. The homepage section has such a class, so it works there. Placed in a section
  without one, the carousel would animate for people who asked it not to.
- **On desktop the reduced view freezes the starting state, not the finished one.** Gaps stay at
  44, 36, 28, 16 and 8 px instead of settling to 4 px. People who ask for less motion see a layout
  that never appears for anyone else.
- On phone the cards still stick (that is layout, not animation), and with no shrink or offset they
  sit exactly on top of each other: each one fully covers the last.

### What it costs (phone, 4x slower CPU, one scroll pass through the block)

| | Motion on | Reduced motion |
|---|---|---|
| Layout time | 137.5 ms | 9.0 ms |
| Frames slower than 33 ms (of 375) | 26 | 24 |
| Slowest 5% of frames | 52 ms | 40 ms |

- The scroll animation animates `margin` (layout) and `filter: contrast` (paint) on every frame.
  Turning it off cuts the block's layout work about fifteenfold.
- Slow frames happen with motion off too, so most of the jank is the page, not this block.
  Style time over the pass is about 1.1 s with motion and 0.75 s without; that is page-wide and not
  yet broken down.
- Desktop scrolls smoothly either way: 1 slow frame in 128.

### What this means for our version (to decide, not decided)

1. **Same look, cheaper motion.** Our build only lets `transform` and `opacity` move, which the
   browser can run without redoing layout. The row slide-in maps directly (translate instead of
   margin). The gap closing and the phone narrowing need a different technique (scaling, or
   clipping) that looks the same. Measure it against Milo's on the same scroll pass.
2. **The phone contrast fade** (`filter`) repaints every frame. Replace it with an overlay whose
   opacity changes, which looks the same and does not repaint.
3. **Reduced motion is part of the contract, not the section's class.** The block carries its own
   rule. Proposal: show the finished state (cards in place, 4 px gaps) on desktop, and on phone a
   plain list, or the stack with each card offset so the ones underneath still show. Design call
   (owner and design).
4. **Browsers without scroll-driven animation** (Firefox by default today) get the finished state.
5. The motion tokens go through the same path as the hero's: values in the contract, Figma keyframes
   written from them, a check that compares Figma, its video and the running code.

### Next

- The parts it needs first: typography and link atoms, the section heading, the elastic card.
- Then the block, in Storybook's homepage page story, measured against Milo's with this script's
  scroll pass added to the scorecard.

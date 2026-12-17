# Router marquee: work log

A running record of what we looked at, what we found, and what was decided, in
the order it happened. Written by hand at the time, newest day first. Add an
entry whenever something is compared, changed or decided.

The contract (`router-marquee.block.json`) holds the same decisions in a form
the build reads. This file is the one to reread before revisiting a call.

Each entry says: what we saw, who was off, what we did, and when to revisit.

Overlays for everything below: Figma section "Router marquee — design, Milo and
code (2026-12-01)", `16646:204116`, in "s2a x s2 x forge x milo".

---

## December 1, 2026

Reviewed with Matt, slide by slide at 1920 × 960, against the redesign and live
adobe.com.

### Open question that sits over everything

**Is the design or live Milo the source of truth?** Milo's live hero already
differs from the redesign. Matt's assumption: the design is, because the point
is to move away from how Milo does things today. A message to Chip is drafted;
Matt sends it.

- **Until Chip answers:** build to the design. Where the design is silent,
  align with Milo. For what the copy says, use Milo.
- **Revisit:** when Chip answers. Every entry below marked "depends on Chip"
  may flip.

### 1. Title font

- **Saw:** the title looked doubled in the Milo and code overlay.
- **Found:** not letter-spacing or height. Our title drew in Adobe Clean at
  weight 900. The design and Milo use Adobe Clean Display Black, which is
  narrower. First line 597px wide against Milo's 568px.
- **Who was off:** our code. The block never named the title's font and relied
  on the page to supply it.
- **Did:** new token `--acom-display-font-family`, set on the title. Spectrum 2
  has no display face, so this is an adobe.com token.
- **Checked:** the browser reports the same font file and the same line widths
  (568 / 568 / 132) on Milo and on ours.
- **Decided by:** Matt. A clear divergence between Spectrum 2 and the redesign.
- **Revisit:** token name was my pick (`--acom-display-font-family`, after
  Spectrum's `default-font-family`). Milo swaps headings to the body font for
  some locales; ours does not yet. The title's size tokens are named for the
  marquee and should become a shared adobe.com title scale.

### 2. Slide copy

- **Saw:** on "Creativity and design" our body read "Regularly at US$69.99/mo
  Alternatively at..." which is not on the live page.
- **Found:** that text is on the live page, but only for screen readers.
  Visitors see a struck-through price. My fetch script took hidden text too,
  flattened the paragraphs and dropped the "See terms" link.
- **Who was off:** my script, not the block and not Milo.
- **Did:** the script now reads copy as a visitor sees it: paragraphs, links,
  struck-through prices and non-breaking spaces kept, hidden text left out.
- **Rule from Matt:** for what the copy says, lean on Milo. Not for tokens or
  look.
- **Revisit:** if the redesign ships its own copy. The screen-reader price text
  comes from Adobe's pricing service on a real page, so the story lacks it.

### 3. Space between body paragraphs

- **Saw:** on slides with two paragraphs, our price line and button sat higher
  than Milo's.
- **Found:** Milo leaves 32px between body paragraphs at 1280 and up, and 8px
  below that. Ours left 8px everywhere.
- **Who was off:** ours. The 8px was my guess. The design shows only one body
  paragraph, so it cannot settle this.
- **Did:** 32px on desktop, with Spectrum's token `--s2-spacing-500`.
- **Rule from Matt:** "align with Milo on these." Where the design is silent,
  align with Milo.
- **Checked:** paragraph gap, body-to-button gap, type and link style equal
  Milo's at 1920, 1024 and 375.
- **Revisit:** when the design shows a two-paragraph slide. Depends on Chip.

### 4. Hero buttons

- **Saw:** the button label looked doubled and heavier than Milo's on every
  slide.
- **Found:** we use Spectrum 2's Large button unchanged. It brings Spectrum's
  variable font, a 16/20 label, 16px side padding and a white fill at 80%. The
  design and Milo both use Adobe Clean, 14/18, 24px and solid white.
- **Who was off:** ours, by choosing Spectrum's button as shipped (the lean on
  November 30).
- **Did:** two thin overrides on Spectrum's button. `acom-cta`: font, label
  size, side padding. `acom-cta-solid`: solid white fill. Everything else stays
  Spectrum's. Deleting the overrides puts Spectrum's button back.
- **Pipeline change:** an override's selector now names its Spectrum props, so
  it wins over Spectrum's own rule. Applies to all five overrides.
- **Checked:** font, size, padding, fill and position equal Milo's at 1920,
  1024 and 375. All checks pass.
- **Decided by:** Matt ("we need a thin layer of bindings"). Chip still
  confirms; his two questions stay open on the decision sheet.
- **Revisit:** when Chip answers. Hover is still Spectrum's (white at 96%);
  Milo's is white at 64%.

### 5. Button width

- **Saw:** after the override, one button is still slightly wider.
- **Found:** Milo's is the wider one. "See offers" is 110 on Milo and 106 on
  ours. Label (58) and padding (24 + 24) are identical. Milo draws a 2px white
  border around its white button. It is invisible, white on white, but it adds
  2px to each side.
- **Who was off:** Milo. The design has no border in its width ("Learn more" is
  117 = 69 + 24 + 24), and Spectrum has none. Ours matches the design.
- **Did:** nothing to the code. Recorded as drift.
- **Decision:** open. Recommendation is to keep ours.
- **Revisit:** depends on Chip.

### 6. Router cards: size. FIRST MAJOR FLAG

- **Saw:** the card row looks doubled, and it gets worse toward the right.
- **Found:** Milo's router card is bigger in both directions.

  | | Design | Ours | Milo |
  |---|---|---|---|
  | Width | 220 | 220 | 244 |
  | Height | 67.7 | 67.2 | 76 |

  - Width: all three say "220 at most." Milo counts that inside the 12px
    padding, so it comes out 244.
  - Height: Milo gives the label its full 18px line. The design trims it to cap
    height, about 9px, and so do we.
- **Who was off:** Milo. Ours matches the design.
- **Did:** nothing to the code. The tokens are the same on both sides (12 / 12
  / 16 padding, 12 gap, 8 radius). Recorded as `d-router-card-size`, flagged
  major.
- **Decided by:** Matt. Align with the design. This is the first major flag:
  the first place where what Milo ships and what the redesign specifies clearly
  disagree, and we follow the design.
- **Revisit:** when Chip answers the source-of-truth question.

### 7. Router card labels

- **Saw:** the labels look drifted from Milo's.
- **Found:** text, font, size, weight, color and text width are identical on
  all six cards. Only position differs, and that follows from the card size in
  entry 6: each label sits about 4px lower in its card, and each card starts
  24px further left than the one before, 120px by the sixth.
- **Who was off:** nobody separately. Same cause as entry 6.
- **Did:** nothing.
- **Earlier the same day, decided by Matt:** long labels are cut to one line
  with an ellipsis, and the full label shows in the browser's tooltip. Milo
  wraps them. A tooltip component replaces the browser's later.

### 8. The name

- **Decided:** the piece is a **router card**. That is the name in the
  contract, the code (`acom-rm-card`), the tokens and Milo's own code
  (`rm-card`). The redesign's Figma layers call it "Tabs", "Hero Nav" and
  "CTA"; we had also been saying "tile" and "nav item". Use router card.

### 9. Figma sections for review

- **Asked by Matt:** clean pictures of our build on their own, not overlaid,
  and the real design frames with each slide's background.
- **Did:** two new sections on the Playground page, beside the overlay section.
  - "Router marquee — code only, clean (2026-12-01)", `16649:205067`: our
    build, all six slides at all four widths, nothing on top.
  - "Router marquee — design, with each slide's background (2026-12-01)",
    `16649:205092`: copies of the original design hero, one per slide per
    width, with that slide's live background image. The copy in them is still
    the design's ("Acrobat", "Get work done. Faster.").
- **Originals:** untouched. Only copies were changed.
- **Where:** the code-only section sits under the overlay section. The design
  section is far to the right of it (x 28060), because the space below was
  taken.
- **Limits:** the design copies keep the design's copy, five cards and
  "PDF and productivity" as the active card on every slide. Phone slides 4 to 6
  use the desktop background, because the live page gave no phone image for
  them. The backgrounds are the stills the live page ships, not video frames.
- **Noticed while checking:** in the design the body copy is a dim gray. Ours
  and Milo's are white. Not looked at together yet.

### 10. Pause control

- **Saw:** in the Milo and code overlay at 1920 the control looked off, and on
  the first slide it seemed to show the wrong state.
- **Found, state:** not a wrong state. Both pictures show "pause" (the shoot
  scripts force that on both). Our icon was much bigger than Milo's, and two
  pause icons of different sizes on top of each other read as a different
  glyph.
- **Found, the rest:**

  | | Design | Milo | Ours before | Ours now |
  |---|---|---|---|---|
  | Size | 40 × 40 | 42 × 42 | 38.4 × 40 | 40 × 40 |
  | Pause glyph | about 7 × 8 | 6.4 × 8.5 | 10 × 13 | 7 × 8 |
  | Fill | black 44% | black 44% | black 44% | same |
  | Edge | 1px white 11%, inside | 1px white 11%, outside | 1px white 11%, inside | same |
  | Blur | 24 in Figma (12px) | 12px | 12px | same |

  - Our control was an oval. The card row squeezed it to 38.4 wide.
  - Our icon was drawn at Spectrum's workflow-icon scale, filling the 20px box.
    The design and Milo both use a small glyph.
  - Milo's is 42 because its 1px edge sits outside the 40px circle. The
    design's and ours sit inside.
- **Position:** all three center the control on the card row. Milo's sits 4.5px
  higher only because its cards are taller (entry 6). Matt's guess was right.
  Right edge is 160 from the side in Milo and ours, 64 in the design; that is
  the side padding question for Will.
- **Who was off:** our code, on the oval and the icon size. Milo, by 2px, on
  the outside edge.
- **Did:** the control no longer shrinks; pause and play icons redrawn at the
  design's size. Drift `d-pause-control-size-icon`.
- **Decided by:** fixed under the day's rule (the design wins where it speaks,
  and here Milo agrees). Matt asked what was off; he did not sign this one off
  by name.
- **Revisit:** Chip's open question on Spectrum's own shape for this control
  (rounded square) is separate and still open. The icons are hand-drawn to the
  design's size, not Spectrum workflow icons.

### 11. What we call our build

- **Asked by Matt:** "code" could be read as Milo's code. Ours is the code we
  wrote that would go into Milo.
- **Decided:** call it the **S2 rebuild**. Call the other one **live Milo**.
- **Did, in Figma:**
  - Section `16649:205067` is now "Router marquee — S2 rebuild, our build for
    Milo, clean (2026-12-01)"; its frames are "S2 rebuild — <size> — <slide>".
  - Section `16646:204116` is now "Router marquee — live Milo and S2 rebuild,
    overlaid (2026-12-01)"; frames "Live Milo + S2 rebuild — ...", layers
    "[live Milo] adobe.com" and "[S2 rebuild] packages/dotcom".
  - Matt deleted the top row of that section (the four design copies with
    hidden layers). The design-with-backgrounds section replaces it.
- **In this log:** "ours" and "our code" in the entries above mean the S2
  rebuild.

### 12. The 1440 row: why live Milo looks so different

- **Saw:** at 1440 × 810 live Milo has the pause control at the left above the
  router cards, taller cards with a wrapped label, and on slide 1 the copy
  sits higher. The S2 rebuild keeps the desktop row.
- **Found:** two things Milo does in JavaScript that the S2 rebuild does not.
  1. **Stacks the controls when the cards do not fit.** Milo adds up side
     padding, every card at 220, the gaps and the pause control. If that is
     wider than the window, the pause control moves above the cards
     (`updateControlsLayout`, class `rm-controls-column`). With six cards that
     happens below about 1690 wide. With five it happens below about 1416.
  2. **Tightens the top when the copy would hit the controls.** Top padding
     drops from 144 to 88 (`updateContentSpacing`, class `rm-compact`), and the
     hero grows taller if it still does not fit.
- **Correction:** on the first pass I wrote that our October copy of Milo did
  not have this layout and that the live block had moved on. Wrong. Both
  behaviors are in the October copy. I had only searched its stylesheet for
  breakpoints, and these are done in script. The only change in the live
  stylesheet since October is a 0.1px height tweak for image loading.
- **The design:** shows five cards at 1440, in a row, pause control at the
  right. With five cards Milo also keeps the row at 1440. So Milo and the
  design agree for the design's own content. The stacking only appears because
  the live page has six cards.
- **The S2 rebuild today:** never stacks. It shrinks the six cards to 183 wide
  so they fit, and the long label is cut with an ellipsis.

  | At 1440 × 810, six cards | Live Milo | S2 rebuild |
  |---|---|---|
  | Pause control | left, above the cards | right, on the row |
  | Card | 193 × 94, label wraps | 183 × 67, label cut |
  | Top of copy, slide 1 | 88 | 144 |

- **Who is off:** nobody on the design's own content. For six cards the design
  is silent, so by the day's rule Milo is the reference, and the S2 rebuild
  lacks both behaviors.
- **Decided by Matt:** "we can align with milo on that."
- **Did:** both rules are now in the S2 rebuild, measured the same way Milo
  measures them.
  1. Pause control moves above the router cards when padding, cards at 220,
     gaps and the control are wider than the window.
  2. Top gap drops from 144 to 88 when the copy comes within 24 of the
     controls, and the hero never gets shorter than the copy and controls
     need. It goes back to 144 only once there are 80 to spare, as in Milo.
- **Result at 1440 × 810, six cards:** pause control at the left above the
  cards in both; cards 193 wide in both.
- **Still different, and why:**
  - **Top of the copy on slide 1:** 88 in live Milo, 144 in the S2 rebuild.
    Same rule, different outcome. Milo's stacked controls are 29 taller (cards
    94 against 67, control 42 against 40), so its copy touches them and ours
    clears them by 7. Below about 803 tall ours tightens too.
  - **Long label:** Milo wraps it to two lines and every card grows to 94.
    Ours stays on one line with an ellipsis and a tooltip. That was an earlier
    choice of ours, not part of this decision. Open.
- **Matt, looking at slide 1 at 1440: "still off dramatically."** Two
  visible gaps, one cause.
  - Copy 56 lower in ours (144 against 88). Tried in the browser with the
    long label allowed to wrap: our cards grow to 85, the copy meets the
    controls, the top tightens, and the eyebrow lands at 88, same as Milo.
  - Background art about 2% smaller in ours. Milo's hero grows taller than
    the window on this slide (its cards are 94) and the cover image scales
    with it. Measured by matching the two pictures: best fit at 2% scale.
  - So wrapping the label closes the copy gap. The art gap that is left
    comes from Milo's taller cards (entry 6).
- **Matt: the hero type (eyebrow, title, body, button) is what looks off,
  not the cards. "It jumps all that type up. Is that true?"** Yes.
  - The type itself matches: matching each piece of the two pictures, every
    piece lines up exactly once shifted. Same font, size, line spacing, gaps.
  - The whole column hangs from the top padding, so Milo's switch (144 to 88)
    moves all four pieces by 56 at once. It is a step, not a gradual push.
  - Watched live Milo cycle through the slides at 1440 × 810: slides 1, 3 and
    6 switch to 88 (long titles), slides 2 and 4 stay at 144. So on live
    adobe.com the type jumps between slides.
  - The overlay shows 72, not 56. Live Milo's hero starts 72 below the top of
    the page, and the Milo screenshot crop lands 16 off. A fault in
    `shoot-milo.mjs`, not a drift. To fix.
  - The design at 1440 has the eyebrow at 160 with a two-line title. It
    never shows a three-line title, so it is silent on this case.
- **Matt: "isn't part of the problem the cards wrapping, and the control
  button jumping over there?"** Yes. The chain on Milo's slide 1: six cards do
  not fit, the pause control moves above them, the controls grow from one row
  (94) to two (160), their top rises to 570, the copy ends at 568, so Milo
  switches to the tight top and all the type jumps 56. With the pause control
  on the row the controls would start at 636, 68 clear, and nothing jumps.
  The stacking does most of it; the wrapped label adds a little.
- **Matt: comment on each slide for Chip and Mariah, and show what we
  propose.** Did:
  - Block option `stack` (default on, Milo's behavior). `stack: false` keeps
    the pause control on the row at the right, as the design draws it. Story
    "Proposed: controls stay in one row". `shoot-slides.mjs` takes
    `--story=` and `--out=`; the proposal pictures are in
    `test-assets/screenshots/router-marquee-proposed/`.
  - Proposal pictures: type at 144 on all six slides, pause control at the
    right, six cards about 183 wide, longest label cut.
  - Figma: new section "Router marquee — proposed: controls stay in one row,
    1440 (2026-12-01)" `16656:210041`, just above the overlay section.
  - Six Figma comments, one on each 1440 overlay frame (`16646:205001` to
    `205016`), saying what happens on that slide, why, the proposal and its
    cost, and the question. No one is tagged; Matt tags Chip and Mariah.
- **Status:** the code still defaults to Milo's stacking. Waiting on Chip and
  Mariah. If they pick the proposal, flip the default and drop the option.
- **One fix on top of Milo:** when the top tightens, ours measures the height
  again right away. Milo waits for the next resize, which can leave the hero
  taller than it needs to be.
- **Revisit:** ask design what six cards should do at 1440; the label
  question above; the 24 and 80 are plain numbers in the script, as in Milo.

### 13. The 1024 row

- **Matt:** "1024 looks pretty good across the board."
- **Measured, all six slides, live Milo against the S2 rebuild:** every line
  of type (eyebrow, title, body, button) starts on the same pixel row. Router
  cards and pause control sit at the same height.
- **Pixels that differ:** 4.0 to 5.0% on slides 1, 4, 5 and 6. Most of that is
  the global nav, which only the Milo picture has. Slides 2 and 3 are about
  48% because the two pictures catch the video on different frames
  (known; the shoot scripts still need the same frame).
- **Small differences left, all already logged:** button 106 wide against
  Milo's 110 (Milo's invisible 2px border, `d-button-border-width`); pause
  control 40 against Milo's 42 (entry 10).
- **Not compared here:** the design at 1024. Its router card layout is
  Will's open question (`d-tile-tablet-layout`).
- **Did:** nothing. No change needed against Milo.

### 14. "Free trial" button on slide 4

- **Matt:** why does the button label differ on slide 4 (1440 and 1024)?
- **Found:** the label is the same: same letters, Adobe Clean bold 14/18,
  52.8 wide in both. The button around it differs.
  - On this slide Milo's button is a checkout link (`is="checkout-link"`,
    it opens Adobe's purchase flow). Milo's commerce stylesheet `merch.css`
    has `a[is="checkout-link"].con-button > span { min-width: 66px;
    text-align: center }`.
  - "Free trial" is only 52.8 wide, so Milo pads it to 66 and centers it. The
    button is 118 wide (66 + 24 + 24 + 2px border each side). Ours is 101
    (53 + 24 + 24, no border). The label sits about 8px further right in Milo.
  - Only short labels on checkout links get this. "See offers" and "Save now"
    are wider than 66, so they are not touched.
- **Who is off:** neither, really. The design is silent; Milo's difference
  comes from its commerce library, not from the hero.
- **Did:** nothing. Drift `d-checkout-label-min-width`, owner to decide.
- **Revisit:** if the S2 rebuild ships with real checkout links, check whether
  `merch.css` reaches our button (it targets `.con-button`, which ours is not).

### 15. New Figma page, and the six slides in motion

- **Matt:** move the rebuild work to its own page, told as a story, comments
  kept; and show every router card state running in Figma Motion.
- **Page:** "↳ Homepage rebuild" (`16660:210055`), right after Playground in
  the branch file. Four chapters, each with a story card (text styles and
  color tokens, no literals): 1 the rebuild in Figma, 2 motion, 3 design /
  live Milo / S2 rebuild slide by slide, 4 waiting on a decision. Moved
  there, untouched otherwise: Home — Rebuild S2, Hero - S2 rebuild, Hero,
  acom — S2 wrappers, the motion section and the four review sections. The
  originals ("Home — Original Design Specs") stay on Playground. The six
  comments are pinned to their frames and moved with them (checked through
  the REST API).
- **Motion:** section "acom — Router marquee motion, six slides, 1440"
  (`16660:210292`). Six clones of the first motion study, one per live slide:
  that slide's art, Milo's copy, its router card set to active (so its timer
  runs), the other five default. 5.3s each, the existing keyframes (copy
  slides in, timer fills, slide leaves). Each frame jumps to the next after
  5.3s; the flow "Router marquee — six slides, 1440" plays all six in order
  and loops.
- **Choices to check:** six cards at 200 wide with the pause control on the
  row, which is the proposal in entry 12, not decided yet. The Cyber Monday
  card is a copy of the Creativity card (same Creative Cloud icon). One frame
  per slide because Figma Motion cannot start a timer inside an instance
  partway through a timeline.

### 16. Motion: one timeline instead of six frames

- **Matt:** "do they have to all be individual like that? You don't actually
  get to see it."
- **Did:** replaced the six frames with one frame, "Router marquee — one
  timeline, 1440", in section `16660:214427` (same spot in chapter 2).
  30.3s timeline: each slide enters from the right over 0.3s on Milo's curve,
  its eyebrow, title, body and button slide in (60/80/100/120 to 0 over 1s),
  it holds for 5s, then leaves left. The active router card switches at each
  5s mark and its timer fills over the 5s. Slide 1 comes back at the end, so
  it loops.
- **How the cards work:** default cards in the row; on top, one active card
  per slide that turns on for its 5s. The timer bars are plain rectangles
  with the timer's own color, one per card, because Figma Motion cannot start
  a component's built-in timer partway through a timeline. The active cards'
  built-in timer fill is hidden.
- **Checked:** rendered the timeline to video three times and read frames.
  Fixed two faults: an old "leave at 5.3s" keyframe on each slide's copy
  (copy vanished after slide 1), and the dark color mode missing on the new
  frame (copy rendered dark).
- **Seen in the video:** on slide 5 ("Orchestrate customer experiences with
  AI.", four lines) the button runs into the router cards. Same
  copy-meets-controls question as entry 12, here in the design's layout.
- **Matt: add it as a comment.** Did: one Figma comment on the motion frame
  (`16660:214428`), at the slide 5 button, with the options (Milo's jump,
  our one-row proposal, cap the title at three lines, grow the hero). No one
  tagged.

### 17. The 375 row

- **Matt:** "lets look at the 375 row."
- **Compared:** design, live Milo and S2 rebuild, all six slides at 375 x 690,
  plus measurements in the browser on live adobe.com and in Storybook.
- **Title looks doubled in the overlay: live Milo's bug, not ours.** Milo asks
  for letter spacing `--s2a-font-letter-spacing-neg-1_2`, which live
  adobe.com does not define, so its phone title has none. The design says
  -1.2px; ours has -1.2px. On slide 2 Milo's title wraps to two lines and
  pushes its copy down 40px. Logged as `d-title-tracking-phone`; no change on
  our side. Worth a note to the Milo team.
- **Fixed: router cards were 48px tall, design and Milo 46.** The "back to
  first" button at the end of the row was 48 x 48 and stretched every card.
  It is now built from the card's own padding and icon (46 x 46). Measured
  at 375 and 1024. Added to `d-reset-button`.
- **Buttons look slightly doubled:** Milo's invisible 2px border
  (`d-button-border-width`, waiting on the owner). "Free trial" more so:
  the checkout minimum width (`d-checkout-label-min-width`).
- **Space under the cards:** the design leaves 40px; Milo and ours leave 80.
  Already open as part of `d-padding` (Will). On live, Milo's "Ask a
  question" bar sits in that space, so 40 would put the bar over the cards.
- **Matches:** card widths (all six identical to Milo), eyebrow, body and
  button positions, pause button, the "back to first" button on slide 6.
- **Not drift:** the design's 375 frames show the Acrobat copy and two
  buttons on every slide (a placeholder); copy comes from Milo.
- **Matt: reshoot and comment.** Did: reshot the S2 rebuild at all sizes
  (`shoot-slides.mjs`) and put the new 375 pictures in the six clean frames
  (`16649:205086` to `205091`) and the rebuild layer of the six overlay
  frames. The card row now lines up in the overlay. One untagged Figma
  comment on each 375 overlay frame (`16646:205049` to `205064`) saying what
  drifts and whose it is.

### 18. The final design: Home — A.com, "Home — Final"

- **Matt:** the homepage frames we had been working from are outdated. The
  source of truth is Home — A.com (`fMKQndDRSNu4yTjDYyiQoN`), page "Home —
  Final" (`8450:13352`). The body text under the title looked inaccessible in
  the old design; it's fixed in the final and in Milo.
- **Compared:** every node of the hero, final against "Home — Original Design
  Specs", at 1920, 1440, 1024 and 375 (Figma API), then values read in Figma
  with modes applied.
- **What changed in the final hero:**
  - Body text: `content/default` (white on the dark hero). The old frames
    used `content/body-strong`, which is #131313 in dark mode: near-black on
    a dark photo, on every slide. That was the contrast failure.
  - Eyebrow letter spacing 0 (was -0.2).
  - Title on heading-1: -1.68 at tablet and phone (phone was -1.2).
  - One button ("Free trial") instead of two.
  - Unchanged: sizes at every width, router cards (220 x 67 desktop, 172.8 x
    67 tablet, 46 tall phone), layout.
- **Did in Figma:** updated our 24 design copies (`16649:205092`) and the S2
  rebuild in Figma (`16612:28177`) to the final values: rebound eyebrow, title
  and body to the eyebrow, heading-1 and body-lg variables, body color to
  `content/default`, one button. Set the Grid breakpoint mode on each design
  copy so the new variables resolve per width. Original frames on Playground
  untouched.
- **Did in code:** two tokens. `marquee-eyebrow-tracking` -0.2 to 0;
  `marquee-title-tracking-sm` -1.2 to -1.68. Everything else already matched
  (sizes, white body). Corrected `d-title-tracking-phone` (it said the design
  was -1.2; that came from the old frames). New entries `d-eyebrow-tracking`
  and `d-design-source`. Tests 38/38, decisions check passes.
- **Router cards, 68:** the final still draws 67. Matt set the S2 rebuild
  cards to 68, a multiple of 4, so they sit on the 4px grid. Comment left
  beside the cards in the 1920 rebuild frame asking design to adopt 68. Code
  renders 67.2: not changed yet.

### 19. 1920 row: one comment on the router cards

- **Matt:** leave a comment on the 1920 row saying Milo's cards are simply
  bigger, and why; not one per card.
- **Did:** one untagged Figma comment on the slide 1 overlay frame
  (`16646:204977`), at the card row: Milo counts "max 220" inside its 12px
  padding (244 wide) and keeps the label's full 18px line (76 tall); the
  design and the rebuild are 220 x 67. Same tokens on both sides. Points to
  `d-router-card-size` (design wins, 2026-12-01).

### 20. Motion stage: copy position, how it's powered, contract snapshot

- **Matt:** the hero text in the one-timeline motion frame sits out of place
  next to every other rebuild; add comments on how the motion and tokens
  work, with a snapshot of the contract beside it.
- **Found:** in the stage (`16660:214428`) I had moved the router cards out
  of each slide so they stay still while slides move. That left the copy as
  the only child of a "space between" column, which puts it in the middle:
  237, 301, 263, 275, 199, 263 from the top. Every other rebuild frame has
  the cards under the copy, holding it at the top (160).
- **Fixed:** each slide's column now aligns to the top. Copy at 160 on all six.
- **Contract fixed:** `motion.values` named tokens that no longer exist
  (`acom-ease-expressive`, `acom-marquee-autoplay`) and the scroll stagger
  recipe. Now `acom-motion-duration-dwell` and
  `acom-motion-use-marquee-slide / -copy-in / -timer / -track`, plus the
  stagger base and step. Added `motion.figma` saying how Figma keyframes carry
  the tokens. Tests 38/38; `check-motion --only=figma` 6 of 6.
- **Added:** a card beside the stage, "Motion — how it is defined"
  (`16680:217717`): the contract snapshot (motion.values and three tracks),
  the token table (recipe, Figma Motion variable, value, CSS), the check, and
  the two Figma Motion limits. Code set in Fira Mono: no code text style in
  the file. Two untagged comments on the stage: the copy and slide motion,
  and the cards and timer.
- **Matt: "needs prettier, hard to read."** Did: the contract snippet is
  now a code panel with a file header (`router-marquee.block.json › motion`,
  snapshot date), real JSON indentation, keys dim and values bright, 17px
  Fira Mono at 170% line height, one track shown in full and the other five
  named. Tokens box rebuilt as a table (recipe, Figma variable, duration and
  curve) with the curve and a CSS line in a footer. Both panels on
  `surface/default` (black): the dim text was 4.4:1 on the gray, now about
  8:1. Card split into two columns so the section no longer runs into the one
  below.

### 21. Body color left over in four frames

- **Matt:** the body type color is wrong in the motion stage (`16660:214428`).
- **Found:** entry 18 updated the design copies and the Figma rebuild, but
  four more frames on the page had been copied from the old design before
  that: the motion stage (six slides), the first motion study
  (`16612:201177`), and the two 1920 hero frames at the top of the page
  ("Hero - S2 rebuild" `16644:203381`, "Hero" `16644:203691`). Nine body
  texts still on `content/body-strong`.
- **Fixed:** same as entry 18 (eyebrow, heading-1, body-lg variables; body on
  `content/default`; Grid breakpoint mode set on each frame). A sweep of the
  page now finds no hero body text on `body-strong`. Keyframes untouched.

### 22. Figma components behind the code: card label and pause glyph

- **Matt:** in the motion stage the nav card label isn't cut with an
  ellipsis, so cards look bigger, and the pause icon is wrong (also in the
  first motion study). Is Figma Motion rebuilding things?
- **Found:** no. The stage uses the real components, `acom/RouterCard` and
  `acom/MediaControl`. On 2026-12-01 we fixed both in code (one-line label
  with an ellipsis, `d-card-label-clamp`; the design's small pause glyph,
  `d-pause-control-size-icon`) but never carried the fixes back to the Figma
  components, so every frame using them showed the old behavior.
- **Fixed in Figma:** `acom/RouterCard` 0.1.2, label one line, ending
  ellipsis, all four variants. New `acom/Icon/Pause` and `acom/Icon/Play`
  0.1.0 with the code's paths, white on `content/knockout`.
  `acom/MediaControl` 0.1.1 swaps Spectrum 2's Pause icon for
  `acom/Icon/Pause`. All instances update: the motion stage, the first motion
  study, the rebuild. Checked by screenshot.

### 23. "Play me" and how tokens reach the contract and Figma

- **Matt:** add a big "Play me" to the one-timeline frame (Figma Motion is
  new to most people). And are the contract's tracks (from 80 to 0, start 0,
  duration 1000, easing) tied to tokens, in the contract and in Figma?
- **Did:** a "Play me" banner above the stage (`16680:218287`) with one line
  on how to play it. Stage and card moved down 160 to make room.
- **Answer, checked in the files:**
  - Code: tied. The CSS runs on `--acom-motion-use-marquee-*` and the
    stagger tokens.
  - Contract: both. `motion.values` names the tokens; `motion.checks.tracks`
    writes the numbers out by hand. Nothing links a track to its token.
  - Figma: not tied. Keyframes cannot bind to variables, so they hold typed
    numbers; the Motion collection has the same names but nothing connects
    them.
  - The guard: `check-motion.mjs` compares Figma, its video and the running
    code to the tracks. Change a token and the code check fails until the
    tracks and Figma are updated by hand. It catches drift; it does not
    carry the change.
- **Corrected:** the snapshot card said code, Figma and the check all read
  the contract; only the check does. Reworded.
- **Proposed (contract half done in entry 24):** let a track name its token (`"duration":
  "{acom-motion-duration-enter}"`) and have the check resolve it, and have a
  script write Figma's keyframes from the tokens.

### 24. The contract's tracks now name their tokens

- **Matt:** yes, tie the tracks to the tokens.
- **Did:** each track in `motion.checks.tracks` names tokens instead of
  numbers. `"use": "acom-motion-use-marquee-copy-in"` gives the duration and
  the curve; `"from": "{acom-marquee-stagger-base} + 1 * {acom-marquee-stagger-step}"`
  gives the distance; the slide leaves at `"{acom-motion-duration-dwell}"`.
  `check-motion.mjs` resolves them from `out/tokens.css` (committed, so CI
  needs no build) and refuses a name the tokens do not define.
- **Proved:** a test checks that the names resolve to exactly the old numbers
  (60/80/100/120 px, 1000 ms, 5000 ms, 300 ms, the expressive curve). A
  second test changes the stagger step to 30 and the contract follows (ctas
  from 150). Full check: 16 of 16 hold across Figma, video and code. Package
  tests 41 of 41.
- **What this changes:** a token change now moves the code and the contract
  together. Figma is the only side left typed by hand, so the check fails on
  Figma until its keyframes are updated. Writing those keyframes from the
  tokens with a script is the next step (not done).
- **Snapshot card:** updated in entry 25.

### 25. A script writes Figma's keyframes from the tokens

- **Matt:** toolkit's open; do the card, and write the script.
- **Did:** `scripts/figma-motion-keyframes.mjs` (`npm run figma:motion`).
  It resolves the contract's tracks from the tokens, works out every
  keyframe for both frames (the one-slide study `16612:201177` with
  `acom/MarqueeTimer`'s own timer, and the six-slide loop `16660:214428`:
  slides, copy stagger, active cards, timer bars, timeline length), and
  prints a figma_execute script. That script writes only tracks that differ
  and reports them; `--dry-run` writes nothing. The loop frame and the timer
  component are now named in `motion.checks.figma` (`timeline`,
  `timerComponent`).
- **Run on the file (dry run):** 54 of 54 tracks already match the tokens,
  none missing, nothing to write. Tests: 4 new (study and loop keyframes, a
  dwell or stagger change reaching them, the printed script parses). Package
  tests 45 of 45.
- **Card:** the contract snippet on `16680:217722` shows the token-named
  tracks; its intro and the two notes say how the script fits in.
- **How a token change goes now:** change the token, rebuild tokens, run
  `npm run figma:motion` through figma-console, re-read the evidence
  (`fixtures/figma-motion.json`) and re-export the video, then
  `npm run check:motion`. If the timer component changes, bump its s2a:meta.
- **Still by hand:** the evidence re-read and video export are not scripted.

### 26. Evidence re-read and video scripted; the parity check on the board

- **Matt:** script the evidence re-read and the video export, and put the
  motion parity check on the board as documentation.
- **Did:** `scripts/figma-motion-evidence.mjs` (`npm run figma:evidence`).
  `read` starts a one-shot receiver on localhost:8787 (already in the
  s2a-toolkit plugin's allowlist) and writes a figma_execute script; run in
  Figma, it reads `node.animations` under the stage and posts them back, and
  the receiver checks the shape and writes `fixtures/figma-motion.json`.
  `video <url>` downloads the figma MCP's `export_video` render and refuses
  it unless it is as long as the stage's timeline.
- **Found on the first run:** the default cards carry a hidden timer, so
  the read saw five timers and took the wrong card as active (x 976, not
  520). It now skips hidden layers. Fixed before saving.
- **Ran it:** evidence re-read (6 tracks, card 16612:201239 at 520, 662),
  video re-exported (5.4 s), `check:motion` 16 of 16. Tests 47 of 47.
- **Still not a script:** the video render itself, which only Figma's MCP
  can start.
- **Board:** section `16682:10127` beside the motion frames: the five-step
  flow (tokens, code, contract, Figma, check), what the 16 checks compare,
  the five commands for a token change, and Figma Motion's limits.

### 27. Product lockup becomes adobe.com's own atom

- **Matt:** do it (lockup as an atom, gap tokenized), as step 1 of showing
  layout build up: lockup, card, card row, marquee.
- **Found:** S2A's contract was built from an October read that missed the
  vertical layout and every gap binding. Re-extracted with the toolkit's
  own extractor (ProductLockup — v2 2.0.1) and rebuilt the contract; the
  three gap tokens it binds are DESIGN ONLY in Figma, so the token build
  ships no CSS for them (decision pl-gap-tokens-design-only, tokens owner).
- **Found:** the final design does not use ProductLockup in the router
  card. It draws it by hand, and three of four gaps differ from S2A's
  component: vertical label to chevron 8 (S2A 4); phone icon to label 12
  and label to chevron 12 (S2A 8 and 8). The design wins.
- **Did:** `atoms/product-lockup/atom.json`, built by `own-atom.mjs` from
  `build-atoms.mjs`: the S2A contract's shape, the design's gaps, Spectrum 2
  spacing tokens through four new `acom-product-lockup-gap-*` tokens. The
  build refuses a gap that differs from the design and prints S2A's drift.
  The router card uses it; its own lockup CSS is gone.
- **Changed on screen:** phone icon to label 8 to 12 (the design). Card
  sizes unchanged: 220.8 x 67.2 at 1440, 46 tall at 390.
- **Checks:** tests 47, browser floor 10 of 10 at both widths, trim no
  difference, motion code 6 of 6, Storybook 9 stories, decisions OK.
  d-lockup-no-s2 marked go.
- **Paused here** for the code map (board section `16683:11028`).

### 28. Router card and card row get contracts of their own

- **Matt:** do the router card and card row contracts (step 2 and 3 of the
  layout build-up: lockup, card, card row, marquee).
- **Did:** `contracts/acom/router-card/` and `contracts/acom/router-card-row/`,
  tier molecule. The defs say only which parts there are, which atom each part
  is (product lockup, progress bar with marquee-timer; the row repeats router
  cards) and what the props mean. `derive-contracts.mjs` reads every value from
  `router-marquee.css` by selector and writes golden-shape contracts; both
  pass the schema. A class renamed in code makes the build refuse.
- **Split:** the row owns a card's width in it (flex, 131 to 220 from 1280);
  the card owns the rest. The block's pieces now point at both contracts.
- **Found:** Figma's acom/RouterCard (16612:198433) matches the code at block
  size: padding 12/12/16, radius 8. Inline it pads 12 all round and is 48
  tall; the code is 12/12/16 and 46 tall, the same as the reset button beside
  it. Logged as d-card-inline-padding, owner to decide. The row has no Figma
  component (d-row-no-figma).
- **Code only:** the focus ring's outline and box-shadow are raw values in a
  state; the golden schema has no place for them.
- **Checks:** tests 47, decisions OK, build unchanged (Milo bundle 9325 /
  5354 B gzip), check:contracts 6 of 6.

### Not yet looked at together

- **The rest of the router card:** icon, chevron, timer bar, hover and active
  states, and the 1024 and 375 layouts.
- **Body copy color:** dim gray in the design, white in ours and in Milo.
- **Side padding:** 160 at 1920 in Milo and ours; the design says 64. Waits on
  Will.
- **1024 and 375:** not reviewed slide by slide. The story uses desktop video
  at phone width; Milo has phone art.
- **Slides 2 and 3 backgrounds:** Milo and ours show different frames of the
  same video. A screenshot problem, not a block problem.

### Numbers

Pixel difference, live Milo against our build, like-for-like slides:

| Width | Start of day | After entries 1 and 2 |
|---|---|---|
| 1920 | 6 to 8% | 5 to 6% |
| 1024 | 5 to 9% | 4 to 5% |

Not remeasured after entries 3 and 4. Not a fair number yet at 1440 or 375, and
there is no design-against-code number yet: that needs a story with the
design's exact copy and five tiles.

## 29. Props become data attributes (2026-12-02)

The block's atoms now carry their props as data attributes named for the contract's props
(`data-size="l"`, `data-treatment="cta-solid"`), the card's active state is `aria-selected`, and the
lockup's xl orientation is `data-orientation-xl="vertical"`. Same rules ship (rule-for-rule), trim
check shows no difference across 7,774 snapshots. Who was off: nobody; revisit if Firefox/WebKit
timing differs. Record: docs/decisions/milo-props-as-data-attributes.md.

## 30. The scorecard's first findings (2026-12-02)

- Fixed: the reset button was inside `role="tablist"` (axe aria-required-children, critical, phone
  width only; Milo nests its reset the same way but hides it there). The tablist is now
  `.acom-rm-tabs` inside the track; the reset rides beside it. 0.000% pixel change; floor 10/10.
  Card row contract re-derived (new `tabs` part).
- Measured, kept: the card label's `margin-block: calc((1cap - 1lh) / 2)` makes style time ~2x
  Milo's; a fixed -4.4px moved the same work into layout. Whole main thread: ours 44.0 ms vs
  Milo 42.6 (desktop), with less script and fewer layouts than Milo. Revisit with text-box-trim
  once its support is wide.
- Open: block bytes vs Milo's (not like for like; see the scorecard note).

## 31. The card row no longer shifts at 1280-1440px (2026-12-02)

- Found by the scorecard's Lighthouse run (desktop is 1350 wide): layout shift 0.18, score 91 vs
  Milo's 100. In Milo the block's script can run before its CSS applies, so the stacking decision
  read zero widths and corrected itself on the first visible frame.
- Fix: the stacking decision reads computed CSS only (`stackControls`), and the controls stay
  `visibility: hidden` until the first measurement that can see layout (`.is-fitted`). Lighthouse
  desktop 100; layout shift median 0 at every width from 390 to 1920; floor, trim, motion pass.

## 32. Swapped into the live homepage (2026-12-02)

- `scorecard/live-swap.mjs` runs ours in place of Milo's block on the real adobe.com homepage.
  Results and method in `scorecard/FINDINGS.md`; the dashboard has a section for it.
- Fixed: live hero videos never played. Milo's decorate.js turns the authored `.mp4` link into a
  `<video data-video-source>` with no file; the block now takes that address, opts out of
  decorate.js's own loader (`data-hoverplay`), and adds the `<source>` when the slide loads.
- Fixed: the next slide was warmed before the hero painted, sharing the hero video's bandwidth.
  It now waits for the hero's first frame, as Milo's block does.
- Open: MAS fields (the live hero's text), the promo-first slide, and desktop hero video timing
  on slower loads (later than Milo's at the 75th percentile; about the same at the median).
- Floor 10/10, motion 16/16, trim identical, 47/47 tests after both fixes. Who was off: nobody.

## 33. Poster first, and a fair live run (2026-12-03)

- The hero video shows its poster first (preloaded at high priority) and fetches the video file
  after the page loads, then plays. Later slides are unchanged.
- The live swap now sends our block through the same request to adobe.com as Milo's, as one file;
  the 2026-12-02 live numbers gave ours a free round trip and are replaced (FINDINGS.md).
- Fair run, slower quarter: hero on screen 1.31 vs 1.40 s (phone), 0.94 vs 1.04 s (desktop). A
  page-head preload hint makes both blocks even and much faster on phones (0.98 s); it belongs to
  the page build, not the block.
- Floor 10/10, motion 16/16, 47/47 tests. Open: MAS fields, promo-first slide, why Chrome's LCP
  counts our text instead of the hero image.

## 34. MAS fields and the promotion, as Milo's block does it (2026-12-03)

- Read Milo's block at main (2026-12-02, same as live); `context/milo` is from 2026-10-13 and
  lacks most of this.
- CTAs: two at most (bold inside italic, italic alone), the rest dropped; a pending CTA field is
  kept and the paragraph decorated again when it lands. Fixes three "Save now" on live MAS slides.
- Card labels from MAS: a pending field goes into the card and fills there; card name, address and
  analytics label are re-read on `mas:ready`. No authored label: the card uses the slide title.
- Promotion placeholders (`promo-placeholder-slide-N` variant): slide and card tagged with
  `promo-placeholder` and a shared `data-promo-group` (merch.js' names, kept); pending ones are
  skipped by autoplay, keys and reset; a resolved first-slide promotion is shown at once.
- Failed fields retried once after 5 s (Milo's retryFailedFields).
- Loading: copied rows are made in an inert document with pictures held; all rows' pictures are
  held before unused viewports leave the page (a waiting lazy image downloads when removed); a
  picture hero is ready only once decoded, so the next slide waits.
- Tests: fixtures/mas.html with a stand-in for merch.js; check:blocks covers skip, split links,
  pending CTA, late label, promotion reveal. Floor 10/10, motion 16/16, 47/47, trim and contracts
  green.
- Live, as authored (15 loads): phone even (977 vs 972 ms p75); desktop 6 to 12% behind (645 vs
  607), following block-ready (610 vs 552). Open: desktop init cost, Chrome LCP skipping our hero
  picture, Korea free-trial rule, MEP preview clone event.

## 35. The live gaps were noise (2026-12-03)

- Timed each block live: own start-up about 5 ms for both; block-ready is the page reaching the block.
- Tested every live run: no ours-vs-Milo gap is outside the 95% range (details in FINDINGS). The
  "desktop behind" item from entry 34 is closed as not measurable; so is the earlier "6 to 10% sooner".
- `live-swap.mjs` summary now carries `compare` (median gap, 95% range, p, real) per pair; the
  dashboard says "no measurable difference" when the range crosses zero.
- Real: the page-head hint on phones (−409 ms Milo's, −278 ms ours).

## 36. Chrome's LCP skipped our hero picture: full-screen images count as background (2026-12-03)

- Live, Chrome painted our hero photo (Element Timing saw it) but never made it an LCP candidate;
  Milo's identical photo was. Ruled out one at a time: overlay, slide visibility, animation, decode,
  held/restored image address, memory cache, ancestor effects. Chrome's paint trace showed the
  photo recorded once, loaded, full size, and dropped.
- Local repro (noise photo, plain page, Chrome 158): an image covering the whole viewport, or more,
  is never LCP; one 1 px short is. Chrome treats it as page background.
- Milo's block is 0.1 px short on purpose: `--rm-lcp-height-offset`, MWPW-215812 (#7185,
  2026-11-18, after our `context/milo` pin). Ported as `--acom-rm-lcp-offset: 0.1px` on the
  viewport height (phone svh/vh and desktop vh), with the reason inline.
- Live after: ours' LCP is the hero IMG on phone (329120) and desktop (1295853), same as Milo's.
  Before, desktop fell to a video painting later, which Google's field data would have counted.
- Checks green: floor 10/10, motion 16/16, trim, contracts. Bundle unchanged (13800 B gzip).
- `live-swap.mjs` summary `compare` now tests LCP as well as hero-on-screen.

## 37. One font stack, and Milo's current block as the reference (2026-12-03)

- `context/milo` moved from the 2026-10-13 pin to Milo main (9a2df5410, 2026-12-02), the same as
  live. Against it the block's JavaScript is even (13.8 vs 13.6 KB gzip); the download gap is the
  atom styles the block carries (5.5 vs 2.5 KB).
- Style + layout traced: three font lists where Milo has one. Theme now sets Spectrum's
  `default-font-family` and `sans-font-family-stack` to Milo's body stack. Phone style + layout
  60 to 51 ms (Milo 44); total main-thread work now passes. The `1cap` trim is not the cause.
- Pause control repeated 20 times per block: no gap (`scorecard/pause-repeat.mjs`).
- Open: about seven extra start-up style passes; a shared atoms sheet for the download gap; parity
  with Milo's helpers (analytics events and labels, MEP tag, Korea free-trial, federated icons,
  localized labels). See `docs/future-notes/spectrum2-poc-pushback-and-answers.md`.


## 38. The card lockup disappeared in Storybook (2026-12-15)

Asked by: owner (screenshot: router cards with only a chevron, on every refresh).

**Cause:** the shared sheet (`acom-shared.css`) loaded after this block's sheet in the full
Storybook (another story had loaded it first). The progress bar atom's `position: relative` then won
over `.acom-rm-card-progress { position: absolute }` (same weight), so the timer sat in the card's
row, took its width, and the lockup drew 0 px: no icon, no label. Fresh single-story loads (what
`check:storybook` does) always had the order right, so nothing caught it. The same thing can happen
on adobe.com when the guard adds the shared sheet late.

**Fix:** `.acom-rm-card-progress.s2a-progress-bar`, two classes, so it wins in any order. Checked in
Chrome 159 and the test Chromium, 845 and 1690 px: every card 18 px icon, label back. Cost: Milo
page CSS 2,572 to 2,579 B (already over 2,385, the open hero question; the block's own CSS 2,256 /
2,385 holds).

**New check:** `scripts/check-sheet-order.mjs` (in check:all, needs Storybook): every adobe.com story,
styles read, the shared sheet appended last, styles read again; any change refuses. With the old rule
put back it refuses the homepage and router marquee stories; with the fix, 42 of 42 hold. It also
found the category card's lockup gap (16 to 12): category-router WORKLOG 28.

## 39. Against the design, by script (C2-56, 2026-12-17)

**New:** `scripts/overlay-router-marquee.mjs` (in check:all). Design evidence read for the first time
by script: `router-marquee` added to `scripts/blocks.mjs` (hero frames 8473:16515 / 18041 / 16973,
9944:4079), `router-marquee.figma.evidence.json` written. Ours is the Milo test page (ours.html),
motion off, the window as tall as the design's hero. Anchors: copy from the eyebrow, card row from the
hero's bottom, pause control from the row; the padding is three rows of its own.

**Fixed (ours):** at 1920 the router card was 244 wide, not 220: its max width was counted inside the
padding, Milo's own fault that d-router-card-size says we'd left. At 1440 the row is too narrow for
the max to bite, so nothing caught it. `box-sizing: border-box` on the card; CSS unchanged at 2,579 B.

**Named (27, pinned):** side and top padding (d-padding); the 1024 tile (d-tile-tablet-layout); copy
spacing, body width and the phone row's bottom space as Milo's, newly recorded as
**d-hero-copy-spacing** (pending Will, recommend the design; decide with d-padding); title and body
heights (the design draws an older Acrobat slide); the phone deck drawn scrolled to its active third
card. Matches within 1px: 16 of 23 at 1920 and 1440, 13 of 23 at 1024, 19 of 22 at 375.

**Proven:** check:prove plants buttons moved 6px and a pin moved 6px; both refused.

**Seen, not fixed:** `npm run build` stops at its first step (`build-s2`: the Spectrum checkbox contract
fails to read); the later steps run fine on their own. Logged as C2-59.

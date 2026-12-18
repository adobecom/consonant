# Scorecard findings

What each scorecard run taught us, newest first. Numbers come from the run named in the heading;
the full results are in `history.jsonl`. The Figma panel shows the newest section, so write each
item as a full sentence a reader can take on its own. Keep it factual: what was measured, what
changed, what is still open.

## 2026-12-10 · Merch card on the plans page: cards ready 250 ms sooner on a phone, same LCP

`node scorecard/merch-card-swap.mjs --loads=60`. The live CC Pro plans page, 60 loads per arm per
device, arms alternating, fresh profile each load, phone at 4x slower CPU and a 4 Mbps / 150 ms
connection. One file swapped: M@S's `/mas/libs/merch-card.js` (on Lit) against our drop-in
(`src/blocks/merch-card/mas/merch-card.mas.js`, no Lit of its own). M@S's collection, commerce.js,
prices and fragments are the page's own in both arms. Lab numbers, not field.

- Cards ready (the first card's price written): phone 2,847 ms with M@S's card, 2,597 with ours
  (middle half 2,836–2,872 against 2,592–2,610); desktop 942 against 773 (880–1,009 against 725–844).
- LCP is the same in both (phone 1,868 vs 1,864 ms, desktop 562 vs 560). The largest element is the
  page's heading or its subtitle, not a card, so the card can't move it. Both are under the Core Web Vitals line, 2.5 s.
- Layout shift: 0 on phones in both arms; desktop 0.010 vs 0.012 (the page's own header, not the cards).
  The Core Web Vitals line is 0.1.
- Main-thread blocking before cards are ready: the same (40 ms phone, 0 desktop).
- The card file: M@S's is 489 KB raw, 71 KB over the wire; ours is 45 KB raw, 7.6 KB with brotli.
  The swap served ours uncompressed (45 KB), so its timings are conservative. Lit still loads in
  both arms, because M@S's collection and sidenav import it.
- Found on the way: our shared sheet restyles other pages' sections. It carries the homepage's
  panel rules on Milo's `rounded-corners-top/-bottom` section styles, which the plans page also
  uses: 80 px of padding above its tabs and 0.07 of layout shift. The card's file leaves them out;
  the fix is backlog C2-40. Fixed 2026-12-15: the panel draws only under the homepage's rolling
  hero; with our sheet the plans page's tabs section is as Milo's (padding 0), and the homepage is
  unchanged (`scorecard/panel-scope.mjs`, one load per arm, 1440 plans; 1440, 1024, 375 home).
- Not covered yet: INP (no taps timed), other card variants, the quantity selector, modals and
  M@S's analytics events. The drop-in draws the pro variant only.

## 2026-12-09 · Whole-page CSS with all six blocks ours: 0.4 KB more than Milo's, of 108 KB

`node scorecard/ledger.mjs`, which now swaps News and Products too (all six blocks and
rich-content). One load per width on the live homepage, real Chrome, gzip sizes. Backlog C2-17.

- The page's CSS is 108.3 KB with our blocks and 107.9 KB with Milo's on desktop (108.1 vs 107.7
  on phones): 0.4 KB more, about 0.4%.
- The seven block files together: ours 15.1 KB, Milo's 14.7 KB. Ours carries the shared Spectrum 2
  sheet inside the hero's file (6.5 KB against Milo's 2.4); the other six are 1.3 KB lighter in
  total, mostly rich-content (0.9 KB against 4.5).
- Our files are used more: 65 to 89% of each file's rules on desktop against Milo's 8 to 79%;
  the whole page uses 15% of its CSS with ours and 13% with Milo's.
- Most of the page's CSS is neither's blocks: Adobe's assistant 50.3 KB (0% used on load), other
  Milo blocks 15.9 KB, Milo's site-wide sheet 11.7 KB, the messaging client 8.8 KB.
- With our blocks the page stops using 11 of Milo's site-wide rules (3.8 KB raw): headings,
  `.body-md`, `.eyebrow`, `.action-area`, `.con-button`, `.parallax-scale-down`, `.dark`. Candidates
  only once every page is ours; removing them is the platform team's call.
- Also seen: the page no longer reads Milo's `.dark` rule with our blocks, which fits C2-19 (dark
  sections are fixed colors in ours, not a theme switch).

## 2026-12-08 (night) · Social Proof: no measurable speed cost; all four blocks ours

Social Proof is a drop-in for carousel-c2 (the testimonials). Live homepage, 60 loads per arm per
width (`live-swap.mjs --loads=60 --arms=milo,ours,ours-nosp`). Ours is all four blocks and the
section headings; ours-nosp is the same with Milo's carousel-c2, so ours vs ours-nosp is Social
Proof's own cost. "Real" only when the 95% range of the difference leaves out zero.

| Hero on screen, median of 60 | Milo's blocks | Ours | Ours without Social Proof |
|---|---|---|---|
| Desktop | 555 ms | 583 ms | 553 ms |
| Phone (4x slower CPU) | 886 ms | 827 ms | 848 ms |
| Blocking time, desktop / phone | 36 / 396 ms | 36 / 393 ms | 36 / 396 ms |
| Layout shift | 0 | 0 | 0 |

- Ours against Milo's: desktop +29 ms (95% range -30 to +84), phone -52 ms (-122 to +13). Both
  ranges include zero: no measurable speed cost.
- Social Proof's own cost (ours against ours without it): desktop +30 ms (-3 to +72, rank test
  p 0.12), phone -21 ms (-83 to +57). No measurable cost, but the desktop range only just includes
  zero. The carousel sits far below the first screen, so a real effect on the hero is unlikely; a
  rerun would settle it. Not chased.
- Phone ours against Milo's leans faster (p 0.014), but the range includes zero, so it isn't
  claimed (same as 2026-12-07: cause unproven).
- Lab (`scorecard/checks/social-proof-performance.mjs`, 5 loads): 18 of 18 pass. Ours does less
  main-thread work on desktop (54.6 vs 77.4 ms) and the same on phones (212.9 vs 214.8). Block JS +
  CSS 5,421 vs 7,178 B gzip. Scrolling through (`measure-block.mjs --slug=social-proof`): ours
  does slightly more work, +4 ms desktop and +10 ms phone, with no slow frames in either; most
  likely the scroll-in animating four layers. Hover on the arrows: 43 vs 112.5 ms.
  Fixed the same night: the copy's rise now runs on the showing slide only and each slide has
  `contain: paint`; scroll work is now below Milo's (desktop 35.7 vs 40.1 ms, phone 33.2 vs 38.8,
  median of 9).
  Desktop rerun with the tuned block (60 loads per arm): ours vs Milo −7 ms (−47 to +38), Social
  Proof's own +20 (−23 to +62, p 0.29). Not real; the +30 near-miss is settled.
- CSS ledger (`ledger.mjs`, now with all four blocks swapped): the page downloads 112.0 KB of CSS
  with ours against 107.9 KB with Milo's (gzip). Social Proof's own sheet is 1.9 KB against
  carousel-c2's 2.1 KB. The rest of the difference is the shared Spectrum 2 sheet inside the hero's
  CSS, and Milo's own rich-content loading as our fallback for other heading shapes.

## 2026-12-07 (evening) · drop-ins: What's New and the section headings, no measurable speed cost

Owner's direction (C2-6): authors keep Milo's tables, block names and sections; only the code
inside swaps. What's New is now a drop-in for base-card (one block per card), and rich-content is
ours for the section-heading shape, with every other shape (quotes, the dark hero) handed back to
Milo's own rich-content. Live homepage, 60 loads per arm per width (`live-swap.mjs --loads=60
--arms=milo,ours,ours-norc`; ours-norc is ours without our rich-content):

| Hero on screen, median of 60 | Milo's blocks | Ours | Ours without our rich-content |
|---|---|---|---|
| Desktop | 483 ms | 491 ms | 510 ms |
| Phone (4x slower CPU) | 801 ms | 741 ms | 778 ms |
| Layout shift | 0 | 0 | 0 |

- **Our rich-content, its fallback's extra round trip included, costs nothing measurable** at
  either width (every ours vs ours-norc difference inside its 95% range).
- **All our blocks against Milo's: no measurable speed cost on desktop.** On phone the hero showed
  about 61 ms sooner (range 23 to 90). The headings and What's New sit below the first screen, so
  the cause is unproven; it is not a claim.
- **The category router's phone layout shift is gone** (0.01 to 0): the heading above it is ours
  now, and its section gets the shared sheet with our block before it paints.
- **Weight:** our rich-content is 1.0 KB JS and 0.5 KB CSS gzip against Milo's 3.0 and 4.6 KB.
  What's New's JS is about 2.5 KB over base-card's (near-screen video loading, the Spectrum 2 pause
  button): accepted as a named exception (d-wn-budget). Across the homepage our three blocks are
  2.0 KB lighter than Milo's; the page is 2.5 KB heavier only by the shared sheet's 4.4 KB, whose
  1.7 KB of tokens goes when the page carries one token set (backlog C2-10).

## 2026-12-07 · What's New, the third block: no measurable speed cost

What's New as one block (before the drop-in above), against Milo's rich-content and four
base-cards. Lab (this machine, the Milo test pages, medians of 7): less main-thread work on load
(desktop 97.6 vs 101 ms, phone 406.4 vs 424.6), scroll (desktop 45.7 vs 56.3, phone 98.2 vs 132.3)
and hover (70.3 vs 93.1); half the bytes (5,282 B in 2 requests vs 9,666 B in 4). DOM nodes 75
against 69 is the one fail: the chevron stays an inline SVG (owner, d-wn-nodes). Live homepage, 60
loads per arm per width (`--arms=milo,ours,ours-two`):

- **Phone: no measurable difference anywhere.**
- **Desktop:** with our What's New the hero showed about 40 ms sooner (ours vs ours-two -46 ms,
  range -68 to -22). What's New is far below the first screen, so the cause is unproven; the owner
  chose not to isolate it, and it is not quoted.
- **Claim:** "With all three blocks ours, What's New shows no measurable speed cost against Milo's
  own blocks on the live adobe.com homepage, phone and desktop (60 loads each, lab conditions)."

## 2026-12-05 (late night) · the sheet ships with the first block; the claim holds for the build

Owner's call: the shared sheet ships inside the hero's CSS (defs milo["carries-shared-sheet"]),
with no head link; every block checks for it and loads /styles/acom-shared.css once if missing.
Live homepage, 60 loads per arm, the build as shipped:

| Hero on screen, median of 60 | Milo's blocks | Ours, as built |
|---|---|---|
| Desktop | 586 ms | 568 ms (range -59 to 27) |
| Phone (4x slower CPU) | 915 ms | 862 ms (range -107 to 15) |
| Layout shift | 0 | 0 |

- **No measurable difference at either width.** The claim now describes what ships.
- Category router JS for Milo is exactly at budget (2835 / 2835 B): the guard cost about 140 B;
  splitAlt became altVideo (the alt's text was never used) to make room.
- The live test's shim had to accept `async` decorate; the first check drew nothing of ours.

## 2026-12-05 (night) · the claim: no measurable speed cost on the live homepage

The live homepage, 60 loads per arm, arms interleaved, headed Chrome, both blocks swapped.
Three arms: Milo's blocks; ours with the shared sheet linked in the head (as built today); ours
with the shared sheet carried inside the hero's own CSS file and no head link (`ours-onefile`).

| Hero on screen, median of 60 | Milo's blocks | Ours, head link | Ours, one file |
|---|---|---|---|
| Desktop | 504 ms | 553 ms (+57) | 499 ms (-7) |
| Phone (4x slower CPU) | 771 ms | 787 ms (+18) | 753 ms (-14) |
| Layout shift, both | 0 | 0 | 0 |

- **One file: no measurable difference from Milo's blocks at either width** (desktop range -46
  to 50 ms, phone -78 to 26). This is the claim, for this setup.
- **The head link was the desktop gap.** One file against the head link: 64 ms sooner on
  desktop (range 2 to 108, real), 32 sooner on phone (edge). First paint moves the same way.
- **Why:** a sheet linked in the head is one more file the browser must have before it draws
  anything. Milo already waits for the first block's own CSS before showing the page, so CSS
  inside that file adds no wait.
- **What it changes:** the ask to the platform team is no longer "link our sheet in the head",
  but "load the shared sheet with the first block on the page". Open: pages whose first block
  isn't ours, and blocks after the first (the sheet must be there once, before any of them).
- Tooling: `live-swap.mjs` survives a network error inside a request and drops loads where the
  page never drew. One earlier phone run (load 28 blank) was discarded.

## 2026-12-05 (evening) · is it the shared sheet's head link?

Desktop, 20 loads per arm, four arms interleaved (`--arms=milo,ours,milo+head,ours-inline`).

| Arm | Hero on screen, median | Against Milo's blocks |
|---|---|---|
| Milo's blocks | 448 ms | — |
| Ours (shared sheet linked in the head) | 473 ms | +21 ms, no measurable difference (range -33 to 88) |
| Milo's blocks + our head link | 486 ms | +42 ms, at the edge (range -4 to 94, p 0.058) |
| Ours, shared sheet written into the head (no request) | 464 ms | +25 ms, no measurable difference |

- **In this run nothing is a measurable difference**, ours included. Across today's six desktop
  runs ours was 21 to 60 ms later; the gap is at the edge of what 20 loads can resolve.
- **The head link is the likeliest contributor:** adding it to Milo's own page slowed Milo's hero
  by about as much as the gap (42 ms), close to measurable.
- **The download isn't the cost:** writing the sheet into the head made no difference against
  linking it (-4 ms). If the sheet costs anything, it is its 4.2 KB of CSS before first paint, not
  the round trip.
- **To settle it:** more loads (60 per arm narrows the range to about ±30 ms), or a smaller
  sheet in the head (only what the first screen needs).

## 2026-12-05 · live swap with both blocks, and the ledger again

The live homepage, 20 loads per arm, interleaved, headed Chrome (`node scorecard/live-swap.mjs`).
Until today the live swap only ever swapped the hero; it now swaps the category router too
(`--hero-only` or the arm `ours-hero` keep Milo's).

| Live homepage, median of 20 | Milo's blocks | Ours | Verdict |
|---|---|---|---|
| Phone, hero on screen | 917 ms | 956 ms | no measurable difference (range -120 to 198) |
| Desktop, hero on screen | 456 to 513 ms | 512 to 579 ms | ours 35 to 60 ms later in 4 of 5 runs; flagged real in 2 |
| Layout shift, both | 0 | 0 | same |

- **Not the category router.** One desktop run with three arms interleaved: Milo's blocks 493 ms,
  ours 528, our hero with Milo's category router 568. Swapping the category router in made no
  measurable difference (-34 ms, range -126 to 41).
- **First paint moves with it** (532 vs 560 ms), so the delay starts before either block draws:
  the likeliest cause is our shared sheet, linked in the head, which blocks the first paint and
  costs a round trip. Not yet proven; next: an arm without the head link.
- **Fixed on the way, both live-only:** the category router's heading was hidden under Milo's
  section background layer (the live section authors a white background; the test pages now do
  too); and its five posters loaded at page start wherever the block was, because a video's
  poster can't wait. They now load within a screen of view, as Milo's lazy pictures do.
- **Ledger:** 111.0 vs 107.3 KB of CSS on the page (ours 3.7 KB heavier, was 2.5 on
  2026-12-03). The shared sheet grew to 4.2 KB (the page panel and hero roll-over); the category
  router block is 2.5 vs Milo's 3.0 KB. Milo's site-wide sheet still frees nothing.

## 2026-12-03 · page ledger with two blocks: the hero and the category router

The live homepage (`node scorecard/ledger.mjs`): Milo's hero and category router, against ours with
the shared Spectrum 2 sheet linked in the head. CSS only, gzip. The two screen sizes agree.

| Stylesheet | Milo's blocks | Ours |
|---|---|---|
| Category router block | 3.0 KB | 2.0 KB |
| Hero block | 2.4 KB | 2.5 KB |
| acom shared Spectrum 2 sheet | — | 3.6 KB |
| Milo site-wide (c2/styles.css) | 11.6 KB | 11.6 KB |
| **Whole page** | **107.3 KB** | **109.8 KB** |

- **2.5 KB heavier with both blocks**, down from 3 KB with the hero alone. The shared sheet is paid
  once; each block after it is lighter than Milo's (the category router by 1.0 KB).
- **Milo's site-wide sheet frees nothing:** 0 rules stop being used. The rest of the page still
  uses them, and the sheet loads either way. Our blocks read 5 fewer of Milo's 452 tokens (199 →
  194).
- **Where the page gets lighter:** only when Milo's site-wide sheet shrinks. That means retiring
  its tokens and rules as blocks move over, which is the platform team's call, through Mariah.
  At about 1 KB saved per block, the shared sheet pays for itself around the fourth block.
- The category router renders on live adobe.com with the real pictures and videos (checked at
  1440 and 390); the video's URL never reaches the page.
- Scripts aren't in this table. The category router's script is 254 B over Milo's.

## 2026-12-03 · one shared Spectrum 2 layer, three tiers: built

Owner's call, Mariah on board: one shared system, only what's needed, no repeats, three tiers.

**Tiers** (`scripts/token-tiers.mjs`, enforced by `build-tokens.mjs`): Spectrum's tier for each token is
read from its own source (a `component` field → component; points at another token → semantic; a
raw value → primitive). Ours each carry `tier`, and `part` when they're a component's. The build
refuses a token pointing up a tier, a block borrowing another block's component token, a color or
spacing Spectrum already ships (compared with the CSS that ships, not the token source: the two are
different releases), and a component token nothing reads.

What it found and fixed, in tokens/theme.json:
- 6 button tokens read by nothing, removed (the build was trimming them already).
- 4 values Spectrum ships under its own name, now pointing at it: the solid button's hover
  (`transparent-neutral-800`, both modes), dark accent and accent hover (`static-blue-900`,
  `static-blue-1000`), the button's inline padding (`spacing-400`).
- `blue-1100` renamed `static-blue-1100` (Spectrum's light value held in both modes; Spectrum's
  static blues stop at 1000).

**Two files** (`build-blocks.mjs`): `milo/styles/acom-shared.css` (Spectrum's primitives and
semantics, our semantic layer, the shared atoms; one copy for every block; must be linked in the
head) and each block's own file (its rules and its component tokens). The build refuses a name
defined in both.

| Router marquee, gzip | One file (before) | Split |
|---|---|---|
| Block JS + CSS, ours vs Milo's block (scorecard, like for like) | 19,363 vs 16,186 B | **16,396 vs 16,186 B** |
| Block CSS | 5,549 B | 2,572 B |
| Shared sheet | — | 3,499 B |

- The gap is 210 B: 125 B of script, about 85 B of CSS (the block's own component tokens now ship
  with it).
- With one block the total is ~500 B more than one file. The saving starts with the second block.
- Overridden Spectrum values no longer ship (only the winning value is kept): the Spectrum variable
  font's name is gone from what we send.
- Unchanged: visual parity, layout shift, accessibility floor, trim (7,826 snapshots), motion
  16/16. Desktop style + layout passes; phone still fails (51.6 vs 43.2 ms; a separate cause).
- The live swap and the ledger link the shared sheet in the head for our arm; its request goes out
  to adobe.com and back like our block's files. `shared-sheet.mjs` (the experiment) is retired.

## 2026-12-03 · page ledger: what the live homepage's CSS is, and what swapping the hero removes

`node scorecard/ledger.mjs` loads live adobe.com (headed Chrome, beacons blocked, promo left out)
with Milo's hero and with ours, records Chrome's CSS coverage while scrolling the whole page, and
sorts every stylesheet by owner. Result in `generated/scorecard/ledger.json`. Milo is only read.

| Stylesheet (gzip) | Size | Rules used, desktop / phone |
|---|---|---|
| Adobe assistant (cdn.prod.assistant.adobe.com, not Milo) | 50.3 KB | 0% / 0% |
| Milo site-wide `c2/styles.css` (also holds Milo's 452 tokens) | 11.6 KB | 58% / 51% |
| Adobe messaging client (not Milo) | 8.6 KB | 4% / 4% |
| Universal nav (not Milo) | 4.1 KB | 18% / 18% |
| Other Milo blocks (rich-content 4.7, section-metadata 4.3, footer 3.9, modal 2.6, …) | 25.0 KB | 29% / 19% |
| Category router (`elastic-carousel.css`) | 3.0 KB | 39% / 55% |
| Hero: Milo's / ours | 2.4 / 5.4 KB | 45% / 66% (desktop) |
| **Total** | **107 KB with Milo's hero, 110 KB with ours** | 13% / 11% |

- **Swapping the hero alone frees nothing in Milo's site-wide sheet.** No rule Milo's hero used goes
  unused with ours; 4 to 5 fewer of Milo's tokens are read. Milo's hero keeps its styles in its own
  file, which the swap already replaces. So today the page is 3 KB heavier with ours, as the
  block-to-block comparison said.
- **The homepage doesn't load Milo's `s2a-tokens.css` or base `styles.css`.** Its tokens are inside
  `c2/styles.css`. (Corrects a figure given in conversation the same day.)
- **Half the page's CSS is the Adobe assistant's**, 50 KB, none of it used at load. It carries its
  own Spectrum 2 token set (939 tokens, `--s2-*` names, scoped to `.leo-ui.spectrum--light`). Not
  Milo's and not ours; it belongs to the assistant's team. Not yet measured: whether it loads before
  or after the page is usable.
- **Where removal could pay, as Milo blocks are replaced:** the blocks' own files go with them; the
  site-wide sheet shrinks only if its rules are used by nothing else on adobe.com (platform's call).
- What "unused" means: not matched during this load. Hover, other widths and other pages count as
  unused here. Candidates, not deletions.
- Read the "tokens read" column with care: reach is counted by name across all sheets, so a name
  two sheets share counts once for both.

## 2026-12-03 · experiment: a shared sheet for the Spectrum 2 parts (not shipped)

`node scorecard/shared-sheet.mjs 11` splits the built block stylesheet on its way to the browser:
the block's own rules in one file, the button, action button, progress bar, lockup and tokens in
another. Nothing in the build changed. Result in `generated/scorecard/shared-sheet.json`.

| Stylesheet, gzip | |
|---|---|
| Today, one file | 5,565 B |
| The block's own rules | 2,356 B (Milo's block: 2,505 B) |
| The shared parts | 3,640 B |

| 11 loads, medians | Main content, phone / desktop | Layout shift, phone | Style + layout, phone |
|---|---|---|---|
| Milo's block | 132 / 48 ms | 0 | 44 ms |
| Ours today, one file | 124 / 48 ms | 0 | 51 ms |
| Shared sheet linked in the page head | 132 / 52 ms | 0 | 52 ms |
| Shared sheet requested by the block's script | 112 / 52 ms | **0.497** | 59 ms |

- With the shared parts out, the block's own stylesheet is a little smaller than Milo's. Like for
  like, the download gap closes.
- The shared sheet has to be in the page head. Linked there, the page is pixel-identical to today
  and nothing shifts. Requested by the block's script, the block paints unstyled first and jumps
  (layout shift 0.497, poor).
- Costs, stated plainly: on a page with one block the total is slightly more, not less (two files
  compress to 5,996 B against 5,565 B) and it is one more request. The 4 to 8 ms differences in main
  content are within what this local test can tell apart. The saving only starts with the second
  block that uses the same parts.
- So this is a page-head change, which is platform's to make. Not built into `build-blocks.mjs`
  until that is agreed.

## 2026-12-03 · style and layout: the buttons named fonts adobe.com never loads (fixed)

Traced with `scorecard/style-attrib.mjs` (Chrome's own counters, 11 alternating loads) and a
timeline trace. Phone, 4x slower CPU, style + layout:

| | Ours | Milo's current |
|---|---|---|
| Before | 60 ms | 44 ms |
| After the font fix | 51 ms | 44 ms |

- **Cause found:** our text used three font lists where Milo's uses one. Spectrum's button and
  action button name "Adobe Clean Spectrum VF" first, which adobe.com doesn't load, and our own
  override used a third, shorter list. Resolving the extra lists cost about 10 ms of layout.
- **Fix:** in `tokens/theme.json`, Spectrum's two font slots (`default-font-family`,
  `sans-font-family-stack`) now hold adobe.com's one stack, written exactly as Milo's. No block code
  changed. Checks after: tests 47/47, floor 10/10, motion 16/16, trim identical (7,826 snapshots),
  visual parity, accessibility and layout shift all pass.
- **Not the cause:** the card label's `1cap` trim. It only moves font work from layout into style;
  the total is the same with a fixed margin (tested again).
- **Tried and dropped:** measuring the controls once at start instead of three times. No
  measurable gain, 144 B more script.
- **Scorecard now:** 3 fails, down from 5. Total main-thread work passes on phone and desktop
  (188 vs 174 ms, 47 vs 45 ms). Still failing: style + layout, 51 vs 45 ms phone and 13 vs 11 ms
  desktop (13% and 20% over; the rule allows 10%), and download size. What is left is about seven
  more small style passes than Milo's during start-up; not yet traced to one cause.

## 2026-12-03 · first full run against Milo's current block (main, 9a2df5410)

51 pass, 5 fail, on this laptop. Same content, both blocks on the test page.

| | Ours | Milo's current | |
|---|---|---|---|
| Main content, phone | 132 ms | 140 ms | pass |
| Main content, desktop | 52 ms | 52 ms | pass |
| Pause control response, phone / desktop | 56 / 56 ms | 48 / 64 ms | pass |
| Page elements | 149 | 393 | pass |
| Block download, gzip | 19,363 B | 16,186 B | fail |
| Style + layout, phone / desktop | 59 / 16.5 ms | 43.2 / 11 ms | fail |
| All main-thread work, phone / desktop | 188.8 / 51 ms | 168.9 / 45 ms | fail |

The five fails are three things: download (shared styles), style + layout (the card labels' text
trim), and total main-thread work, which is about 12% over on both widths and mostly follows the
style + layout gap. Accessibility, layout shift at eight widths, Lighthouse and visual parity pass.

## 2026-12-03 · why the block download grew 3.8 KB, and the Milo copy we compare against is old

The last local scorecard run (Dec 3, 00:46 UTC) measured our block at 15,583 B gzip; CI and a local
rerun now measure 19,363 B. The build logs show where it came from. All of it is the block's own
JavaScript; CSS moved by 51 B.

| Change (work log) | JS, gzip |
|---|---|
| Last scorecard run | about 10,100 B |
| Poster-first video and loading fixes (33) | 10,869 B (+0.8 KB) |
| MAS fields, CTA rule, promo slides, held pictures (34) | 13,241 B (+2.4 KB) |
| Failed-field retry, LCP offset and follow-ups (34 to 36) | 13,800 B (+0.6 KB) |

These are behaviors Milo's live block has too. Our comparison doesn't show that: the harness loads
Milo's block from `context/milo`, pinned 2026-10-13, before Milo added them. Milo's block at main
(the same as live), fetched today:

| gzip | Ours | Milo, Oct 13 copy (scorecard) | Milo, main / live |
|---|---|---|---|
| JS | 13,800 B | 12,200 B | 13,628 B |
| CSS | 5,524 B | 2,390 B | 2,512 B |
| Total | 19,363 B | 14,573 B | 16,140 B |

Against the live block, our JavaScript is within 0.2 KB. The remaining 3.2 KB gap is CSS: our
block carries its Spectrum 2 button, action button, progress bar and lockup styles, which Milo's
block takes from Milo's site-wide styles.css (not counted). Open: compare against Milo main, not the
October pin (`context/milo` is reference only and needs the owner's call to move).

## 2026-12-03 · the pause control is no slower than Milo's (repeated)

The first CI scorecard run had ours at 56 ms against Milo's 32 ms on desktop and 72 against 24 on
phone, from one load each. Repeated here, 20 alternating loads per block per width
(`node scorecard/pause-repeat.mjs 20`, result in `generated/scorecard/pause-repeat.json`):

| | Ours, median | Milo's, median | Gap, 95% range |
|---|---|---|---|
| Desktop | 56 ms | 56 ms | 0 to 0 ms |
| Phone, 4x slower CPU | 56 ms | 56 ms | -8 to 8 ms |

Both blocks land on the same 48–64 ms values (the browser reports in 8 ms steps). The CI numbers
were single-load noise on a shared runner. Not yet re-run on CI.

## 2026-12-03 · Google's loading score: ours now counted, and even

Chrome treats an image covering the whole viewport (or more) as background and never makes it
LCP (local repro, Chrome 158: full height or taller, not counted; 1 px short, counted). Our hero
was exactly full height, so Chrome fell back to the title (phone) or a later video (desktop).
Milo's block is 0.1 px short on purpose (MWPW-215812, `--rm-lcp-height-offset`, 2026-11-18). Ours
now does the same (`--acom-rm-lcp-offset`, WORKLOG 36).

Rerun, as authored, 15 loads per block per device: LCP is the hero IMG in all 60 loads.

| Ours − Milo's, typical load | Phone | Desktop |
|---|---|---|
| Hero on screen | +20 ms, range −57 to +49, p 0.68 | +48 ms, range −25 to +126, p 0.42 |
| LCP (Google's score) | +20 ms, range −52 to +48, p 0.74 | +36 ms, range −28 to +120, p 0.56 |

No measurable difference on either. Blocking time, layout shift and errors the same. Previous run
kept as `generated/scorecard/live-swap/*-run7-authored-no-lcp-offset.json`.

## 2026-12-03 · correction: on the live page, the blocks can't be told apart

Every live block-vs-block gap reported so far is inside the load-to-load noise. Tested on the
loads themselves (difference of medians, 95% bootstrap range, rank test; now in
`live-swap.mjs`'s summary as `compare`):

| Run | Phone, ours − Milo's (median) | Desktop |
|---|---|---|
| As authored, 2026-12-03 | +6 ms, range −131 to +127, p 0.92 | +65 ms, range −25 to +133, p 0.10 |
| Promo off, fair, 2026-12-03 | −100 ms, range −256 to +104, p 0.29 | −68 ms, range −232 to +139, p 0.42 |
| Promo off, run 3, 2026-12-02 | −91 ms, range −189 to +77, p 0.29 | −52 ms, range −226 to +297, p 0.91 |

- So "6 to 10% sooner" (promo off) and "6 to 12% behind on desktop" (as authored) were both noise.
  What holds: on the live page, ours is even with Milo's.
- Each block's own start-up is about 5 ms (timed live with `SWAP_DEBUG=1`); nearly all of "block
  ready" is the page reaching the block (promo row, MAS fields), the same for both.
- The only result bigger than the noise: the page-head preload hint on phones, Milo's block −409 ms
  (range −559 to −230), ours −278 ms (−425 to −87). On desktop it made no measurable difference.
- To resolve a 5% gap would take far more loads (roughly 150 a side at this spread); not worth it
  while the gaps that matter are page-level.

## 2026-12-03 · live swap as visitors get it: MAS text and the Cyber Monday promo, in both blocks

`scorecard/live-swap.mjs --loads=15 --as-authored --arms=milo,ours`: the homepage exactly as authored,
merchandising (MAS) fields, prices and the live promo campaign included, in both arms. Our block now
reads MAS fields and takes the promotion as Milo's does (WORKLOG 34). The hero here is the promo
slide's picture (a still image on desktop too, so the poster-first gain below doesn't apply).

### Future state (ours on Spectrum 2), slower quarter of loads (median in brackets)
- Phone, hero on screen: ours 977 ms vs Milo's 972 ms (836 vs 830). Even.
- Desktop, hero on screen: ours 645 ms vs Milo's 607 ms (605 vs 540). Not a measurable difference
  (see the correction above). Ours ships more script (13.8 vs 12.2 KB gzip, Milo bundle with atoms).
- Main thread blocked, layout shift, script errors: the same for both (shift 0.23 phone, 0.05
  desktop, both from the promo bar above the page).
- Google's largest-contentful-paint still can't compare them: Chrome counts the hero picture for
  Milo's, and for ours a line of text (phone) or, on desktop, sometimes a video that paints later
  (desktop p75 908 vs 632 ms). Why Chrome skips our hero picture is the next thing to find out: it
  would show in Google's field numbers once ours is live.

### What the live test found in our block (all fixed)
- MAS CTA authored as split links (`ctas[`, **label**, `]`) resolved to three "Save now" buttons;
  Milo's block keeps only the primary and secondary. Ours now does the same.
- Copying the smaller-screen rows for desktop, and taking unused rows out of the page, started
  downloads of the promotion's phone image (102 KB at desktop width). Ours now holds every row's
  pictures first.
- With a picture hero, the next slide's video warmed up before the hero had painted. Ours now waits
  for the hero image to decode.

### Not done
- Korea's free-trial rule (`shouldBlockFreeTrialLinks`) needs Milo's utils; ours doesn't import them.
- MEP preview's clone event (`cloneWithPreviewMetadata`) likewise.
- `context/milo` is pinned to 2026-10-13; live and Milo's main are 2026-12-02 and differ in the
  router marquee's MAS handling. This work read main (`git show origin/main:...`).

### Previous run (promo off, resolved text): superseded for the block comparison
Ours 1.31 vs 1.40 s (phone) and 0.94 vs 1.04 s (desktop) on a video hero with the promo off. That
measured the poster-first change; the as-authored run above is the comparison to quote.

## 2026-12-03 · live swap, fair run: ours vs Milo's in the real adobe.com homepage

`scorecard/live-swap.mjs --loads=15 --arms=milo,ours,milo+hint,ours+hint`, fresh browser each
load, arms rotating, phone with a 4x slower processor. Same resolved hero text and the live images
and videos in every arm (the live hero reads its text from MAS, which ours doesn't yet); the Black
Friday promo campaign off in all arms (Milo's block makes a late promo slide 1, ours doesn't yet);
analytics and logging calls blocked. Our block's files now take the same real request to
adobe.com as Milo's, as one file.

### Correction
- The 2026-12-02 live numbers (hero 1.22 vs 1.28 s phone, 1.72 vs 1.53 s desktop) gave our block a
  free network round trip: its files were served from the test machine, Milo's came from
  adobe.com. They are replaced by this run.

### Future state (ours on Spectrum 2), slower quarter of loads (75th percentile)
- Phone, hero photo on screen: ours 1.31 s vs Milo's 1.40 s (median 1.17 vs 1.27 s). Block ready
  0.91 vs 0.94 s; main thread blocked 383 vs 359 ms.
- Desktop, hero (poster) on screen: ours 0.94 s vs Milo's 1.04 s (median 0.72 vs 0.79 s). Block
  ready 0.91 vs 1.02 s; main thread blocked 38 vs 39 ms.
- Layout shift 0 and no script errors in every arm. With 15 loads a side, a 6 to 10% edge is
  small; it is consistent across both devices and both the median and the slower quarter.
- Changes behind it: live hero videos now play (`data-video-source`); the next slide waits for the
  hero; the hero video shows its poster first (high priority) and fetches the video after the
  page loads. That closed the earlier desktop gap.
- A page-head preload hint for the hero picture is the bigger lever, and it is the page's, not the
  block's: phone hero 1.40 to 0.98 s for Milo's block, 1.31 to 0.98 s for ours. With it, the two
  blocks are even (phone 0.98 vs 0.98 s, desktop 0.96 vs 0.93 s). A page build that knows the
  first slide can write it; a Milo block can't.
- Google's largest-contentful-paint still can't compare the blocks: Chrome counts a line of text
  for ours and the photo or video for Milo's. Unexplained; the test times the hero directly.
- Gaps to close before ours can ship: MAS fields, and the promo-first slide.

### Current Milo (live adobe.com)
- The Black Friday / Cyber Monday promo campaign is what shifts the phone page: 0.233 with it, 0
  without, the same for both blocks. Field data shows 0.28 for real phone visits.

## 2026-12-02 · correction: the test page now loads like production

### Fixed (the harness, not a block)
- Our two test pages lacked the first line of Milo's head.html, `body { display: none; }`, which
  every adobe.com page ships. Without it, raw content sometimes painted before any block had
  decorated it: a 0.3 to 0.45 layout shift on both blocks, on most loads in a busy run. With it,
  layout shift is 0 at all 8 widths, on every load, for both blocks.
- This corrects two earlier lines. Lighthouse on a simulated phone is 98 vs 98, not 93 vs 89:
  that gap came from the harness. The "1 load in 12" loader note no longer applies.
- Still true after the fix: Lighthouse accessibility on a phone is 100 vs Milo's 94; the card-row
  fix holds (without it, the 0.18 shift at 1280-1400px comes back; it costs no speed index).

## 2026-12-02 · first field data: the live homepage today (Milo)

### Current Milo (live adobe.com)
- On phones, the live homepage misses Google's "good" line on all three Core Web Vitals for real
  Chrome visits (Nov 3-30): largest paint 3.5 s (good is under 2.5), interaction 253 ms (under
  200), layout shift 0.28 (under 0.1; 0.28 is "poor").
- The homepage's phone layout shift (0.28) is far worse than adobe.com's as a whole (0.08), so
  it comes from something on the homepage itself.
- On desktop the homepage passes all three (2.2 s, 103 ms, 0.05).
- PageSpeed Insights, on Google's servers: phone score 34, 1.6 s of blocking time, 8.4 MB;
  desktop score 57, 23.9 MB.

## 2026-12-02 · lab, remote lab and field (router marquee)

### Fixed
- Our card row shifted after load between 1280 and about 1440px wide (layout shift 0.18, "poor"
  is over 0.25, "good" under 0.1). The script measured the row before its CSS had applied. The
  controls now stay hidden until they are placed. Lighthouse desktop went from 91 to 100, level
  with Milo's own block. The width sweep is now part of the scorecard, because 1440 alone read 0.

### Better than Milo's own
- Lighthouse accessibility on a simulated phone: 100 vs 94. (The 93 vs 89 score read here was
  the harness; see the correction above.)

### Open
- About 1 load in 12, on either block, the test page paints the authored rows before a block has
  decorated them (a 0.3 to 0.4 shift in the first ~12 ms). That is the loader, not a block.
- Field and remote-lab numbers for the live homepage wait on a Google API key; private field
  data (AEM RUM, Lana, Contentsquare, Analytics, Akamai) waits on access. See MEASUREMENT.md.

## 2026-12-02 · first runs (router marquee)

### Fixed
- The reset button sat inside the card tablist, which axe rates critical at phone width. The tabs
  now have their own wrapper; the block looks the same (0.000% of pixels changed).

### Better than Milo's own
- Largest paint is faster: 140 vs 164 ms on a phone, 56 vs 60 ms on desktop.
- The block builds 149 DOM nodes; Milo's builds 393.
- No axe problems in either block; no layout shift or blocking time in either.

### Open
- Style + layout is 18.6 vs 13.3 ms on desktop. The cause is the card label's 1cap trim. A fixed
  margin only moved the cost into layout, so it stays until a better trim is chosen.
- Block bytes are 15.3 vs 14.6 KB gzip. Not like for like yet: Milo's block also relies on button
  and token CSS in Milo's global stylesheet, which this line doesn't count.

### Current Milo (MWPW-206973)
- Shipping css/dev instead of css/core through Milo's own sync changes no pixels at phone, tablet
  or desktop width, keeps the same largest paint, and adds 1.5 KB gzip.

## All six blocks, as authored, 60 loads (2026-12-09)

`live-swap.mjs --as-authored --arms=milo,ours --loads=60 --background`: the live homepage exactly as
authored (merchandising fields resolved live, the promo row taken), all six of our blocks against
Milo's own, 60 loads per arm per width, arms interleaved. Run with the window off screen
(`--background`, Chrome's hidden-window slowdowns turned off) while the machine was in use.
Every load drew; no page errors; no merchandising link left unresolved in the check pass.

| Width | Hero shown | LCP | Blocking time |
|---|---|---|---|
| Phone | −6 ms, range −34 to +23, p 0.71: no difference | −8 ms, range −40 to +18: no difference | −14 ms, range −24 to −8: ours less |
| Desktop | −37 ms, range −73 to −1, p 0.10 | −46 ms, range −84 to −10, p 0.03 | 0: no difference |

- Claim, unchanged: **no measurable speed cost**, now with the page as authored and all six blocks.
- Desktop came out ahead for ours in this run. Earlier runs' "sooner" readings did not repeat
  (2026-12-03), and this one ran while the machine was in use, so it is not claimed.
- Summary: `generated/scorecard/live-swap/summary-as-authored-six-2026-12-09.json`.
  `summary.json` is put back to the pre-resolved run of 2026-12-09 (the dashboard's reference).

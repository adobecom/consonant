# What's New — work log

The homepage's third block ("Explore what's new."), rebuilt with the block-rebuild skills
(`.claude/skills/rebuild-block`, profile `acom`). Newest entries at the bottom.

## 1. What Milo's What's New does on the live page (2026-12-06)

- **Who asked:** the owner ("do it": start the third block with the new skills).
- **Authoring:** fragment `homepage/fragments/loggedout/redesign/default/explore-whats-new/`.
  Three sections: a `rich-content center container` heading (eyebrow "Features and Releases",
  h2, body-lg), one `base-card full-width featured`, then three `base-card`s (section
  `base-card-section three-up container wide parallax-stagger-ltr`). Each card: `.foreground`
  (h3 heading-5, p body-md, a standalone link "Explore …") and `.media` (a picture, or for the
  featured card an autoplaying looped video with a play/pause button, plus a 24px product icon
  16px in from the corner). Saved: `src/blocks/whats-new/fixtures/milo-layout.json`,
  `milo-scroll.json`; screenshots in `test-assets/screenshots/whats-new*` (gitignored).
- **Sizes (rest):**

  | Width | Content | Featured media | Three-up card | Heading / body |
  |---|---|---|---|---|
  | 1920 | 1600 (160 margins) | 1600x717 (2.2:1) | 528, media 4:3, gap 8 | 56 / 20 |
  | 1440 | 1200 | 1200x538 | 395 | 56 / 20 |
  | 1024 | 853 | 853x382 | 279 | 48 / 18 |
  | 375 | 327, stacked | 327x246 | 327 | 32 / 16 |

  Card copy padding 16 at every width (featured bottom 64 / 40). Card titles 24/24/20/18.
- **Corners:** not a border radius. A clip (`inset(0 round --s2a-border-radius-md)`, 16px); on
  the featured card it grows from 0 to 16 as the card scrolls in.
- **Motion** (scroll-driven, `ViewTimeline`, range `entry`):
  - desktop: the three cards stagger left to right: they enter 72 / 156 / 264px low and settle
    into one row by the time it reaches the top of the screen;
  - pictures sit 10% oversized and scale down as they enter (`parallax-scale-down`);
  - the featured card's corners grow 0 → 16;
  - phone: no stagger, the scale-down and corners only;
  - reduced motion: nothing animates; cards rest in one row, corners at 16.
- **Hover** (desktop): the three cards' pictures scale to 1.03 over 0.75s. The featured card has
  no hover.
- **Loading:** pictures lazy; the featured video autoplays, muted, looped, with a pause button
  (WCAG 2.2.2 Pause, Stop, Hide — keep it).
- **Scroll cost** (one pass through the block): desktop style 72 ms, layout 1.7 ms; phone at 4x
  slower CPU style 351 ms, layout 31 ms, p95 frame 23 ms. With reduced motion: 25 and 165 ms.
  Milo's own numbers to beat.

## 2. The design against Milo, and what we can reuse (2026-12-06)

- **Design read:** `contracts/acom/whats-new/whats-new.figma.evidence.json` (frames in
  `scripts/blocks.mjs`), Home — Final, "Section - What's New" at 1920/1440/1024/375.
- **Where the design differs (design wins for looks):**
  1. Content width: 1480 / 1192 / 848 / 327 (Milo 1600 / 1200 / 853 / 327). At 1920 the design is
     120px narrower (220 side padding against Milo's 160).
  2. Three-up cards 488 / 392 / 277 wide (Milo 528 / 395 / 279), gap 8 in both.
  3. Card copy padding 24 at 1920 and 1440, 16 at the sides at 1024 and 375 (Milo 16 everywhere);
     product icon 24px in (Milo 16).
  4. Gaps: heading → featured → row 64 at 1920/1440, 40 at 1024, 32 at 375; Milo's featured
     card ends in 64 (40) of its own padding, then the row.
  5. Corners 16 at rest in both.
- **Questions:**
  - *Design:* body-lg is 20 at every width in the design; Milo steps it 20 / 20 / 18 / 16. Card
    titles: design 24 everywhere (one 375 title is an untokened 18); Milo 24 / 24 / 20 / 18.
    Same 1024 / phone type question as the category router's.
  - *Design:* the design draws no hover. Keep Milo's picture zoom (1.03) on the three cards?
    Recommend yes (behavior follows the reference).
  - *Design:* the design's heading frame has a hidden "Buttons" row. Not built unless design says.
  - *Content:* the design's card copy is older than the live copy ("Upscale images instantly…" vs
    "Make it unmistakably yours in Firefly."). Live content wins; the block reads whatever is
    authored.
- **Behavior follows Milo:** the stagger, the scale-down, the corner grow, phone without stagger,
  reduced motion, lazy pictures, the autoplay video with its pause control.
- **What already exists:**
  - the heading: the category router's intro (heading-2, body-lg) plus an **eyebrow** (type role
    `eyebrow` in the design; check it's in our type roles before building);
  - the page panel (white, `src/page/panel.css`): this block sits inside it;
  - the play/pause control: the `action-button` atom's media-control override (the hero's);
  - the product icon: the lockup's icon part, without its label (check, or a plain 24px picture);
  - the standalone link with its chevron: check Spectrum 2's link before making our own.
- **New:** a card (media + copy, featured and plain). Check whether Spectrum 2 ships a card that
  fits before making an acom card atom; record the search either way (`no-s2-match`).
- **Tooling:** this is the third block, so the evidence scripts now take `--slug`
  (`scripts/blocks.mjs`, `read-figma-block.mjs`, `read-milo-block.mjs`, `record-milo-block.mjs`,
  `fetch-block-fragment.mjs`). The generic Figma reader writes the same category router evidence
  as the old one.
- **Not done:** the "rest" layout shot was taken before the stagger settled (three-up y is mid-stagger in
  `milo-layout.json`); widths, sizes and type are right, row y comes from the reduced-motion
  recording. Fix in the reader before the overlay stage.
- **Next:** owner signs off, then block-build.

## 3. Live content and media saved; working defaults (2026-12-06)

- **Who asked:** the owner ("run them for me").
- `fixtures/live-fragment.plain.html` saved and 5 pictures + 2 videos in `fixtures/media/`
  (gitignored). The two videos are authored in picture alt text on the authoring host
  (`main--upp--adobecom.aem.page/...mp4#_autoplay |`), the shape Milo turns into a video. That
  host needs a sign-in (401); the fetcher takes the same path from adobe.com, as a visitor gets
  it, from inside an adobe.com page (opening a video as a page never finishes loading).
- **Working defaults for the design questions** (entry 2), until design answers: type follows
  Milo's steps at 1024 and phone; keep Milo's 1.03 picture zoom on the three cards; don't build
  the hidden heading buttons. Each goes in the contract's `decisions` as pending, design deciding.

## 4. Contract and build (2026-12-06)

- **Who asked:** the owner ("hit it": commit, then stage 2).
- **Contract:** `whats-new.defs.json`: pieces, layout per width, motion, a11y, must-keep, budget,
  drift. Pending calls are in the decision sheet (`whats-new.decisions.md`): owner 2, design 3.
- **One block** (`acom-whats-new`): the heading, the featured card and the three cards, authored
  as one section, as the category router took in its heading. Milo's viewport rows (Mobile,
  Tablet) still work: the featured card has a phone video and a wide one, and only the one on
  screen loads. Pending: owner (d-wn-one-block).
- **Type answered by the design:** a plugin read of the rendered sizes
  (`whats-new.figma.type.json`) shows card titles 24 / 20 / 18 and the paragraph 20 / 18 / 16, the
  same steps as Milo's. Entry 2's type question is closed. New type role **heading-5** (24/24,
  -0.48, black), checked against the design by `check-typography.mjs` (6 roles, 41 matches).
- **Reused:** the type roles; the action button with the hero's media-control treatment for the
  pause control. **New:** the card (no Spectrum 2 match: `s2.card` is a filled surface with its own
  padding; no link component in Spectrum 2). Make it an atom when Social proof or News needs it.
- **Motion** (transform only): the featured card settles from the window's width; pictures
  scale 1.1 to 1; the three cards rise 72 / 156 / 264px, left first, at 768 and up; picture zoom
  1.03 on hover and keyboard focus. Reduced motion: nothing moves and the video doesn't autoplay.
  Not built: Milo's corner grow (a clip-path, repainted each frame); pending design
  (d-wn-corner-grow).
- **Budget (provisional, d-wn-budget):** what a Milo page loads for the block, against Milo's
  base-card + rich-content: **JS 3183 / 3746 B gzip, CSS 1887 / 5617 B**. Against base-card alone
  (713 / 989 B) it would be refused; Milo's card leans on page-wide files for its video, button
  and motion. Owner's call.
- **Test pages:** `harness/milo/whats-new.html` (ours) and `whats-new-milo.html` (Milo's), same
  content, local media (`/media/whats-new/`, a new route in `serve-milo.mjs`). Ours at 1440:
  featured 1192 wide, cards 392, as the design.
- **Story:** `adobe.com/Blocks/What's New` (content only, live, phone). Renders at 1440 and 390
  with no errors.
- **Tests:** `scripts/whats-new.test.mjs`, 6 (every authoring shape, the live fragment end to end);
  `npm test` 66 of 66.
- **Fixed on the way:** the pause control sat at the media's left: the shared sheet loads after the
  block's CSS on a page without the hero, and the action button's own `position: relative` won.
  Our rule now uses two classes. (Pitfall added to `block-build`.)
- **Open:** Milo's arm on the test page shows posters, not video: Milo turns an alt into a video
  only for trusted hosts. Fix before the speed stage. `read-milo-block` rest timing still
  mid-stagger (entry 2). Premiere's icon is a stand-in locally.
- **Next:** owner signs off, then overlays (`block-overlay`).

## 5. Overlays (2026-12-07)

- **Who asked:** the owner: "yes to both, start overlays". d-wn-one-block and d-wn-budget are
  answered go; the budget is base-card + rich-content (JS 3746 / CSS 5617 B), base-card alone
  reported beside it.
- **Test setup fixed first:**
  - Milo's arm now plays its videos. Milo turns a picture's alt into a video only for an
    `https://` address (`isValidHtmlUrl`), and the test pages had short paths. Both pages now
    carry the live alts (the authoring host), and `serve-milo.mjs` finds a `media_<hash>` file by
    name, both where Milo's video block asks for it (`/media_<hash>.mp4` at the code root) and at
    the authoring path ours reads. Both arms load the same files.
  - `read-milo-block.mjs` read the three cards partway through their stagger: Milo's motion is
    scroll-driven, and scrolling back to the block's top rewound it. It now moves every
    scroll-driven animation to the document clock and finishes it. Milo's three cards now read
    level (they were 72 / 156 / 264 low).
  - The test pages' pictures had no `<source>` tags. Milo takes a video's poster from the
    picture's WebP sources, so neither arm had a poster: with motion off, our featured card was
    blank. The pictures now carry the live page's sources (local files).
  - The test page authored `spacing-3xl-top, spacing-3xl-bottom`; Milo's rule skips a section that
    carries both, so it had no padding. It says `spacing-3xl` now. **Authors need the same.**
- **Against the design** (`scripts/overlay-whats-new.mjs`, from the eyebrow's top, motion off):
  1920 60/61, **1440 61/61**, 1024 60/61, 375 60/61. Each leftover is named:
  - 1920: the featured description is 567 in the design, 467 below (question for design,
    d-wn-description-1920; ours keeps 467).
  - 1024: the design's featured link sits 1.2 below the title's baseline (a round 8 of padding);
    ours sits on it.
  - 375: the design's paragraph is older, longer copy and wraps to two lines.
- **Fixed in the code:**
  - The design trims the link text to its capitals (Figma's vertical trim). Ours wraps the text
    in `.acom-wn-link-text` with `text-box: trim-both cap alphabetic`; the featured row aligns on
    baselines, which is where the design puts the link at 1920 and 1440. Firefox draws the full
    line today (the text 4 lower). (d-wn-link-trim)
  - The design's chevron is 3x6, stroke 1.5 (ours was 6x10).
  - Phone: the heading to the paragraph is 4 in the design (d-wn-intro-phone).
  - The featured description is 467 (466.81 and 467.66 in the design; 468 was 1.2 off at 1024).
  - The copy's text fills the card's width (it shrank to its words).
  - The pause control sits 24 in from 768 to 1279, Milo's place (it was 16).
  - **A real bug the new test setup found:** with the live https video addresses, Milo's loader can
    swap the picture for a link that keeps the picture only as markup (`data-video-poster`). Our
    reader didn't look there, so the video could come with no poster. It reads it now (unit test
    added). Left open: if an author's picture has no WebP sources, Milo's video has no poster, and
    ours neither.
- **Against live Milo** (`scripts/overlay-whats-new-milo.mjs`, from the section's top, motion
  finished): 1920 and 1440 88/143, 1024 105/143, 375 119/140; **every other one is named**.
  Type matches at every width. Hover matches: card pictures zoom to 103% and nothing moves.
  What we keep on purpose, because the design draws it: content 1480 at 1920 (Milo 1600), 1192
  at 1440 (1200), 848 at 1024 (853); card padding 24 at 1280 and up (Milo 16); the copy spacing
  24 / 8 / 24 (Milo 16 / 4 / 16); 64 / 40 / 32 under the heading (Milo 32 / 24 / 24); the row
  64 below the featured card; the featured shape 1480x670; the featured link on the title's
  baseline. And the hero's 40px pause control (d-wn-pause; Milo 48 / 32).
- **Story against the test page** (`scripts/check-whats-new-storybook.mjs`): 115 of 115 at every
  width, resting and hovered. The section padding aside (Storybook doesn't load Milo's spacing).
- **Board:** chapter 9 opened ("9. The third block: What's New", "9.3 Against the design and live
  Milo"); section 16864:6514: design · ours at 50% · ours, then live Milo · ours at 50% · ours, at
  each width.
- **Budget after the fixes:** JS 3285 / 3746 B, CSS 1937 / 5617 B (Milo bundle, gzip).
- **Tests:** `whats-new.test.mjs` 6/6 (one more case in the media test); `npm test` passes.
- **Not done here:** the phone mid-scroll comparison (Milo vs ours): it goes with motion (stage 4).
- **Open for design:** d-wn-description-1920, d-wn-corner-grow, d-wn-hover, d-wn-buttons.
- **Next:** motion (`block-motion`).

## 6. Motion (2026-12-07)

- **Who asked:** the owner ("next").
- **Check:** `scripts/check-whats-new-motion.mjs` against Milo's live recording (`fixtures/milo-scroll.json`):
  at each recorded step ours is placed where Milo's element was, and the effect is compared.
  **13 of 13 pass**: featured settle (desktop 0.3% off Milo's progress), video not scaled, the three
  cards' rise (0.3px), pictures settle from 110% (0.000 desktop, 0.002 phone), only transform
  animates, hover (1.03, 0.75s, ease; keyboard focus too, ours), reduced motion at both widths
  (nothing runs, the video waits).
- **Bugs fixed:**
  - Pictures never scaled: `.acom-wn-media` was `overflow: hidden`, a scroll container, so each
    picture's view timeline watched the card instead of the page. Now `overflow: clip`, as Milo.
  - The featured video scaled 1.1 to 1; Milo scales pictures only. The settle is on the picture now.
  - The three cards rose ~10% sooner than Milo's: Milo times the rise on the cards' section, which
    ends with 128 of spacing (64 below 1280). Ours pads the row's timeline by the same and gives it
    back in margin (tokens `whats-new-stagger-tail{,-tablet}`).
  - Hover curve: Milo's `ease`, a new token `motion-easing-media-hover` (ours was Spectrum's standard).
- **Known:** phones, the featured settle runs over the card's own height, and Milo's card is 38
  taller (its copy padding), so ours is up to 9% further along. Milo's corner grow is not built
  (d-wn-corner-grow, design).
- **Figma** (board page 16660:210055): "[story] 9.4 Motion" (16865:6970) and the section "What's
  New — scroll in, then hover, from the code" (16865:6973). 1440 (16865:6974, 5.6s) and 375
  (16865:7588, 3.6s): a steady scroll on a clock, every moving box read from our code at 28 points
  (`scripts/sample-whats-new-motion.mjs`); the layers are our build's own pictures at rest. From 3s
  at 1440, card 1 is hovered (103%, 0.75s, ease) and released. Rendered with export_video and
  checked frame by frame: settle, then the rise left first; phones settle only. Note card 16865:8186.
- **After the CSS changes:** overlays unchanged (design 61/61 at 1440, 60/61 elsewhere, all named;
  Milo as before), Storybook 115/115 at every width, unit tests 6/6.
- **Not done:** the phone mid-scroll Milo-vs-ours pair on the board (left for the board chapter).

## 7. The block rebuilt in Figma (2026-12-07)

- **Who asked:** the owner: "we need to make sure we're actually rebuilding these in Figma too".
  The category router and router marquee had one (acom/CategoryCard, acom/RouterCard); What's New
  had only overlays and motion.
- **Component:** `acom/WhatsNewCard` 0.1.1 (16865:13727, in "acom — S2 wrappers"). Layout stacked |
  featured × Breakpoint desktop | tablet | mobile. Built from the design's own card frames (the
  branch file's copies, which keep their bound spacing, radius, colors and text styles); title
  moved to heading-5 as the final design. Properties: Show Pause, Icon (swap), Title, Description,
  Link. The pause is `acom/MediaControl`, inset 32 / 24 / 16 as the code.
- **Frames:** section 16865:13762, 1920 / 1440 / 1024 / 375, each in its width mode of S2A /
  Responsive / Container / Grid. Live copy and icons (Firefly, Premiere Pro, Creative Cloud,
  Premiere Pro); pictures are our build's media at each width (`scripts/shoot-whats-new-media.mjs`).
  Section padding bound to `s2a/section-spacing/3xl` (128 / 128 / 64 / 40, the code's spacing-3xl).
- **Against the code** (`scripts/measure-whats-new-code.mjs`, same pieces from the eyebrow's top):
  1440 110/112, 1024 110/112, 1920 108/112, 375 88/112. The misses: heading up to 2 px wider
  (glyphs); the 1024 link 1.3 px lower (the design overlay's known 1.2); Figma wraps three
  descriptions a line sooner than Chrome (phone cards 1 and 4, 1920 card 3), and on phones every
  card below moves down 20 from that.
- **Not bound, no variable has the number:** side margins 220 / 124 / 88 / 24 and media heights.
  S2A's variables are in maintenance, so none were added.
- **Found:** our test page shows the Creative Cloud icon for the two Premiere cards; the live page
  uses premiere-pro.svg. The Figma rebuild uses the live icons. Harness to fix.
- **Method:** `block-build` now has the Figma rebuild as a step, so the next block gets one.

## 8. Torn down: the card and the row get contracts (2026-12-07)

- **Who asked:** the owner: "the what's new section is just a bunch of cards ... most of these
  contracts should have a composes section". The block had been built as one piece; its cards
  existed only as `pieces` inside it (and as acom/WhatsNewCard in Figma, so Figma was ahead).
- **New contracts:** `acom.whats-new-card` (layout stacked | featured, breakpoint; props bound to
  acom/WhatsNewCard's Layout, Breakpoint, Title, Description, Link and Icon) and
  `acom.whats-new-card-row` (three cards). Both derive and pass the golden schema; the featured
  layout's values (wide media, one-row copy on its baseline, the 467 description) are read from the
  CSS. The code keeps building the card in `buildCard()`, as the category card's code does.
- **S2 checked first:** Spectrum 2's quiet card has the same order (media, title, description, no
  fill) but no icon over the media, no pause, no featured layout, and its own spacing and type
  sizes. Ours, recorded as `s2Fit`.
- **Composition:** the block is eyebrow, heading and intro paragraph (type roles), the featured card
  and the card row. `npm run check:composition` prints the tree and checks it.
- **"One block" still stands** (d-wn-one-block): one table for authors. The teardown is about what
  the block is made of, not how many tables an author writes.

## 9. Speed, lab (2026-12-07)

All lab, this machine, the two test pages (harness/milo/whats-new.html and whats-new-milo.html),
same content, same Milo loader. Phone at 4x slower CPU. Milo's side is its four blocks:
rich-content and base-card x4.

**Load** (`scorecard/run.mjs --only=whats-new-performance --runs=7`, medians):

| | desktop ours | desktop Milo | phone ours | phone Milo |
|---|---|---|---|---|
| All main-thread work | 97.6 ms | 101 ms | 406.4 ms | 424.6 ms |
| Style + layout, whole page | 14.7 ms | 17.4 ms | 61 ms | 80.9 ms |
| Layout shift / blocking time | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Click on the featured pause, to next paint | 72 ms | 56 ms | 64 ms | 64 ms |
| DOM nodes in the block | 75 | 69 | 75 | 69 |

- **Weight:** 5,282 B in 2 requests against Milo's 9,666 B in 4 (gzip, the block's own JS + CSS;
  the shared sheet is counted once, on the router marquee's lines).
- **Largest paint:** not comparable here. The block starts below the first screen, as on the live
  homepage, so neither page paints its largest element on load. The live swap measures the page.
- **Interaction, desktop:** 72 against 56, inside the check's 16 ms allowance, so it passes. One
  load each is noisy at this size; watch it, not a finding yet.
- **Nodes, the one fail:** +6. What ours has that Milo's doesn't: the link chevrons as inline SVG
  (8 nodes), the product icon as an image (Milo leaves it a link), a span per link so the text trims
  to its capitals, and a second video element on the featured card (one per screen size; the other
  stays unloaded). Milo has 8 more paragraphs and 4 more links. A chevron drawn in CSS would put us
  6 under; that is a code change for the owner to call.

**Scroll and hover** (`scripts/measure-block.mjs --slug=whats-new --runs=7`, all main-thread work,
ms; no frame over 33 ms in any run):

| | ours | Milo | video refused: ours | Milo |
|---|---|---|---|---|
| Scroll, desktop | 45.7 | 56.3 | 47.1 | 61 |
| Scroll, phone | 98.2 | 132.3 | 95.9 | 132 |
| Hover each card, desktop | 70.3 | 93.1 | 70.2 | 93.7 |

The video costs nothing measurable while scrolling in either arm; the difference is the blocks' own.

**Scripts:** `measure-category-router.mjs` became `measure-block.mjs --slug=` (the third block; the
profile's rule). It now scrolls the block's own span rather than the section around it, so the
category router's phone numbers read higher in both arms than in its WORKLOG (ours 361 vs Milo's
1,829 ms today, against 185 vs 1,281 before); desktop is unchanged (45.6 vs 45.9). Ours is still a
fifth of Milo's.

## 10. Speed, live (2026-12-07)

The real adobe.com homepage, 60 loads per arm per width, arms interleaved, cold profile per load,
beacons blocked, headed Chrome, phone at 4x slower CPU (`scorecard/live-swap.mjs --loads=60
--arms=milo,ours,ours-two`). Arms: **milo** (all Milo), **ours** (router marquee, category router
and What's New ours), **ours-two** (the first two ours, What's New Milo's), so ours vs ours-two is
What's New's own cost. No load dropped. Results kept in
`generated/scorecard/live-swap/whats-new-2026-12-07/` (gitignored). Median difference, 95% range:

| | desktop | phone |
|---|---|---|
| ours vs milo, hero on screen | -34 ms [-52, -10], real | -48 ms [-107, 11], none measurable |
| ours vs ours-two, hero on screen | -46 ms [-68, -22], real | +29 ms [-49, 69], none measurable |
| ours-two vs milo, hero on screen | +13 ms [-11, 40], none | -77 ms [-121, 9], none measurable |
| blocking time, every pair | 0 to 1 ms, none | 0 to 1 ms, none |

Largest paint follows the hero in every row (the hero is the largest element).

- **Phone:** no measurable difference anywhere. Our What's New costs nothing measurable.
- **Desktop:** no blocking-time cost, but with our What's New the hero shows about 40 ms sooner.
  What's New sits far below the first screen, so it can't be our block's own drawing. Suspected:
  Milo's version requests rich-content, base-card and video files early, which compete with the
  hero's; ours is one JS and one CSS file. **Not proven:** isolate with an arm (Milo's blocks, its
  extra requests answered empty) before saying anything about it.
- **Claim that holds now** (approved wording): "With all three blocks ours, What's New shows no
  measurable speed cost against Milo's own blocks on the live adobe.com homepage, phone and desktop
  (60 loads each, lab conditions)." Not "faster".

## 11. A drop-in for base-card (C2-6, 2026-12-07)

Owner: authoring must not change. Swap the code inside Milo's blocks; keep the tables, the block
names and the sections. This reverses d-wn-one-block (and the category router's 2026-12-04 heading
decision).

- **Done.** One base-card block is one card (`whats-new.js` init). Milo's rich-content heading, its
  featured section and its three-up section stay Milo's, with their section styles: container,
  grid, gaps, featured scale, stagger. Our CSS keeps the card, its picture scale and hover zoom.
  Carried over from Milo's base-card.css, which ours replaces: the phone section rule (one column,
  40 apart) and the `base-card-section` class; the featured card pads its own bottom 40 on phones.
- **Found:** Milo fills a Tablet row's empty cells from the Mobile row before any block runs
  (`utils.js` inheritViewportContent). The reader now takes a Tablet or Desktop row as more media.
- **Removed:** the row contract (`acom.whats-new-card-row`; the row is Milo's three-up section),
  13 section tokens, the fragment rewrite in the live swap and the ledger.
- **Test pages:** `harness/milo/whats-new.html` and `category-router.html` are now Milo's pages with
  `<meta name="acom-libs" content="/swap-libs">`; `serve-milo.mjs` answers base-card and
  elastic-carousel with ours under Milo's names. On the homepage, base-card is only What's New (4)
  and elastic-carousel only the category router (checked live); rich-content is used 6 times.
- **Lab, 1 run each (not a claim):** What's New passes all but bytes: 12,569 B vs 9,666 B (ours now
  replaces base-card alone, 713 B JS + 989 B CSS, which leans on Milo's shared decorate.js). The
  category router adds a layout shift on phones, 0.01: our shared panel sheet pads the panel 80
  (the design) and arrives with the block, after Milo's heading has painted.
- **Owner calls:** the budget measure (d-wn-budget reopened); the panel shift.
- **Not yet:** overlay, motion and Storybook scripts still look for the old section classes
  (`.acom-wn-intro`, `.acom-wn-row`); the live swap at 60 loads per arm per width.

## 12. The drop-in, checked (C2-6, 2026-12-07)

Every What's New script reads the drop-in's markup now (`.acom-rc-*` for the heading,
`.acom-wn-card` per block); the story renders Milo's three sections with our rich-content and
cards, under Milo's own c2 stylesheet scoped to the story. Results:
- Motion: 13 of 13 pass against Milo's recording.
- Storybook = test page: 115 of 115 at every width, resting and hovered.
- Against live Milo: every difference named (unchanged list).
- **Against the design: a real change.** 1440 was 61/61; now 30 match. Cause: Milo's sections lay
  the cards out, not our block: container 1200 (design 1192) moves cards up to 4 px, and Milo's
  section spacing puts the featured card 32 under the heading (design 64) and the three cards
  about 92 closer. Named in the overlay as pending d-wn-section-layout (owner).
- Fixed on the way: rich-content's fallback URL (`new URL(…, import.meta.url)` broke under
  Storybook's Vite); built from `import.meta.url` instead; fallback rechecked.

## 13. Board chapter (C2-2, 2026-12-08)

Chapter 9 on the board page "↳ Homepage rebuild" (16660:210055), now in the skill's order:
9.1 How it is built (header 16949:199569, status card in section 16949:199572); 9.2 The rebuild
in the design file (header 16949:199608, over the existing section 16865:13762); 9.3 overlays
and 9.4 motion (existing); 9.5 Speed (header 16949:199611, speed card and the trade-offs panel
for leadership in section 16949:199614); 9.6 Waiting on a decision (header 16949:199688, section
16949:199691). Cloned from chapter 8's headers and cards. Checked: no clipped text, no card past
its section, no overlaps; exported images read by eye.
- The overlays in 9.3 still show the one-block version; the 9.1 card says so. Redo them once
  design picks the section spacing styles (C2-12, question 4).
- Section spacing decided 2026-12-07 (owner, "a"): Milo's sections stay; design picks the styles.

## 14. The overlay could not fail (C2-52, 2026-12-16)

Found by `prove-checks.mjs`: every card moved 6px and `overlay-whats-new.mjs` still passed. Two
causes. It set no exit code, so `check:all` read every run as a pass. And its named differences
excused any size: "card N gap above" was KNOWN at every width, whatever the gap. Now it exits 1 on
a difference no rule names, and each named difference is pinned to the size it had when named
(`src/blocks/whats-new/fixtures/overlay-pins.json`, 90 pins); one that drifts more than 1px from its
pin is refused. After a change made on purpose, `--pin` re-records them. Proven: the 6px move is
now refused.

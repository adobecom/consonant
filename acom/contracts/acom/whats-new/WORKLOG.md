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

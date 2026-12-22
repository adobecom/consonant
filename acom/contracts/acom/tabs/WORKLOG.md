# tabs: work log

Backlog C2-22 (the other redesign pages). Tabs is on 5 of the 10 live redesign pages (Acrobat,
Photoshop, Premiere, CC Pro plans, Business Pro plans; `docs/redesign-pages-inventory.md`) and
holds the merch cards on the plans and product pages.

## 1. Evidence: the live block and how it is authored (2026-12-17)

**Authoring** (the live `<page>.plain.html`, 2026-12-17). One table per tab set:
- row 1: the tab labels as an `ol` (radio sets add a label `p` before it: "Plans for:", "Choose
  your plan:"); rows: `active tab` (1-based), `id`, `pretext` (the set's accessible name).
- Each tab's content is a later section, tagged in its section-metadata `tab <id>, <n>`; it can
  also carry `deeplink <name>` (a URL parameter `?<id>=<name>` opens that tab), `anchor`, and the
  section's own style and background.
- Sets nest: CC Pro plans has `filter` (Photo / Design / Video), and each of its three panels holds a
  radio set (`segment-photo` …, "Plans for: Individuals / Students & Teachers / Businesses"), whose
  panels hold the merch cards. Acrobat and Business Pro plans: `compare-plans` (Individuals /
  Business / Students & Teachers) over radio sets of billing terms ("Annual, billed monthly",
  "Annual, prepaid", "Monthly"; one label is a placeholder, `{{annual-paid-monthly-cap-geo-ip}}`).
- Three looks, by class: `quiet` (CC Pro plans, Acrobat, Business Pro plans), `radio` (the same
  pages), and dark (`dark`, `no-border`, live adds `pill`; Photoshop, Premiere; Firefly authors
  `dark` without `no-border`). Every set has `center staggered-intro-merch-cards spacing-none-bottom`.

**Milo's block** (`libs/c2/blocks/tabs/`, 598 lines JS, 528 CSS): builds a `tablist` of buttons
(`tab` / `tabpanel`, arrow keys, roving focus) or a `radiogroup` of real radio inputs; below 768 a
radio set becomes a dropdown (a `combobox` with a `listbox`); a sliding indicator; panels enter with
an animation (skipped with reduced motion); deeplinks read and then removed from the URL; tabs linked
across sections (`assignLinkedTabs`, `getRedirectionUrl`).

**Measured live** (headed Chrome, 375 / 768 / 1024 / 1440 / 1920; CC Pro plans and Photoshop):

| Look | Control | Text | Selected | Not selected | Box |
|---|---|---|---|---|---|
| quiet | tablist of buttons | Adobe Clean Display 900: 18/20 below 1280, 24/24 from 1280 | black, 2px underline rgb(75,117,255) | black at 64% | list 192×28 (phone) → 242×32; padding 2 0 4 |
| radio | radiogroup of radio inputs (20px circles, 2px black ring, filled when checked), label "Plans for:" | 14/18 bold | — | — | list 468×44 from 768; below 768 a dropdown 327×36 |
| dark pill | tablist of buttons, sliding white indicator | Adobe Clean 14/18 bold | black on a white pill | white at 64% | track 415×40, #131313, radius 50; tabs 32 tall, padding 0 24 |

- At 375 the dark pill track is 415 wide in a 327 column: it overflows the column on phones.

**The design** (Plans — A.com, read only, REST):
- "↳ Tabs (New)" spec 1822:41486 (January 2026): the pill on light (track 40 tall, black at 4%,
  radius 24; active pill black with white text, 14/17-18 bold, padding 20-24; others black at 64%)
  and the text tabs (Display 900 18/20, active underline #3b63fb 2px, others black at 48%). No radio.
- "↳ December 2026 Updates" 19129:63349 (newer, with engineering): text tabs are a component
  ("Text-Tab", "Text-Tab-Group"): 24/24 desktop, 20/20 tablet, 18/20 phone, not selected at 64%,
  underline #3b63fb. The radio set is "Segmentation Radio", a 458×44 pill at #f8f8f8 (radius 999)
  holding "Plans for:" (14/18 bold, 64%) and the options (14/18 bold; selected black, others 64%).

**Spectrum 2** (`source/s2`, design data only, no web component for any of them): `tabs`,
`radio-group` / `radio-button`, `segmented-control`, and `picker` (which has our contract,
`contracts/s2/picker`).

## 2. Breakdown (2026-12-17)

- **One block name, three controls.** quiet = S2 Tabs; radio = S2 Radio group, and S2 Picker on
  phones; the dark pill = S2 Segmented control. Proposed teardown: `acom.tabs` (the block: reads
  the table, finds the panels by section-metadata, shows one, deeplinks) composed of atoms written
  from S2's design data as the checkbox was (tabs, radio group, segmented control) plus our picker.
- **Behavior Milo has that must be kept** (the reference wins on behavior): roles and keyboard per
  control, deeplinks, nested sets, panels shown and hidden without layout jumps, the phone dropdown,
  reduced motion, linked tabs.
- **What the design draws differently from live** (design wins on looks; asks for Will):
  - text tabs not selected: 64% live and in the December design, 48% in the January spec (take 64%);
  - the text tabs at tablet: the December design draws 20/20, live 18/20;
  - the radio pill: design 458 wide, live 468; the design's pill background (#f8f8f8), live none
    measured on the radiogroup itself (to check on the wrapper);
  - the dark pill on phones overflows its column live; the design's pill is drawn on light only.
- **Not read yet:** the phone dropdown in the design; Milo's panel animation timing; Premiere and
  Firefly's dark sets; the Business Pro plans design (10140:46338).

**Owner calls before teardown:**
1. Tear tabs into the three S2 controls (recommended) or build Milo's one block as is.
2. Which page first: CC Pro plans (quiet + radio + phone picker; our merch cards already sit there,
   and it completes C2-49's page story) is recommended; the dark pill second.

**Owner, 2026-12-17:** tear tabs into the S2 controls (tabs, radio group, segmented control, our
picker); CC Pro plans first (quiet + radio + the phone picker).

## 3. Teardown (2026-12-17)

```
acom.tabs (block, planned)
  text tabs (one per quiet set): s2.tabs            new contract, from S2 design data
  radio set (one per radio set): s2.radio-group     new contract, from S2 design data
  radio set on phones:           s2.picker          ours already (merch card)
  set name:                      internal (the authored pretext, the set's accessible name)
  panels:                        internal (the page's own sections, by 'tab <id>, <n>')
```

- **New S2 contracts:** `contracts/s2/tabs` and `contracts/s2/radio-group`, written as the checkbox
  was (S2 ships design data, no web code). S2 already matches the design in two places: 24 between
  compact tabs (live: 242 = 63 + 71 + 60 + 2 × 24) and the 2px indicator.
- **Not in the tree yet:** the dark pill (S2 segmented control) for the product pages; until it is
  built, sets with `dark` or `no-border` go back to Milo's tabs (must-keep mk-tabs-fallback).
- **Authoring:** unchanged; Milo's tables and section metadata as they are.
- **Budget:** Milo's tabs, 6,405 B JS + 3,083 B CSS gzip (all three looks).
- **Checks:** the 6 a11y floor items and 4 must-keeps are listed as by hand (dated) until the build
  gives them browser checks. composition, coverage, derive and tests pass.
- **Drift, asks:** d-tabs-type, d-tabs-tablet-size, d-tabs-indicator, d-tabs-unselected,
  d-tabs-radio-pill (Will); d-tabs-phone-picker (owner).

**Owner, 2026-12-17:** tree signed off ("yes, commit and push, then build tabs").

## 4. Build (2026-12-17)

- **Code:** `src/blocks/tabs/tabs.{js,css}`, swapped in for Milo's tabs (`serve-milo.mjs` SWAPS). Quiet
  sets are S2 Tabs (buttons, roving focus, Enter or Space selects, as Milo); radio sets are S2 Radio
  group (native radios in a `radiogroup` named by its "Plans for:" label) with S2 Picker (a native
  select, named by the same label) below 768. Dark and no-border sets go back to Milo's tabs.
- **Kept from Milo:** the table, the ids `tab-<id>-<n>` / `tab-panel-<id>-<n>`, panels moved in from
  sections tagged `tab <id>, <n>`, deeplinks, remember, `milo:tab:changed`, `daa-*` and
  `data-nested-lh` (from Milo's own helper), lazy pictures released on `milo:deferred`,
  `position: relative; z-index: 1` over the section's background layer.
- **Not yet:** linked tabs (`link`), tab backgrounds, the merch cards' staggered entrance (motion
  stage). None is authored on the plans pages.
- **Tokens:** `type-tab-{family,size,line,weight}` (semantic: 24/24 desktop, 20/20 tablet, 18/20
  phone), `tabs-text-color`, `tabs-unselected-opacity` (64%), `tabs-indicator-color` (S2 accent
  content, blue-900 = the design's #3b63fb), `tabs-radio-background` (S2 layer 1, #f8f8f8).
- **Budget:** for Milo, JS 3,164 / 6,405 B gzip, CSS 989 / 3,083 B gzip.
- **Test pages:** `harness/milo/tabs.html` and `tabs-milo.html` (CC Pro plans' sets, merch cards
  as a paragraph per panel), `tabs-dark.html` (Photoshop's dark set, the hand-back).
- **Checks:** check-a11y tabs, 12 of 12 (roles, keys, names, radio/picker, hidden panels, reduced
  motion, axe, reflow at 320, deeplink, nested, no jump, fallback); 2 check:prove cases; unit tests
  `scripts/tabs.test.mjs`; story `adobe.com/Blocks/Tabs` (CC Pro plans, Phone), check-storybook 73/73.
- **Found on the way:**
  - Milo's page styles have a `.label` class (14 bold): our label spans took it. Renamed
    `s2a-tabs-label` / `s2a-radio-label`.
  - The section's background layer covered the tabs: a click on a hovered tab landed on it.
  - S2's compact tab gap token (`tab-item-to-tab-item-compact-horizontal-medium`) is not in the token
    subset Milo gets, and the build didn't refuse it; `spacing-400` (the same 24) for now. Backlog C2-62.
- **First look against Milo** (1440, 375): the same tab sizes (65/74/63 wide, 24 apart; design
  64/72/62) and radio pill; the selected radio is S2's thick ring, Milo's a dot; the phone picker is a
  native select (field 24 in from each side, as Milo's). The overlay stage measures it.
- **Figma rebuild (block-build step 7):** not done yet; with the board chapter.

## 5. Overlay: CC Pro plans against the design and Milo (2026-12-17)

`scripts/overlay-tabs.mjs` (in check:all; 2 check:prove cases, a moved row and a moved pin): both arms
opened with `?filter=design` (the design draws Design selected), at 1920, 1440, 1024 and 375, against
`tabs.figma.evidence.json` (CPro Plans - Breakpoints: the 2560 frame for 1920, 1280 for 1440) and
Milo's tabs. Each tab's words (center, width, size, line, tone), the gap to the set below, and the set:
the radio pill (center, size, corners, where its label, circles and option words start) or the phone
picker (left, size, corners, label).

**184 match, 34 known, 0 fail.**

- **Fixed:**
  - The tab words were 1-3px wide: the design's tab type is heading-5, -0.48 tracking included.
    The four `type-tab-*` tokens were heading-5's sizes again; removed, and the tabs read
    `type-heading-5-*`. Now the same words as Milo's within 1px.
  - The phone picker was 48 tall: now the design's 40 (component-height-200), 12 in on each side.
- **Known (pinned in `fixtures/overlay-pins.json`):**
  - Figma's text boxes are whole pixels around the words, 1-2px wider than rendered words (ours and
    Milo's alike): the tab widths and centers, and the radio circles and words after the first.
  - The radio pill is about 10 wider: the page says "Businesses", the design "Business"; the
    author's copy wins.
  - Phones vs Milo: the design centers the tabs, Milo starts them at the left; the design's field
    is 40 tall, Milo's 36.
- **Not measured:** the radio circle's look (ours S2's thick ring; Milo a filled dot; the design
  S2's 20px radio icon), hover and focus. Below the panels: the merch cards are not on the test
  page, because our merch card doesn't run inside a Milo page yet (backlog C2-63).

## 6. Evidence: the product pages' dark set (2026-12-17)

**The design** (Product — A.com, read only, REST; `pdp-tabs.figma.evidence.json`): Photoshop's
"Choose a plan." set is **not a pill**. It is the same Text-Tab component as CC Pro plans, white on
the black section, with the blue underline (#3b63fb, 2px) under the selected tab and the others at 64%.
Premiere (16840:151307) and Firefly (19376:589774) draw the same "SM - Design Tab - Dark" frame.

| Width | Type | Tabs (Individuals / Students & Teachers / Business) | Gap between | Under the heading |
|---|---|---|---|---|
| 1024, 1440, 1920 | heading-4: 36/32, -1 tracking, Display Black | 165 / 308 / 135 wide, row 656 | 24 | 32 |
| 375 | heading-5: 18/20, -0.48 | 83 / 155 / 68, row 354 | 24 | 16 |

- Phones add a dark "Segmentation Radio" under the tabs: "Choose:" and Annual, billed monthly /
  Annual, prepaid / Monthly; #131313, radius 999, padding 12 16, gap 16, 14/18 bold, white and
  white at 64%. Live Photoshop has no billing switch; it would need authored content.
- Both phone pieces are wider than the 327 column: the tab row 354, the billing pill 491 (live's
  dark pill also overflows: 415).

**Live** (§1): a dark pill, S2 segmented control in shape: track 415×40 #131313 radius 50, white
selected pill, 14/18 bold.

**What this changes:** following the design, the dark set needs no new S2 atom. It is our text
tabs (`s2.tabs`) with dark colors and heading-4 type from 1024 up; S2's segmented control drops out
of the tree. acom has no heading-4 tokens yet (read them from the design's text style, as
heading-5 was). Owner call before building: follow the design or keep live's pill.

## 7. Build and overlay: the product pages' dark set (2026-12-17)

**Owner, 2026-12-17:** follow the design (d-tabs-dark, decided).

- `isOurs` takes `dark` too: quiet, radio or dark sets are ours; a set with none of these classes
  goes back to Milo's tabs (test page `tabs-fallback.html`, a made-up shape: Photoshop's set with
  its look classes taken off).
- The dark set is the same S2 Tabs: white words (`tabs-dark-text-color`, S2's static white:
  `gray-25` turned near-black in Storybook, where the color scheme is dark), the others at 64%, the
  blue underline; heading-4 from 768 (new semantic tokens `type-heading-4-*`: 36/32 via
  font-size-900 and line-height-font-size-700, -1 tracking), heading-5 on phones.
- Milo's page styles paint every `.dark` element #131313 (live's pill track): ours clears it; the
  design draws the tabs on the section's black. The overlay now reads the ground under the tabs.
- Test pages: `tabs-dark.html` (ours) and `tabs-dark-milo.html`, with live's "Choose a plan."
  heading section before the set. Stories: Photoshop plans (dark), and on a phone.
- check-a11y: the dark page is ours (roles, name, one stop, axe on black, no hand-back);
  mk-tabs-fallback moved to `tabs-fallback.html`. check:prove: `overlay-tabs-dark` (the #131313
  band planted back), `a11y-tabs-fallback` re-aimed at the new rule.
- Budget: JS 3,002 / 6,405, CSS 1,056 / 3,083 B gzip.

**Overlay** (`overlay-tabs.mjs`, CC Pro plans and the dark set): **245 match, 57 known, 0 fail.**
Dark set: type, tones, underline color, the 24 between tabs, the ground and the place under the
heading at 1440 and 1920 match. Known: Figma's whole-pixel text boxes (widths 1-2px); phones, the
354 row in a 327 column, which the design starts at the column's edge and runs 3px off screen
while ours centers it on screen; the space under the heading at 1024 (24, design 32) and on phones
(24, design 16), which is the heading section's spacing, the same on Milo (d-tabs-dark-phone, Will).
Left out: the design's phone billing pill (live has no such content).

## 8. Motion (2026-12-17)

**Milo** (`tabs.js` triggerTabEnterAnimation, `tabs.css:492-521`): on sets with
`staggered-intro-merch-cards`, when a panel opens (and the first panel a frame after load), each
shown `merch-card` rises 16px and fades in over 0.5s, CSS `ease`, each sibling 0.1s after the one
before (up to the eighth). Reduced motion: none. The pill's sliding highlight is the only other
motion; our sets draw no pill.

**Ours:** the same keyframes on the same elements. Tokens: `tabs-card-rise` (spacing-300, 16),
`motion-duration-move` (500ms), a new `motion-easing-card-entrance` (ease; `tokens/motion.json`),
`tabs-card-stagger` (100ms). The panel is marked `acom-tabs-entering` while its cards outside hidden
panels move, and unmarked on the last `animationend` (no timers). The first panel is marked a frame
after load, as Milo: marked earlier, the page is still hidden; counted by what's on screen, a phone
found no cards.

**Check** `scripts/check-tabs-motion.mjs` (`npm run check:tabs-motion`, in check:all; check:prove
`motion-tabs` and `motion-tabs-reduced`): CC Pro plans and Photoshop, 1440 and 375. A tab switch
with every card's animation frozen at nine moments (0-900ms): each card within 0.5px and 0.02
opacity of Milo's. The first panel moves at load in both; only transform and opacity animate; the
mark goes when the cards are done; under reduced motion nothing animates and the cards rest.
**136 checks hold** (three runs).

- The test pages' panels now hold three stand-in `merch-card` elements each (both arms), the element
  Milo's rule moves; the real cards come with C2-63. Stories show them too.
- **Skipped: keyframes in Figma** (block-motion step 4): tabs has no Figma rebuild yet; the
  keyframes go in with it (next: the Figma side for tabs and the product-page headings).

## 9. Figma: the board chapter and the rebuild (2026-12-17)

In "s2a x s2 x forge x milo" (BbK14RqKK7Cz1NoXl8AVnj), page ↳ Homepage rebuild, section "Plans"
(17086:199632), chapter **14. Plans and product pages: Tabs**, in a column right of chapter 13
(x 12400). Headers and note cards cloned from chapter 13's.

- 14 header 17351:198284 (Storybook link); 14.1 note 17351:198291; 14.2 header 17351:198321 and
  section 17351:198490; 14.3 note 17351:198327; 14.4 note 17351:198357; 14.5 note 17351:198390;
  14.6 note 17351:198417.
- **Components** in "acom — S2 wrappers" (16612:198389), each stamped s2a:meta 0.1.0 (contract
  acom.tabs): `acom/Tabs` 17351:198467 (Size=md heading-5, Size=lg heading-4; three of S2's `_tab`,
  24 apart), `acom/RadioPill` 17351:198468 (S2's `Radio` ×3 in the subtle pill, 12/16 padding, 16
  between), `acom/PickerField` 17351:198483 (label, choice, S2's chevron; 327×40). Variables bound;
  the pill's 999 and the field's 8 radius are the design's literals (no radius variable in the file).
- **14.2 frames:** CC Pro plans and Photoshop's set at 1920, 1440, 1024, 375, each frame in its
  responsive mode (xl, lg, md, sm); the Photoshop frames in Dark on background/knockout (#000).
- **Still to do in Figma:** 14.3's pictures (design · ours at 50% · ours, per width), 14.4's
  keyframes, and "Choose a plan." above the dark set (acom/SectionHeading has no way to hide its
  body; that comes with the product-page headings).

## 10. Board pictures and recordings, and a bug they found (2026-12-18)

- **14.3 overlays:** `scripts/shoot-tabs-overlay.mjs` crops the design (REST export, read only),
  ours and Milo to the same window per width, lined up on the tab row; section 17351:198327 holds,
  per set and width, the design · ours at 50% over it · ours · live Milo.
- **14.4 recordings:** `record-motion-pair.mjs` gained `--clicks` (park on the block, click each
  tab 1.5 s apart). Four videos, ours beside Milo's, desktop and phone, in section 17351:198357.
  Videos reach Figma by the bridge plugin fetching them from a local server on an allowed port
  (9300, with a CORS header) and `figma.createVideoAsync`.
- **Found by the recordings, missed by every check:**
  1. *A panel's section background covered its own cards.* Milo's tabs lift a panel section's
     content above its background layer (`.section > .content { position: relative; z-index: 1 }`,
     tabs.css 182-193); ours never carried that rule. Only sections with a background show it (the
     product pages' black panels). Fixed in tabs.css.
  2. *The heading sat on a #131313 band.* Milo's page styles fill every `.dark` block; Milo's own
     rich-content clears it (`&.dark { background-color: unset }`), ours didn't. Fixed in
     rich-content.css.
  - The overlay now checks both (the open panel's first card is what paints at its center; the
    ground behind the heading), waits for the heading block to load, and prove-checks plants both
    faults (overlay-tabs-panel-covered, overlay-rc-dark-fill): proven. 253 match, 57 known, 0 fail.
- Budgets: tabs CSS 1,316 / 3,083, rich-content CSS 889 / 4,628 B gzip. npm test 112, motion 136,
  a11y 12/12.
- **2026-12-18:** 14.2's Photoshop frames now carry "Choose a plan." above the tabs
  (acom/SectionHeading 0.2.0, Show Body off; wide at 1440+, desktop at 1024, mobile on phones).
- **2026-12-18 (C2-63):** the card motion now takes our merch card too (`:is(merch-card,
  .acom-merch-card-item)` in tabs.css, the same in tabs.js); it found only M@S's element before.
  Checked on `harness/milo/plans-cards.html` by `overlay-plans-cards.mjs` (merch-card WORKLOG §16).

# Merch card: work log

One card from the CC Pro plans page (M@S "pro" variant), rebuilt from a contract so it can ship two
ways: plain for Milo (no Lit) and Lit for M@S. Spectrum 2 first, our layer only where S2 has nothing.
The goal: merch cards drawn without Lit. Profile: acom.

## 1. Evidence, live reference (2026-12-10)

Asked by: Matt ("start the merch card"; "leverage S2 where we can and then layer from there").

Read with `scripts/read-milo-merch-card.mjs` on https://www.adobe.com/creativecloud/pro/plans.html
at 1920, 1440, 1024 and 375. Writes `merch-card.milo.evidence.json`; the cards' authored content is
`fixtures/plans-collection.fragment.json` (the M@S collection fragment, every card on the page).

- **What it is.** `<merch-card variant="pro">` from the M@S library (adobecom/mas, Lit web
  components), loaded from `/mas/libs/`. Not Milo code: Milo's `merch` block loads it
  (`context/milo/libs/blocks/merch/merch.js:461`). Content comes as JSON from `/mas/io/fragment`
  (7 calls on this page). 24 cards on the page, 4 visible at a time behind the Photo/Design/Video
  filter.
- **Parts (light-DOM slots):** `icons` (app mnemonic, 24 px), `subtitle` (label, 14/700), `heading-xs`
  (app name, Adobe Clean Display 24/900), `body-xs` (description, 14/400), `heading-m` (price,
  Display 18/900, plus "Annual, billed monthly"), `addon` (Adobe Stock trial checkbox), `footer`
  (two CTAs), `whats-included` (features). Shadow parts: `top-card`, `mnemonic`, `name-description`,
  `pricing`.
- **Look:** card `rgb(248,248,248)`, radius 16, padding 4; an inner white `top-card`. CTAs 40 tall,
  pill radius: "Free trial" filled `rgb(59,99,251)`, "Buy now" outlined.
- **Widths:** card 394 x 973 at 1920, 294 x 1129 at 1440, 423 x 485 at 1024, 327 x 485 at 375. The
  features list shows open at 1920 and 1440 and is hidden at 1024 and 375.
- **What the page loads for cards (gzip -9):** `merch-card.js` 85.2 KB, `commerce.js` 49.0 KB,
  `lit-all.min.js` 13.0 KB, `merch-card-collection.js` 8.2 KB, `merch-sidenav.js` 5.1 KB,
  `merch-quantity-select.js` 3.9 KB: 164.3 KB in all. Drawing a card takes `merch-card.js` + Lit,
  98.2 KB; prices and checkout (`commerce.js`) are a separate job and stay M@S's.
- Pictures per width in `test-assets/merch-card/milo-<width>.png` (gitignored).

## 2. Evidence, design (2026-12-10)

Read with `scripts/read-figma-merch-card.mjs` from "Plans — A.com" (brgxjoNmioT7z6zFk1QHbR), page
"↳ December 2026 Updates", section "Merch Cards", Individuals tab, the Photoshop card at 2560,
1280, 1024, 768 and 375. Writes `merch-card.figma.evidence.json` (every layer: box, layout, fills,
text style, bound variables, the component each instance comes from).

- **Shape:** gray shell (248, radius 16, 4 px inset) around a white "Top of Card" (radius 12,
  padding 24, gap 24): mnemonic (app icon + label), name and description, pricing and CTAs, a
  "Secure transaction" line with a lock. Under it, an **accordion** "See what's included" that
  holds the features list, **closed** at every width (card 261 x 579 at 1280).
- **Type, all from the s2a text styles:** label 14/18 700 at 64% black; heading-5 Display 24/24 900;
  body-sm 14/18; price Display 18/21 900 (no style bound: a gap to name); caption 12/16 for the
  license note.
- **States drawn but hidden:** strikethrough price, an AI add-on checkbox with a gradient border, a
  license picker ("1 License", "Save 7.5% with 3+ licenses") for business.
- **Components used:** Spectrum 2 icons (CheckBox, ChevronDown, ChevronRight, Lock, PenBrush,
  AcrobatPDFEdit), the brand app icon, a local "Legal" component, and the two CTAs from the
  **retired** button library ("🚫 Button / Accent / Solid", "🚫 Button / Primary / Outlined").

## 3. Breakdown: Spectrum 2 first, then our layer

What Spectrum 2 ships as code (`@adobe/spectrum-wc` 2.0 beta, pinned in `source/s2/`): accordion,
badge, button, card, divider, icon, link, tabs, tooltip, and more. What S2 designs but does not ship
as code yet: checkbox, picker (both in `@adobe/spectrum-design-data`).

| Part | Take it from | Note |
|---|---|---|
| CTAs | **S2 Button** (accent fill; secondary outline) | the design's buttons are the retired library's; S2's replace them |
| "See what's included" | **S2 Accordion** | design closes it at every width; live opens it on desktop |
| Icons (lock, chevrons, feature icons) | **S2 icons** | already S2 in the design |
| Section lines in the features list | **S2 Divider** | |
| "See terms" | **S2 Link** | |
| Promo badge (Long Copy spec) | **S2 Badge** | check against the spec's "Promo Badge" set |
| Add-on checkbox | **S2 Checkbox, from S2's spec**, built as our atom until S2 ships it | the design draws an icon; it must be a real checkbox |
| License picker | **S2 Picker, from S2's spec**, our atom until S2 ships it | business tab only |
| Card shell, top card | ours (`s2-merch-card` contract is the start) | S2 Card is a different pattern (media card); proof to be written in the teardown |
| Mnemonic, name, description, price block, secure line | ours, on S2 type and color tokens | price text and checkout links still come from M@S's `commerce.js` |

## 4. Differences, and whose call

1. **Features open or closed.** Live opens them on desktop; the December design closes them behind
   an accordion everywhere. Design wins for looks. Decider: design team (Will for layout).
2. **CTA buttons.** The design uses retired buttons; we use S2 Button. Check the S2 look against
   the design's 40 px pill. Decider: design team.
3. **Price style.** The price has no text style in the design (Display 18/21 900). Name a token or
   accept the literal. Decider: design team.
4. **What the Lit output must keep.** For M@S to use it, the Lit build should keep `<merch-card>`'s
   slot names and attributes. Where else M@S cards render, and what they need, is the M@S
   team's answer. Decider: the M@S team.
5. **Prices and checkout stay M@S's.** Our card renders; `commerce.js` still fills prices and links.
   That keeps the swap like for like. Decider: owner (recommend yes).

Next: teardown (stage 1b), once the owner signs off this breakdown.

## 5. Owner's calls on the breakdown (2026-12-10)

Matt: features closed, as designed (d-mc-features); S2 Button in place of the retired buttons
(d-mc-buttons); the price has no text style, so flag it to design and use existing tokens meanwhile
(d-mc-price, flag open with the design team); the Lit output keeps `<merch-card>`'s slot names and
attributes (d-mc-lit-api, confirm with the M@S team); prices and checkout stay M@S's (d-mc-commerce).

## 6. Teardown (2026-12-10)

Wrote `merch-card.defs.json` (molecule `acom.merch-card`), with its composition, the S2 fit check
and the five decisions. Added `acom.merch-card` to the `usedBy` of `acom.product-lockup` and
`acom.button`.

The tree:

- top card: internal (the white panel)
- mnemonic: `acom.product-lockup` (icon and label, no chevron)
- name: type role heading-5
- description: type role body-sm (new role for acom)
- terms links ×2: `s2.link`
- strikethrough price: body-sm (promo only)
- price: internal, existing tokens (d-mc-price)
- legal line: internal (M@S commerce)
- add-on: `s2.checkbox`
- license picker: `s2.picker` (Business only)
- buttons ×2: `acom.button` (over `s2.button`)
- lock: icon; secure transaction: body-sm
- what's included: `s2.accordion`
- feature sections: internal, with S2 icons and `s2.divider` between
- promo badge: `s2.badge` (promo only)

Reused as is: `acom.product-lockup`, `acom.button`, `s2.picker`, `s2.divider`, `s2.badge`, `s2.icon`.
New: `acom.merch-card` itself, and the body-sm role.

`npm run check:composition`: 3 problems, all the same kind. `s2.accordion`, `s2.link` and
`s2.checkbox` have no contracts yet. Spectrum ships Accordion as code (scaffold from code), Link as
a stylesheet (`link.css`, scaffold from it), and Checkbox only as a design spec (write it from S2's
design data, as `s2.picker` was). These are the first step of build: shared parts first.

Authoring: unchanged. Authors keep writing cards in M@S; our card reads the same fragment JSON.

Next: owner signs off the tree; then build, starting with the three S2 contracts.

## 7. Every part composed, down to atoms (2026-12-10)

Asked by: Matt ("yes, all five", and walk the tree so parts that need contracts get them).

- **Spectrum 2 contracts added (base library first):**
  - `s2.accordion`: Spectrum ships it as code. Added to `source/s2/scripts/pull-upstream.mjs`
    (stylesheets of the group and the item, the module, five declaration files), vendored, then
    `code-evidence.mjs` and `scaffold.mjs --from=code`. 11 props, open decisions listed in its defs.
  - `s2.link`: Spectrum ships it as a stylesheet only (`link.css`, class `swc-Link` with
    secondary, quiet, standalone and static variants). Vendored and scaffolded the same way; its
    variants are open decisions (no declarations to read props from).
  - `s2.checkbox`: Spectrum designs it but ships no web code yet. Written from
    `@adobe/spectrum-design-data` `components/checkbox.json` and S2's checkbox tokens, as
    `s2.picker` was. Open: read the S2 / Web library's Checkbox set at build (`cb-figma`).
- **Two molecules lifted out of the card:** `acom.price-group` (strikethrough, price, legal line;
  every M@S variant has one) and `acom.feature-section` (icon, title, items, the divider above;
  repeats about three times). Both checked against S2 first (`s2Fit`): S2 has no price component,
  and S2's list view item is an interactive row, not static text.
- **New type role body-sm** (14/18 regular) in the typography contract, with four tokens in
  `tokens/theme.json` on Spectrum's own values (font-size-100, line-height-font-size-100).
  `milo/tokens.css` picks them up at the next build.
- The three acom molecules carry `a11y` and `planned: build`, so the contract derivation skips them
  until their code exists.

The tree (`scripts/composition.mjs`):

```
acom.merch-card
  top card: internal
  mnemonic: acom.product-lockup
  name: heading-5 · description: body-sm
  terms links ×2: s2.link
  price group: acom.price-group
    strikethrough price: body-sm · price: internal · legal line: internal
  add-on: s2.checkbox
  license picker: s2.picker
  buttons ×2: acom.button (over s2.button)
  lock: icon · secure transaction: body-sm
  what's included: s2.accordion
  feature section (about 3): acom.feature-section
    icon · title: body-sm · item: body-sm · line above: s2.divider
  promo badge: s2.badge
```

Checks: `check:composition` clean, `check:contracts` and `check:coverage` clean, `npm test` 97/97,
`check:fast` 5 passed (17 skipped: browser and Storybook).

Next: owner signs off the tree; then build (the three acom molecules, the checkbox atom, then the
card, plain and Lit).

## 8. Build (2026-12-10)

Asked by: Matt ("build it").

- **The contract became a block contract** (`tier: block`): one block is one M@S collection (the
  authored collection link), drawing each pro card. Added pieces (with the S2 proof for the card
  itself), layout per width (Will's sign-off pending), motion (none), the a11y floor (5 items),
  must-keep (3), the budget and drift.
- **Plain output, for Milo:** `src/blocks/merch-card/merch-card.{js,css}`, built by
  `build-blocks.mjs` to `milo/blocks/acom-merch-card/`. Reads M@S's own fields (`readCard`), draws
  with the product-lockup and button atoms, a native checkbox (s2.checkbox), a native disclosure
  (s2.accordion), S2 icons and tokens. Prices and checkout data are left as authored for
  `commerce.js`. Part names kept as `data-slot`.
- **Lit output, for M@S:** `src/blocks/merch-card/lit/merch-card.lit.js`, a `<merch-card>` Lit
  element with the same reader, atoms and stylesheet, drawn with a lit-html template; bundled by
  `scripts/build-merch-card-lit.mjs` to `generated/lit/merch-card.lit.js`. No shadow root, so one
  stylesheet serves both (open for the M@S team under d-mc-lit-api).
- **Test pages:** `harness/merch-card/plain.html` and `lit.html`, the same page and the live Photo
  tab's four cards; `fill-commerce.js` stands in for commerce.js with the live prices
  (`prices.json`).

Weight (gzip -9, what a page loads to draw the cards; commerce.js not counted on any side):

| | JS | CSS |
|---|---|---|
| M@S today (merch-card.js + lit-all) | 100,495 B | inside the JS |
| Ours, Lit output (Lit bundled) | 8,567 B | 1,254 B |
| Ours, plain output (Milo bundle, atoms in) | 3,570 B | 1,254 B |

Lab, phone (390, 4x CPU, 150 ms / 4 Mbps, local server, 10 loads each): cards drawn at 711 ms plain,
738 ms Lit; no main-thread blocking on either. So dropping Lit itself is worth little in the lab
(about 27 ms and 5 KB). The large difference is M@S's 87 KB card file against our 3.6 KB, and that is
not measured yet: it needs the live swap (stage 5).

Checks: `scripts/merch-card.test.mjs` 7/7 (must-keep), `scripts/check-merch-card.mjs` every floor
item on both outputs at 1440 and 390 (axe clean, open and closed), `npm test` 104/104,
`check:fast` 5 passed. Pictures in `test-assets/merch-card/ours-<plain|lit>-<width>[-open].png`.

Open:
- **Shared sheet +415 B gzip.** The card's button looks and tokens land in `acom-shared.css`, which
  every acom page loads, the homepage included (4,629 → 5,044 B). Owner's call: accept, or make the
  shared sheet carry only what two or more blocks use (a build change, about an hour).
- d-mc-radius (design): 12 px top-card corner vs Spectrum's 16. d-mc-subdued: gray text is S2's
  gray-700, not 64% black. d-mc-price-line: 22 line height, not 21.
- `acom.price-group` and `acom.feature-section` still carry `planned`: their derived contracts need
  an anatomy written against the built CSS.
- Not yet run: overlays against the design and live (stage 3), the live swap against M@S (stage 5).

## 9. Shared sheet: fixed (2026-12-10)

Asked by: Matt ("shared fix").

`scripts/build-blocks.mjs` now groups blocks by the page they live on (`milo.page` in the contract,
default `home`; the merch card says `plans`). A rule or token stays in `acom-shared.css` when the
homepage uses it, or blocks on two or more pages do. One other page's alone moves into that block's
own file (`splitShared`). The homepage blocks are read first, so the sheet's rule order is unchanged.

- Homepage: every block file and `acom-shared.css` are byte for byte what they were before the merch
  card (4,606 B gzip shared, against 5,044 with the card's parts in it).
- Merch card: its file takes the 784 B gzip only it uses (1,871 B in all).
- Tried first and dropped: "shared only when two or more blocks use it". It moved parts out of the
  homepage's blocks too, and the homepage's CSS grew 336 B gzip in total (more files compress worse).
- The cross-file repeat check now looks at token definitions (`:root`) only; a component's own
  variable set per state (`--s2a-button-bc`) is set in both files by design.

Checks: `npm test` 105/105 (a new test for the split), `check-merch-card.mjs` every floor item on
both outputs, `check:fast` 5 passed.

## 10. Overlays (2026-12-10)

Asked by: Matt ("overlays").

**Against the design:** `scripts/overlay-merch-card.mjs` (the Photoshop card at 375, 768, 1024, 1280,
2560; ours with the page container set to the design's; each piece's x, width, height and the gap
above it, so one piece that differs does not move the rest). Same result on both outputs (`--arm=lit`).

| Width | Within 1 px | The rest, all KNOWN |
|---|---|---|
| 375 | 16 of 16 | none |
| 768 | 13 of 16 | the design's copy ends in a blank line; card and top card follow |
| 1024 | 14 of 16 | the same; prices line up across the row, as live |
| 1280 | 11 of 16 | blank lines, an extra links line and a third price line in the design's copy; Figma trims the two-line add-on |
| 2560 | 12 of 16 | the same copy differences |

Fixed along the way (the design is the target):
- The add-on's words: the label role (14/18 bold), not body-sm; the box sits in a 20 px area, so the
  words start at 56 as designed.
- The secure line hugs its text (129 wide), not the card.
- The price's tracking: -0.48, heading-5's tracking token (d-mc-price: existing tokens).

Named in `drift` (d-mc-design-copy, d-mc-row-align, d-mc-button-type, d-mc-toggle-colon): the copy
differences, row alignment, S2 Button's 16 px text and gray outline against the retired buttons' 14 px
and black, and M@S's toggle text without the colon.

**Against live M@S:** `scripts/overlay-merch-card-milo.mjs` pairs parts by M@S's own names
(`data-slot`), with ours as wide as each live card. Every difference is the redesign: gray shell,
features closed, one lockup, S2 buttons in equal halves, heading-5 at 20 below 1280. Name and
description sit where live's do at 1440 and 1920.

**Board:** the five overlays (design · ours at 50% over it · ours) in the Plans section
(17086:199632), frame 17089:218451, under the video slides. App icons are live copies in
`test-assets/merch-card/icons/` (gitignored; `urls.txt` says where each came from).

Checks after the fixes: both overlays clean, `check-merch-card.mjs` every floor item on both outputs.

Next: stage 5, the live swap against M@S on the plans page (the 87 KB card file against ours).

## 11. Live swap on the plans page (2026-12-10)

Asked by: Matt ("do it").

`scorecard/merch-card-swap.mjs`: the live CC Pro plans page with M@S's card file swapped for ours
(`src/blocks/merch-card/mas/merch-card.mas.js`, M@S's own `<merch-card>` element, no Lit), everything
else the page's own (collection, commerce.js, prices). 60 loads per arm per device.

| | M@S's card | Ours |
|---|---|---|
| Phone, cards ready | 2,847 ms | 2,597 ms |
| Desktop, cards ready | 942 ms | 773 ms |
| Phone LCP (not a card) | 1,868 ms | 1,864 ms |
| Phone layout shift | 0 | 0 |
| Card file, raw / over the wire | 489 KB / 71 KB | 45 KB / 7.6 KB brotli |

Fixed on the way (the checks before the run showed each):
- M@S's collection asks the card class for `getFragmentMapping` and `getCollectionOptions`: added, empty.
- The plan line ("Annual, billed monthly"): `afterCommerce` copies the price in commerce.js's legal
  template with the plan type on, as M@S's card does. Runs in the plain, Lit and drop-in cards.
- Styles inside the file, as M@S's: a linked sheet drew the cards unstyled first (phone shift 0.623).
- The shared sheet's homepage panel left out of the card's file (it padded the plans page's tabs
  section by 80 px; backlog C2-40).
- The price group keeps room for both price lines before commerce.js writes them (shift 0.014 to 0).
- The add-on's prices are not drawn, as designed; live M@S shows one. Decision d-mc-addon-price, design.

After the fixes: design overlay as before (every piece within 1 px or KNOWN), floor on both outputs,
8 unit tests. Not covered: INP, other variants, quantity, modals, analytics (C2-41 for INP).

## 12. Stories (2026-12-15)

Asked by: owner ("why haven't we built the pieces into Storybook?"). The card was built and swapped
live without a story. Now `adobe.com/Blocks/Merch card` (`apps/storybook/stories/dotcom/MerchCard.stories.js`):
four cards at 1440, 1024 and 375, and one with "See what's included" open. Drawn by the generated
card's own `buildCard` from the saved Photo tab, prices from `harness/merch-card/prices.json` as the
test page fills them, icons from the local copies (adobe.com refuses them to the automated browser).
Also on the new page story `adobe.com/Pages/CC Pro plans`, under the Pricing bar. `check:storybook`
holds (42 of 42). Its parts (price group, feature section, button, product lockup) still have no
story of their own: C2-48.

## 13. Opening one card moved the others (2026-12-15)

Asked by: owner (screenshot: one card open, the other three with their prices and buttons pushed
to the bottom). Cause: the cards stretched to the row's height and each top card grew (flex: 1), so
the price group (margin-block-start: auto) slid down with it. Live M@S doesn't show it because at
desktop every card's features are open; ours are closed behind the toggle, as decided (d-mc-features).

Fix: each card is two rows shared across the row of cards (`grid-template-rows: subgrid`): the top
cards share a height, so prices still line up (d-mc-row-align), and opening one card only grows the
second row. Measured at 1440: price y 244 and toggle y 458 on all four cards, closed and with card 3
open; same at 1024 and 375. The other cards' gray panels grow with the row, as live. Design overlay:
every piece within 1 px or KNOWN; a11y floor holds on both outputs at 1440 and 390; Lit output built.
Milo CSS 1,290 to 1,309 B gzip (no budget set).

Also: the CC Pro plans page story had the Pricing page's filter bar on it; that bar is on
/pricing.html. Now `adobe.com/Pages/Plans pages`: CC Pro plans and Pricing, section by section as live,
with dashed boxes for the sections not rebuilt yet (C2-49).

## 14. "See what's included" opens the whole row, as Milo's (2026-12-16)

Asked by: owner, after trying live at tablet width: opening one card there opens every card on its
row; ours opened one and only stretched the others' panels, empty. Read live (M@S merch-card.js,
adobe.com/mas/libs): the toggle finds the cards of the same variant whose offsetTop matches its
card's and sets them all. Measured live at 1024 (two cards a row): click card 1, cards 1 and 2 open,
row 2 stays shut; click card 2, the row closes.

Ours: `rowToggle(block)` in merch-card.js, used by both outputs and the story. The block listens for
the disclosure's toggle event (capture phase: it doesn't bubble); cards whose tops line up follow.
Checked on plain, Lit and the story at 1440 (four a row: all four), 1024 (two a row) and 375 (one a
row: only that card), by click and by Enter: same as live. a11y floor holds on both outputs; overlay
within 1 px or KNOWN; 105 tests; Storybook 42 of 42. Milo JS 3,759 to 3,911 B gzip (budget 100,495).

## 15. Contracts derived for its parts (2026-12-16)

Asked by: owner (audit: is every built piece measured for drift?). The price group and feature section were marked "planned", so derive-contracts skipped them. Their defs now name the selectors the CSS uses, with props bound to code and semantics; both derive and validate against the golden schema. Proof: a planted change to the pill fill made `derive-contracts --check` refuse (exit 1); restored. Backlog C2-50.

## 16. Inside a Milo page: the drop-in for Milo's M@S autoblocks (2026-12-18)

Asked by: owner ("make it so", C2-63). Before this the card ran only on its own test page.

- **What an author writes doesn't change.** The plans page's panels hold an M@S Studio link
  (`mas.adobe.com/studio.html#content-type=merch-card-collection&…&query=<id>`); Milo turns it into
  `merch-card-collection-autoblock` (one card: `merch-card-autoblock`). Ours now answers both: the
  loader hands it the link, ours puts its block where the link's paragraph was, reads the id from
  the hash (`fragment=` or `query=`) and fetches `/mas/io/fragment` as Milo does (`fragmentUrl`;
  Milo's public client id and the page's locale). A single card's fragment is a collection of one.
  Prices: ours starts commerce as Milo's autoblock does (`merch.js initService`), then `afterCommerce`.
- **Test page** `harness/milo/plans-cards.html`: `tabs.html` with each panel's live Studio link in
  place of the gray stand-ins (tabs.html keeps those for the motion check). serve-milo answers both
  autoblocks with ours (`SWAPS`), `/mas/io/fragment` from the seven fragments saved today
  (`fixtures/cpro-plans/`, 240 KB), and Milo's `merch.js` with `harness/merch-card/commerce-stand-in.js`,
  which writes the prices commerce.js wrote live (`harness/merch-card/offers.json`, read by the new
  `scripts/read-milo-plan-prices.mjs`, keyed by offer, template and promotion code: one offer is a
  promo price in one card and the regular price in another).
- **Result:** 9 panels, 24 cards, no M@S element on the page, every card priced.
  `scripts/overlay-plans-cards.mjs` (in check:all) holds the row against the live cards at 1920,
  1440, 1024 and 375: cards per row, each card's left edge and width within 1 px, equal heights in
  a row, priced, nothing of M@S left; and the tabs' motion on our cards. 38 match, 0 fail.
- **Found and fixed on the way:**
  - The tabs' card motion looked only for `merch-card` elements: our cards appeared at once. It now
    takes ours too (`tabs.css`, `tabs.js`): Design opened, 0/100/200/300 ms; still under reduced motion.
  - The a11y check ran axe mid-fade (26 contrast hits on half-transparent text); it now waits for
    the cards to settle. Axe clean at every width with our cards.
  - The first price read keyed by offer only: the regular price overwrote CC Pro's promo (US$34.99).
  - The stand-in wrote "Annual, billed monthly" after prices inside the description too.
- **Proof:** two check:prove cases, both proven (`plans-cards-row`, `plans-cards-motion`).
  merch-card tests 11 (3 new), npm test 112, tabs motion 136, tabs overlay 253 match / 57 known /
  0 fail, card floor on both outputs, design overlay clean. Milo JS 4,485 B gzip (budget 100,495).
- **Not covered:** a Milo arm of this page (live M@S on localhost), speed with real cards in the
  tabs (the live swap, §11, measured the card alone), the other plans pages and their variants.

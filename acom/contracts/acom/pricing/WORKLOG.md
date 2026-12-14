# Pricing: work log

The product-pricing filter bar and card collection on `/pricing.html` (Milo's
`merch-card-collection-autoblock` around M@S's `merch-card-collection`), rebuilt from the Plans
design. Design file: Plans — A.com, section "Pricing" (`17489:26435`), **read only**. Our Figma
work goes in "s2a x s2 x forge x milo".

## 1. Why this page, and the evidence (2026-12-14)

**Asked by:** owner. Plans pages next, picked for speed: start where real visitors see a problem
that block code can fix. Field numbers are kept private (`context/private/acom-plans-perf/`).

**The live page, as authored** (`fixtures/live-page.plain.html`): a rich-content heading
("Adobe has something for everyone.", `center spacing-xl-top spacing-sm-bottom`), then one M@S
collection link (`merch-card-collection: … Product Pricing Collection`) in a section with
metadata `default-filter featured`, `default-pricing individuals`, `category-off-for`,
`pricing-off-for`, `exclude-in-all`, `style container, spacing-sm`, then the contact fragment.
The page carries `target on`, `mas-ff-3in1 on`, `foundation c2`.

**What Milo's bar does** (source: `context/milo/libs/blocks/merch-card-collection-autoblock/`,
read only; measured: `scripts/read-milo-pricing-bar.mjs` → `pricing.milo.evidence.json`):
- CSS draws one row by default: pills on the left, search one card wide on the right
  (`clamp(261px, …, 474px)`, 3 columns below 1440, 4 from 1440).
- JS (`isStacked`) sets `data-stacked` to put the search above the pills, centered, 327 px wide,
  below 1280 or when the pills and search don't fit.
- **The jump:** the bar is built while its collection is still 0 px wide. `isStacked` sees a
  0 px bar, so it stacks. About 400–500 ms later the cards arrive, the bar is full width and
  unstacks. Search, pills and every card move.

| Width | Starts | Ends | Layout shift (lab, 2 loads) |
|---|---|---|---|
| 1920 | stacked, bar 0 px | one row, bar 1600 | 0.179, 0.179 |
| 1440 | stacked | one row, bar 1200 | 0.176, 0.176 |
| 1280 | stacked | one row, bar 1067 | 0.156, 0.156 (0.313 in an earlier run) |
| 1024 | stacked | stacked | 0, 0 |
| 375 | stacked | stacked | 0.188 once, then 0 (collection, row and search moved; not chased) |

The Core Web Vitals line is 0.1. Desktop goes over it on every load; phone and tablet end where
they started, so they don't.

**What the design draws** (`scripts/read-figma-block.mjs --slug=pricing` →
`pricing.figma.evidence.json`; design file and frames in `scripts/blocks.mjs`):
- Desktop (1280 and 2560 frames): one row. "Filter List" on the left, search on the right.
- Tablet (1024, 767) and phone (375): stacked. Search on top, 327 wide, centered; pills under it,
  centered at 1024, left-aligned with a chevron fade at 375.
- Pills: 40 tall, fully round (75), label type (`s2a/typography/label`, Adobe Clean Bold 14).
  "All Filters (2)" and selected pills knockout black; unselected `s2a/color/transparent/black/04`.
  Pill padding 16 / 24 (trigger 16 / 16). **Gap 4.**
- Search: 40 tall, fully round, `s2a/color/background/subtle` (#f8f8f8), 1 px
  `s2a/color/border/subtle` (#dadada), placeholder `s2a/typography/body-sm` in
  `s2a/color/content/subtle`, search icon `S2_Icon_Search_20_N` at the end.
- Variables are S2A's (`s2a/*`), not Spectrum 2's: they map onto `--s2-*`/`--acom-*` at build.

## 2. Breakdown: design against live, and the pieces

| Piece | Design | Live Milo | Call |
|---|---|---|---|
| Bar on load | one row from the first paint (desktop) | stacked, then one row | **behavior bug: we fix it** (first layout = final layout) |
| Pill gap | 4 | 8 | design wins for looks |
| Search width at 1280 | 261 (4 columns of 1068) | 350 (3 columns) | question: designer |
| Cards across at 1280 | 4 | 3 | question: designer (Milo switches to 4 at 1440 on purpose) |
| 1920 | drawn on a 2560 frame (content 1920, search 474) | content 1600, search 394 | question: which frame is 1920? |
| Search look | subtle fill, subtle border, round | same (#f8f8f8, #dadada, 75) | match |
| Tablet/phone | stacked, search 327 centered | same | match |

**Pieces:**
- Base library (Spectrum 2): search field (`sp-search`), and pills are close to S2's tag/segmented
  pill styles. Check `contracts/s2/` in teardown before anything new.
- Ours already: `merch-card` (contract, plain + Lit + M@S stand-in), `button`, `price-group`,
  `product-lockup`, `rich-content` heading.
- New: the filter bar (pills row, "All Filters" trigger + drawer, search, edge scroll buttons),
  and the collection grid (3/4 columns, "Show more").
- Motion: none on load beyond the jump; skipped as a stage unless the drawer opening counts.
- Media: icons only; nothing to fetch.

**Open questions:**
1. Scope: the whole collection (bar, drawer, grid, cards), or the bar first, since it alone
   causes the jump? Owner.
2. 1280: four cards and a 261 search, as drawn, or Milo's three? Plans designer.
3. 1920: is the 2560 frame meant for 1920 too? Plans designer.
4. The card in the design ("Card Update v2", `17434:92116`) against our merch card: same
   variant? Owner, then teardown.
5. Pricing is in an A/B test: which arm is the design? Manager.

**Next:** owner picks the scope (question 1); then teardown.

## 3. Teardown: the bar only (2026-12-14)

**Asked by:** owner: "bar only, start the teardown". The drawer, the card grid and the cards stay
Milo's and M@S's (`handedBack` in the defs).

```
acom.pricing (block: the filter bar)
  All Filters button ×1   acom.filter-pill (trigger kind: icon + label, knockout)
  filter pills ×n         acom.filter-pill (option kind; from M@S data, 4 on the page today)
  pill groups             internal (radiogroup per filter group)
  edge scroll buttons ×2  internal (pointer-only paging, hidden from assistive tech)
  search ×1               acom.search-field
    input                 body-sm
    search icon           icon
    clear button          acom.action-button (already ours, wraps s2.action-button)
```

**Reused:** `acom.action-button` (clear button). **New:** `acom.filter-pill`, `acom.search-field`,
and the block `acom.pricing`.

**Why Spectrum 2 didn't fit** (`s2Fit` in each defs, checked 2026-12-14):
- Pill: S2's action button is a button with an 8 px corner and gray fills. A filter pill is a radio
  (or checkbox): a button loses the group's arrow keys and checked state. Tag and segmented control
  are design data only, no web code, and are for other jobs.
- Search: Spectrum 2 defines a round search field in its design data but ships no web code for it
  (same as the checkbox). Built to that design data with S2 tokens.
- Bar: no S2 component is a filter bar.

**Authoring:** unchanged. Authors still place one M@S collection link with its section metadata;
the pills come from M@S data.

**Checks:** `check:composition` passes (tree above); `check:fast` 5 passed. The block's a11y floor
(6) and must-keep (3) items are written from Milo's behavior and WCAG; each is `manual: no code yet`
until build writes its browser check. The key one: `mk-pb-first-layout`, no shift from the bar.

**Open:** owner signs off the tree; then build. Design questions from entry 2 (1280 columns, 1920
frame, pill gap) still open; the pill gap is design-wins.

## 4. Build (2026-12-14)

**Asked by:** owner, "go" on the tree.

**Built:** `src/blocks/pricing/pricing.{js,css}`. `buildBar(groups, placeholders, translate)` returns
what Milo's builder returns (`root, trigger, triggerLabel, searchInput, clearBtn`), so Milo's hash
sync, drawer, availability and result counts run unchanged. Nothing measures the bar: the
stylesheet stacks it below 1280 and lays one row from 1280; if pills ever outgrow the row, the
search wraps above them (`flex-wrap: wrap-reverse`). `init(el)` is the plain block for test pages.

**Budget** (`scripts/budget-pricing-bar.mjs`: the bar's part of Milo's autoblock, drawer excluded,
Milo 8128ea41b = live): JS 2147 / 2361 B gzip, CSS 1667 / 1684. What a Milo page loads, shared
tokens included: JS 2347 / 2361, CSS 1695 / 1684 (11 B over: a warning, as for the hero). Trimmed
to get there: one mirrored edge fade instead of two, shared button resets, a smaller plain `init`.

**Live swap** (`scorecard/pricing-page.mjs`, `scorecard/pricing-swap.mjs --check`): the live page
with one line of Milo's autoblock changed to call ours. Layout shift, lab, one load per arm:

| Width | Milo | Ours | At rest |
|---|---|---|---|
| 1920 | 0.179 | 0 | same boxes (bar 1600, search 394) |
| 1440 | 0.176 | 0 | same (1200, 294) |
| 1280 | 0.156 | 0 | same (1067, 350) |
| 1024 | 0 | 0 | same, stacked |
| 375 | 0 | 0 | same, stacked |

Milo's bar changed its stacking twice per desktop load; ours never. Pictures:
`generated/scorecard/pricing-swap/{milo,ours}-<width>.png`. The one visible difference is the pill
gap (4, the design; Milo 8).

**Checks:** `scripts/check-pricing.mjs`, 15 of 15 on the live page: first layout at five widths,
named radio groups, pill names, the trigger and its drawer (opens, takes focus), hidden edge
buttons, focus ring and 40 px targets, the hash (pill and search) and the drawer following the bar.
Every floor and must-keep item now names it. `check:fast` 5 passed; `npm test` 105 pass.

**Drift** (in the defs): the hook class (`d-pb-hook-class`), pill gap (design wins), gray-75 for
4% black, subdued placeholder, wrap-above on overflow, the clear button not the atom's code.
Two design decisions, pending: `d-pb-1280-columns`, `d-pb-1920-frame` (recommend no-go on both).

**Not done yet in this stage:** the story (step 6) and the Figma rebuild in our file (step 7).
A 60-loads-per-arm live claim belongs to the speed stage.

## 5. The bar in Figma (2026-12-14)

**Asked by:** owner, "Figma". In our file only ("s2a x s2 x forge x milo", target pinned); the
Plans design file stays read only, so its "Nav Filter" could not be cloned across files. Built
with the same variables the design binds (`s2a/color/*`, `s2a/spacing/*`) and text styles
(`s2a/typography/label`, `body-sm`).

- Components in "acom — S2 wrappers" (`16612:198389`), each stamped 0.1.0:
  `acom/FilterPill` (`17194:197907`; State default/selected × Kind option/trigger, Label text
  property), `acom/SearchField` (`17194:197917`; State default/filled, Text property),
  `acom/Icon/Sliders`, `/Search`, `/Cross` (the code's own SVGs).
- Frames at 1920, 1440, 1280, 1024, 375 in section `17194:197918`, inside the board's Plans section,
  built from those components with the live labels and the code's search widths.

**Against the code** (Figma boxes vs `pricing-swap --check`, ours): 1024 every piece within 1 px.
At 1920, 1440, 1280 and 375 the last pill sits 2 px right and is 1 px wider in Figma: the code's
pills are sub-pixel wide (131.7, 100.6) and Figma rounds each, so the rounding adds up along the
row. Known, not fixed. The 375 frame clips the row without the code's edge fade and chevron.

## 6. Speed: live swap, 60 loads per arm (2026-12-14)

**Asked by:** owner, "speed". `scorecard/pricing-swap.mjs --loads=60 --widths=1440,1280,375`: the
live /pricing.html, Milo's bar and ours alternating, everything else the page's own; beacons
(and so Adobe Target) blocked in both arms. Lab numbers on the live page, not field data.
Results: `generated/scorecard/pricing-swap/2026-12-14.json`.

| Width | Layout shift, Milo (p50 = p75) | Ours | Difference (95% range) | LCP difference (95% range) |
|---|---|---|---|---|
| 1440 | 0.176; 59 of 60 loads over 0.1 | 0 on 60 of 60 | −0.176 (−0.176 to −0.176), p < 0.001 | +12 ms (−18 to +54), p 0.62 |
| 1280 | 0.156; 60 of 60 over 0.1 | 0 on 60 of 60 | −0.156 (−0.156 to −0.156), p < 0.001 | +6 ms (−38 to +26), p 0.63 |
| 375 | 0 (one load over 0.1) | 0 on 60 of 60 | none | +36 ms (−24 to +74), p 0.43 |

- On desktop our bar takes the page from over the Core Web Vitals line (0.1) to 0 on every load.
- No measurable speed cost on the live page: every LCP range includes zero.
- Ours never changed its stacking (0 changes on 180 loads); Milo's changed twice per desktop load.
- Field data moves over CrUX's 28 days only after a release; this is the lab step before it.

## 7. Board (2026-12-14)

**Asked by:** owner. Speed card `17200:198024` (cloned from the board's speed card `16828:5674`) in
section `17194:197918`, beside the rebuild frames, inside the Plans section: the one-sentence claim,
the 60-load numbers, why it moved, what can't be said yet, and the "couldn't Milo just fix that?"
answer. Screenshot-checked: nothing clipped.

## 8. Taps: what the bar costs to use (2026-12-14)

**Asked by:** owner, "keep moving". Field desktop INP on Pricing is 206 ms (p75, private notes).
`scorecard/pricing-inp.mjs`: live page at 1440, 3 loads per arm, worst interaction per tap
(Event Timing), beacons blocked.

| Tap | Milo, 1x CPU | Ours, 1x | Milo, 4x slower CPU | Ours, 4x |
|---|---|---|---|---|
| Pill: Students & Teachers | 32 ms | 32 | 80 | 72 |
| Pill: Business | 32 | 32 | 88 | 72 |
| Pill: Individuals | 56 | 56 | 120 | 128 |
| All Filters (opens the drawer) | 64 | 64 | 136 | 136 |
| Escape (closes it) | 48 | 48 | 64 | 64 |
| Search: type a letter | 48 | 40 | 56 | 56 |

- The bar's own taps are well under 200 ms in both arms, even at 4x; no difference between arms.
  Nearly all the time is paint (the card grid redrawing), not script.
- So the field's 206 ms is not the bar. Not yet found: candidates are the cards' own buttons and
  links, the global nav, and Adobe Target (blocked in these runs). Open.

## 9. Hunting the slow tap (2026-12-14)

**Asked by:** owner, "hunt". `scorecard/pricing-inp-hunt.mjs` (Milo as shipped, 1440, 3 loads,
worst event per tap, scripts from long animation frames) and `scorecard/nav-open-compare.mjs`.
Beacons and Adobe Target blocked throughout.

| Tap on /pricing.html | 1x CPU, median | 4x slower CPU, median (worst) |
|---|---|---|
| Global nav: open Products | 88 ms | **192 ms (208)**: 174 of it paint; 82 ms of script in the nav's `dist/main.js` click handler |
| Global nav: open Learn & Support | 56 | 128 (152) |
| A filter pill while the page is still loading | 40 | 56 (72) |
| Card: See terms | 48 | 64 (80) |
| Card: Free trial / Buy now (navigation stopped) | 24 | 24 (32) |
| Card further down: Buy now | not measured (the click missed) | |

- The slowest tap found is opening the global nav's mega menu: at 4x it reaches the field's
  206 ms. Nothing in the page's own blocks comes close.
- Not a Pricing thing: the same open is 176 ms at 4x on the homepage (2,327 elements, no cards),
  152 on Pricing (3,881 elements, 109 cards). On the two plans pages the click found no Products
  button (a different nav there), so they are not compared.
- Likely cause of the field number: the global nav, which is Milo's (FEDS), outside acom's
  blocks. Not proven: Target was blocked, and the field sample is all desktops, not a 4x CPU.
- Our bar does not change INP (entry 8). Mentioned, not fixed: the nav is another team's area.

## 10. Story (2026-12-14)

**Asked by:** owner, "move on" (the nav finding stays in our notes). Build step 6.

- `apps/storybook/stories/dotcom/PricingBar.stories.js`: "adobe.com/Blocks/Pricing filter bar",
  four stories at 1440, 1280, 1024 and 375 (each sets its viewport: the bar's layout follows the
  window, not its container), a `selected` control. Content is what the live page hands the bar:
  `src/blocks/pricing/fixtures/live-bar.json`, read by `scripts/read-pricing-bar-fixture.mjs`
  (2 groups: Category ×9, Customer Type ×3; translated names).
- `check-storybook.mjs`: 4 of 4 pass. One change to the check: a control hidden from assistive tech
  on purpose (`aria-hidden`, out of the tab order; our edge arrows) no longer counts as unnamed,
  as in axe. The one refusal left is the Homepage page story: a Storybook cache request failed
  (not Pricing; not looked into).

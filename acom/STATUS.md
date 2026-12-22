# acom: status

**Every check proven able to fail (2026-12-16).** `npm run check:prove` plants one known fault per check (32 cases since C2-57) and expects a refusal; it restores the planted file and whatever the check wrote. It found the What's New overlay could never fail (no exit code; named differences of any size); now it exits 1 and pins each named difference's size (`--pin`). Since C2-57 every overlay pins its named differences (`scripts/overlay-pins.mjs`, `--pin`), and check:prove has 32 cases (pins, motion, Milo trim added). The four overlays against live Milo only print (C2-58). The router marquee has its overlay since C2-56 (every block now has one); it fixed the 1920 card width and added d-hero-copy-spacing for Will. News's stagger runs on our motion recipe since C2-55 (+117 B gzip shared sheet, owner kept); Products' stays Milo's (C2-60). `npm run build` runs end to end again since C2-59 (the Spectrum checkbox defs lacked Figma bindings; now `NONE`, its contract derived). Every built piece has a story of its own since C2-48 (27 of 27; 71 adobe.com stories). A hand edit to a file in `milo/` stops the next build, with its diff (C2-44, `scripts/milo-guard.mjs`); `ACOM_OVERWRITE_HAND_EDITS=1` overwrites once it is recorded. `check:prove` has 36 cases. The redesign pages are inventoried (C2-37, `docs/redesign-pages-inventory.md`): 10 live, 23 block kinds; only rich-content reaches them today. C2-22 started: rich-content takes the product pages' section headings (per screen size through Milo's own reader, `dark`, `narrow`); test pages `harness/milo/pdp-headings*.html`. Held against the Photoshop design and Milo by `overlay-pdp-headings.mjs` (in check:all): 351 match, 16 known, 0 fail; `check:prove` has 38 cases. Tabs (C2-22): built 2026-12-17 (`src/blocks/tabs`, swapped in for Milo's tabs); `contracts/acom/tabs` composes new `s2.tabs` and `s2.radio-group` contracts and our `s2.picker`; CC Pro plans first; the dark pill hands back to Milo's tabs until the segmented control is built. check-a11y tabs 12/12, `check:prove` 40 cases, story `adobe.com/Blocks/Tabs`; JS 3,164 / 6,405 and CSS 989 / 3,083 B gzip. Overlay `overlay-tabs.mjs` (in check:all): 184 match, 34 known, 0 fail; tab type is heading-5. Our merch card runs in a Milo page since C2-63 (Dec 18): it answers Milo's M@S autoblocks (the Studio link authors paste), test page `harness/milo/plans-cards.html` (9 panels, 24 cards, prices from a stand-in for commerce.js), held by `overlay-plans-cards.mjs` (in check:all): 38 match, 0 fail; tabs' card motion now takes our cards; two new `check:prove` cases, both proven. Dark set (Photoshop, Premiere, Firefly) built to the design as text tabs on black (WORKLOG §6–7): overlay 245 match, 57 known, 0 fail; a11y 12/12; stories added. Open for Will: d-tabs-dark-phone (phone row overflow, heading spacing, billing pill). Motion done (WORKLOG §8): cards rise in as Milo's, 136 checks hold (check-tabs-motion.mjs). Figma side for tabs done Dec 17-18 (WORKLOG §9-10): board chapter 14 in the Plans section; acom/Tabs, acom/RadioPill, acom/PickerField in acom — S2 wrappers; 14.3 overlays (shoot-tabs-overlay.mjs); 14.4 recordings, ours beside Milo's (record-motion-pair.mjs --clicks; videos reach Figma via the bridge fetching localhost:9300). The recordings found two bugs, fixed Dec 18: a panel section's background covered its cards (Milo's z-index rule added to tabs.css) and the heading sat on Milo's #131313 .dark fill (cleared in rich-content.css); overlay now checks both: 253 match, 57 known, 0 fail; two new check:prove cases, both proven. Uncommitted, awaiting the owner's OK. Product-page headings' Figma side done Dec 18 (rich-content WORKLOG §9): chapter 15 in the Plans section; acom/SectionHeading 0.2.0 (Show Body, Measure=narrow, Align=start, Breakpoint=wide); 15.3 overlays (shoot-pdp-headings-overlay.mjs); the pictures show two things the overlay doesn't check (paragraph measure at 1440, letter spacing at 1920). Pushed `6d6b590d`. Next: owner's call (C2-63 done; uncommitted). Figma keyframes for tabs later. Router-marquee CSS is over its budget (2,579 / 2,385 B gzip), from before C2-63. C2-64 (Dec 21): tabs, rich-content and merch-card reach Milo's helpers through `miloLibs()` (the folder the page loaded Milo's utils.js from), not by climbing folders; the block build refuses a relative path into Milo (`check:prove` `milo-libs-relative`, proven); proven on a page loading Milo from another origin. A refused block now stops the block build before anything is written (C2-66): a partial build had dropped tabs' tokens from the shared sheet. Korea's free-trial rule (C2-65, Dec 21): six blocks opt in through their contracts (`milo.button-rules`) and run Milo's own rule on /kr before reading their buttons; `npm run check:wiring` holds our blocks to Milo's wiring in en-US, de and kr, and en-US with a personalization manifest (C2-69): labels, links, Korea rule, personalized text and links; 32 of 32. Category router left out (d-cr-kr-rule: no-go, owner Dec 22). Analytics inside blocks (C2-70, Dec 22): check:wiring also compares, in en-US after 6 s of autoplay and a pointer over each block, every on-screen link label (position number set aside), every label inside the blocks, every event sent, block status and preloads; named differences are pinned exactly. Router marquee writes Milo's `rm-slide` and `rm-nav-<n>--<slide title>` labels and sends Milo's slide-seen events; What's New labels link then pause as Milo's base-card, in Milo's own (translated) pause words; both through `milo/styles/acom-milo-analytics.js` (beside the rules module). Pending: d-cr-analytics-budget (category router +40 B to match, patch in hand), d-tabs-nested-label (Milo mislabels outer tab panels), d-rm-link-positions. Coverage of all 36 wiring hooks: `docs/wiring-coverage.md`. Every decision is in the format again (C2-67): tabs' eight and rich-content's one; tabs has its decisions sheet (7 waiting). Takes about 8 minutes; needs Storybook for 5 cases; never alongside check:all.

**check:all covers every block's design overlay but the router marquee's (2026-12-16).** Added the merch card floor and overlays (plain and Lit), rich-content, Social Proof and What's New. `--live` adds check-pricing on live /pricing.html (headed; one at a time); `--engines` adds WebKit and Firefox (Firefox needs `npx playwright install firefox`). C2-51 done; router marquee overlay is C2-56.

**Contracts for four built pieces (2026-12-16).** filter-pill, search-field, price-group and feature-section were still marked "planned", so derive skipped them and their drift went unmeasured. Their defs now name the real selectors (the search icon is `.acom-pricing-icon`, not the planned `-icon` class); all four derive and validate. Proof: a planted pill color change made `derive-contracts --check` refuse (exit 1). Dot pagination is now adobe.com's own atom, brought over from S2A's spec as the product lockup was (`own-atom.mjs` picks a generator per atom; derive reads its contract from the built CSS); Social Proof uses it. C2-50 done. Audit follow-ups: C2-51 to C2-54.

**Plans pages in Storybook, honest (2026-12-15).** The page story had put the Pricing page's filter bar on CC Pro plans. Now `adobe.com/Pages/Plans pages`: CC Pro plans and Pricing, section by section as live, dashed boxes for what isn't rebuilt (heading, tabs and the Plans for switch, See all plans, Why choose, FAQ; Pricing's cards and drawer): C2-49. Merch card: opening one card no longer moves the others (two shared rows, subgrid; merch-card WORKLOG 13). Since Dec 16 the toggle opens and closes the whole row, as Milo's (WORKLOG 14).

**Router card lockups vanished in Storybook (2026-12-15).** The shared sheet loaded after the router marquee's, the progress bar atom's `position: relative` won, and the lockup drew 0px. Fixed with two-class rules there and in the category card (its lockup gap); new `scripts/check-sheet-order.mjs` (check:all, Storybook) loads the shared sheet last on purpose and refuses any change; it catches the old rule. Router marquee Milo CSS 2,572 to 2,579 B (already over; the hero question is still open). Router marquee WORKLOG 38, category router 28.

**Stories for every built piece (2026-12-15).** The merch card, filter pill and search field had none; now they do, plus a CC Pro plans page story (the bar over our cards). New rule in block-build and the profile, checked by `scripts/check-stories.mjs` in check:fast; 15 older pieces seen only inside a block's story are its WAITING list (C2-48). Design calls d-pb-1280-columns and d-pb-1920-frame: message drafted for the Plans designer, owner to send.

**Pricing filter bar (2026-12-14).** Plans pages next, picked for speed; Pricing first. Bar only (owner). Built, in Figma, story, swapped live: desktop layout shift 0.176/0.156 → 0 on 60 of 60 loads, no measurable LCP cost; speed card on the board (`17200:198024`). Taps: the bar does not change INP; the field's 206 ms desktop INP is likely the global nav's mega menu (192 ms at 4x CPU, same on the homepage), kept in our notes only (owner, 2026-12-14) Overlays done: every piece within 1 px of the design or named, live Milo differs only by the pill gap, the story matches the live page; fixed the pill stroke (transparent border, keeps an edge in high contrast) and the phone fade (68, as drawn) (`scripts/overlay-pricing.mjs`, `overlay-pricing-milo.mjs`, `check-pricing-storybook.mjs`; Figma `17202:198047`) (`contracts/acom/pricing/WORKLOG.md` 1–12). Motion skipped (the bar doesn't move); board chapter 13 in the Plans section, header `17204:198057` (WORKLOG 12). Open: two design calls (d-pb-1280-columns, d-pb-1920-frame). The Milo page's CSS is 5 B over budget (1689/1684; trimmed from 12), accepted as a warning for now (owner, 2026-12-15, WORKLOG 13). CC Pro phone shift: no real-visitor data coming soon (owner, 2026-12-15), so 10 lab loads with Target's real answers ran: 0.0003 shift on 10 of 10; not the A/B test or Target before scrolling (private findings). Scrolling to the bottom: also 0.0003 on 10 of 10. The lab can't reproduce it; parked until field data can be split (network, signed in, region).

**Drop-ins (2026-12-07, owner: C2-6).** Our blocks replace only the code inside Milo's blocks;
tables, block names and section styles stay Milo's. What's New is a drop-in for base-card (one
block per card); every What's New script and the story read the new markup (motion 13/13,
Storybook 115/115, against Milo all named). Against the design, Milo's section layout now moves
the cards (up to 4 px sideways, gaps up to 92 px): open owner call d-wn-section-layout.
rich-content is ours for the section-heading shape, every other shape handed back to Milo's own
(C2-8, done: overlays 134 match / 0 fail, `acom/SectionHeading` 0.1.0 in Figma, live: no measurable
speed cost; `contracts/acom/rich-content/WORKLOG.md`). The category router's phone shift is gone.
Open for Will: d-rc-phone-gap, d-rc-heading-wrap-1024, paragraph width (C2-9). The paragraph below
predates the drop-in.

**What's New, the third block (2026-12-07), stage 4 of 7 (motion) done.** One block
(`acom-whats-new`, owner: go) against base-card + rich-content (owner: go): Milo bundle JS 3285 /
3746, CSS 1991 / 5617 B gzip. Against the design (`scripts/overlay-whats-new.mjs`): 1440 61/61,
1920 / 1024 / 375 60/61, each leftover named. Against live Milo (`scripts/overlay-whats-new-milo.mjs`):
type and hover match; every other difference named (the design's widths, padding, gaps, the hero's
pause control). Story = test page (`scripts/check-whats-new-storybook.mjs`, 115/115). Fixed: the
link trimmed to its capitals (`text-box`), its chevron, the phone intro gap, the pause place at
1024, and a missing video poster when Milo's loader swaps the picture first. Test pages now play
Milo's videos too, and `read-milo-block` finishes Milo's scroll motion before measuring. Board:
chapter 9, section 16864:6514. Motion (`scripts/check-whats-new-motion.mjs`, against Milo's
recording): 13/13 — settle, rise, picture settle, hover, reduced motion. Fixed on the way: media
`overflow: clip` (hidden broke the pictures' view timelines), the video no longer scales, the rise
timed over Milo's section tail, Milo's hover curve (`motion-easing-media-hover`). Known: phone
settle up to 9% sooner (Milo's card is 38 taller), corner grow (design). Figma motion study 9.4,
section 16865:6973. Rebuilt in Figma: `acom/WhatsNewCard` 0.1.1 + frames at four widths (section 16865:13762), within 1px of the code but for line wraps. Torn down (stage 1b, retrofitted): contracts `acom.whats-new-card` and `acom.whats-new-card-row`. Stage 5, speed, done: lab done (`WORKLOG.md` 9: less work than Milo on load, scroll and hover, half the bytes; DOM nodes 75 vs 69 is the one fail, an owner call); live swap, 60 loads per arm per width (`WORKLOG.md` 10): no measurable speed cost on phone or desktop; on desktop the hero shows ~40 ms sooner with our What's New, cause unproven; the owner chose not to isolate it (it favors us), and it is never quoted. Committed b4eb867f. Node count: the chevron stays an inline SVG, an owner decision (d-wn-nodes); the node check allows its 8 nodes. Design calls: 4 (`whats-new.decisions.md`). `WORKLOG.md` 1–10.
Next: motion (`block-motion`), including the phone mid-scroll comparison. Authors must write
`spacing-3xl`, not `spacing-3xl-top, spacing-3xl-bottom` (Milo ignores both together).

**Block-rebuild skills (2026-12-06).** The method both blocks went through is now seven skills in
`.claude/skills/` (`rebuild-block` + one per stage), team-neutral: a profile per team holds what
differs (`rebuild-block/profiles/acom.md` is filled in; `_template.md` for Milo, Consonant, S2A,
Bacom…). Follow-up when a third block needs them: give the `*-category-router.mjs` scripts a `--slug`.

## What it is

acom is adobe.com's design system on Spectrum 2, and the home of all new work
since 2026-12-02 (S2A is in maintenance). It holds the homepage rebuild for Milo:
tokens, atoms, molecules, blocks, then the page. Start with `acom/README.md` for
the layout and `acom/contracts/README.md` for the contracts. The plan behind the
layout is `docs/future-notes/acom-architecture-plan.md`; the homepage plan is
`docs/future-notes/homepage-from-spectrum2-plan.md`. Figma: page "↳ Homepage
rebuild" (`16660:210055`) in "s2a x s2 x forge x milo"; the code map
`16683:11028` and the layout `16683:11316` are there.

## Run and deploy

From `acom/`:

```
npm run build              build-s2, build-tokens, build-atoms, build-blocks, in that order
npm run build:s2           contracts/s2 -> derived contracts + generated/s2 renders + Spectrum stories
npm run check:all          every check below in one run, one line each (Storybook ones when it runs on 6006; ~15 min)
npm run check:fast         the checks without a browser: tests, contracts, composition, coverage, decisions (seconds)
npm run check:coverage     every contract has its tier's sections; every a11y floor and must-keep item names a check that reaches it
npm run check:a11y         every block's floor and must-keep items in a browser (router marquee's floor: check:blocks)
npm test                   the unit tests
npm run check:tokens       theme resolves in light and dark; recipes run, and stop under reduced motion
node scripts/check-atoms-browser.mjs   each override against Milo's own values, light and dark, ltr and rtl
npm run check:blocks       the 10 accessibility floor items at 1440 and 390
npm run check:motion       Figma, its video and the code against the contract's tracks (16 checks)
npm run check:milo-trim    the trimmed Milo CSS drops nothing a visitor can see
npm run measure:milo       ours against Milo's own block on a real Milo page (harness/milo)
npm run check:storybook    the 9 adobe.com stories inside the full Storybook (needs it on 6006)
npm run decisions          check drift decisions; write each block's decisions sheet
npm run figma:motion       Figma keyframes from the tokens, as a figma_execute script; --dry-run writes nothing
npm run figma:evidence read | video <url>   re-read Figma's motion evidence and save the render
npm run pull:s2            re-vendor Spectrum 2 from @adobe/spectrum-wc into source/s2 and contracts/s2
```

Storybook: `adobe.com/…` (`apps/storybook/stories/dotcom/`) and `Spectrum/…`
(`apps/storybook/stories/spectrum/`, generated by build:s2). Its serve and build
commands run build-tokens and build-atoms first.

`milo/tokens.css` stands on its own on a Milo page. It uses the Milo atoms'
names (`--s2-*`, as the pipeline renames Spectrum's `--swc-*`) and carries every
Spectrum token it points at. On a page, load it after each atom's
`<slug>.tokens.css`, then the atom's `<slug>.overrides.css`.

## Now

- **Merch card, two outputs from one contract (2026-12-10).** `contracts/acom/merch-card`
  builds a plain Milo block, a Lit element and a stand-in for M@S's own `<merch-card>` file
  (`src/blocks/merch-card/`, `lit/`, `mas/`). Evidence, build, overlays and the live swap are done;
  detail in its `WORKLOG.md` (entries 7 to 11).
  - Design overlay: all 16 pieces within 1 px at 375; every difference at the other widths is named.
  - Live swap on the CC Pro plans page, lab, 60 loads per arm per device: cards priced and ready in
    2,597 ms against 2,847 on a phone, 773 against 942 on desktop; LCP the same (it is not a card).
    Script: `scorecard/merch-card-swap.mjs`; write-up in `scorecard/FINDINGS.md`.
  - Open design calls: `d-mc-radius`, `d-mc-addon-price`, `cb-figma`.
  - Not covered: INP, variants other than pro, quantity picker, modals, M@S's analytics events.
  - Board: overlays in the Plans section, frame 17089:218451. No speed card there yet.
- **Fixed: the shared sheet no longer changes other pages (C2-40, 2026-12-15).** The homepage's
  panel rules (`src/page/panel.css`) apply only under its rolling hero (`main:has(.parallax-move-up-fast)`).
  Live CC Pro plans with our sheet: tabs padding 0, as Milo's (was 128); live homepage unchanged.
  The category router test pages author the hero's style, as live. Check: `scorecard/panel-scope.mjs`.
- **Category router overlays run again (C2-46, 2026-12-15).** Both scripts were broken since C2-6;
  the design overlay now names its differences (0 open) and is in check:all. New drift
  d-cr-section-layout (accepted). Against Milo, 2 px left unnamed until Milo is re-read live
  (`contracts/acom/category-router/WORKLOG.md` 27).
- **Built files and hotfixes (2026-12-10, proposed by the owner).** Ship the fix, record the exception
  in the contract, lock it, open a ticket for its owner, put the answer back in the contract; ADRs and
  contracts point at each other. `docs/decisions/exceptions-and-hotfixes.md`. Missing today: a rebuild
  overwrites a hand edit without a warning (C2-44), and the automatic tickets (C2-43).
- **The homepage is a proof, not a restart (2026-12-10, owner).** Contracts and drift checks can start
  on existing blocks; styles next; a block is rebuilt only when it is being redesigned anyway. What
  goes in replaces what comes out. Reason: engineers asked what "build" means and whether the C2 work
  would be redone. In `docs/build-a-block.md`, "Questions engineers ask", and on the board in
  "Start here", card 17129:6596 (no link until the doc is pushed).
- **How to present it (2026-12-10, owner).** For engineers, lead with drift and keep size and speed as
  backup.

- **Hero and MAS, set straight (2026-12-09):** the hero has read MAS fields since 2026-12-03; a stale
  comment in `scorecard/live-swap.mjs` said otherwise and is fixed. The 60-load six-block run still
  uses pre-resolved hero text with the promo left out; as authored is 15 loads, hero only. Open:
  one as-authored run with all six blocks at 60 loads; the Korea free-trial rule; the MEP preview
  clone event; analytics attributes not audited across the six blocks.

- **Material for Milo engineers (2026-12-09):** five videos on the board with transcripts in
  `docs/videos/` (one page each, and `all.md`); the board's "Start here" opens with the goal in
  four pictures: one shared system, and contracts so drift can be measured. The contract's
  judgment file is described as drafted by an agent and decided by a person, not hand-written.

- **A Milo branch of the six blocks, local (2026-12-09, uncommitted):** `scripts/export-to-milo.mjs`
  lays `milo/` into a Milo checkout as three steps (add, register, swap); `serve-milo.mjs` takes
  `MILO_LIBS` to serve another checkout. Clone at `~/Desktop/milo-acom-poc`, branch `acom-s2-poc`.
  Not pushed. Detail in `context/HANDOFF.md`.

- **For Milo engineers (2026-12-09, pushed `83287994`):** `docs/build-a-block.md` says what a Milo
  page loads (one script and one stylesheet per block; atoms folded in at build; the shared sheet
  rides in the hero's CSS), shows a block's code, the six steps, and what is not done. Written
  after a first walkthrough with an Express developer whose worry was a file per component. On the
  board: card 17007:199273 in "Start here". Open: how the files would land in Milo itself.

- **News and Products finished on the board and in the design file (2026-12-09, C2-38, pushed `83287994`):**
  `acom/ProductCard` 0.1.0 (17001:198544), Products frames at four widths in 12.2, 619 of 624
  within 1px of the code (the five: S2's button, 140 in Figma, 142 in the browser). Overlay pictures
  in 11.3 and 12.3, recordings (ours beside Milo's) in 11.4 and 12.4. New
  `scripts/record-motion-pair.mjs`. **Bug found and fixed in News:** under reduced motion the
  section's background covered the titles, links and icon; `.acom-news` is now `position: relative`
  and `a11y-news-reduced-motion` checks what is painted on top (News WORKLOG, last entry). The
  progress video's "Figma rebuild still to come" line for Products is now stale.

- **Social Proof complete (2026-12-08, late):** all stages, the Figma rebuild included
  (acom/TestimonialSlide 16982:197471, board 10.2; WORKLOG 7). Only the optional Figma motion is left.
  Next block: News.

- **News, the fifth block (2026-12-08, night, uncommitted):** all stages. Drop-in
  for Milo's news; new molecule `acom.news-item` (S2 has no text teaser). JS 930 / 913 B CSS gzip
  against a like-for-like budget of 1312 / 1177 (owner call d-news-budget). a11y 10/10, motion
  239/239 (Milo's stagger, 768 up), overlays 0 open at 4 widths, unit 4/4, lab no slow frames.
  Figma: `acom/NewsItem` 0.1.1 (16983:197800) and frames at four widths, 224/224 within 1px of the
  code; board chapter 11 (16983:197801). On the homepage story. Live: no measurable speed cost, desktop +21 ms, phone -41 (WORKLOG 9). check:all 20/20.
  Calls: d-news-phone-eyebrow (design), d-news-link-names (authors), d-news-link-shared and
  d-news-budget (owner). Next block: Products (Milo block not confirmed).
- **Products, the sixth and last block: build done (2026-12-08, night, uncommitted).** Stages 1,
  1b and 2 (WORKLOG 1–4). Owner: hero is in; tree signed off; frosted glass became semantic tokens
  `surface-glass` / `surface-glass-blur` (Spectrum 2 has none). Drop-in for Milo's `explore-card`
  (one block per card), new molecule `acom.product-card`; rich-content gained the dark hero shape
  (our button, Milo's garage-door hooks kept). Budget JS 1106/1181, CSS 1074/1100 (hand-back to Milo
  for other card shapes dropped to fit: d-pc-shapes, owner). rich-content 2059/3033. Unit 97/97,
  a11y 10/10, check:all 20/20, 25 stories; the homepage story has no placeholders left. Calls:
  d-pc-height, d-pc-hero-frame (design), d-pc-phone-margin (Will), d-pc-shapes (owner). **Overlays done (WORKLOG 5):** 0 open at 1920/1440/1024/375
  (`overlay-products.mjs`, in check:all, now 21 checks); fixed the hero button gap (24, not 40),
  phone grid padding, hero copy top to the design (d-pc-hero-top, Will), story/test-page tie. New
  call d-pc-arrow-icon (design). **Motion done (WORKLOG 6):** 577/577 against Milo
  (`check-products-motion.mjs`, in check:all). **Speed done (WORKLOG 7–8):** lab no cost (glass free
  on the GPU); live 60 loads, all six blocks ours: no measurable speed cost, phone and desktop. Board chapter 12 done (16995:198181; WORKLOG 9); the Figma rebuild of the card is C2-38 (also News's overlay pictures and motion recording for the board). Progress video re-rendered for six blocks 2026-12-09 (private, `context/private/acom-progress/video/`); a contracts deep-dive video beside it (`context/private/acom-contracts/video/`), both on the board in 'Start here'. **Plan to March 5 (2026-12-09):** `docs/future-notes/acom-proof-plan.md`, phases P0–P4;
  backlog C2-16 to C2-37. Found: light/dark not wired (Milo's `.dark` doesn't set `color-scheme`;
  C2-19); checks were Chrome only (C2-27): `scripts/check-browsers.mjs` now holds all six blocks against
  Chrome in WebKit 26.5 (clean: 353 pieces within 2 px, nothing hidden in motion); Firefox's Playwright
  build won't start on this Mac (macOS 27.2.1), still open; the CI scorecard's two standing fails are fixed (node count tracked; motion half 'not run'), four
  timing lines still fail on the shared runner (C2-30); live full-page scroll not yet run with all six blocks (C2-18). Whole-page CSS tally
  done (C2-17): +0.4 KB of 108 KB with all six ours.

- **Progress video (2026-12-08):** `context/private/acom-progress/video/` (gitignored), 14 scenes:
  `python3 assemble.py` then `node render.mjs voice|stills|video` from `acom/`. 17 scenes, 6:44; on the board in "Start here" (frame 16983:198178, below the first video; everything below moved down 1414).

- **Rules and checks caught up across all blocks (2026-12-08, late, uncommitted).** Every block
  contract now has `a11y.floor` and `must-keep` as items with an id and the check that proves it
  (51 rules: 48 in a browser, 1 unit, 2 by hand: router marquee poster-first, the test pages have no
  video; Social Proof contrast over the photo). New `check-a11y.mjs`, `check-coverage.mjs`,
  `check-all.mjs`; scorecard axe now covers all four blocks (0 serious anywhere; Milo's category
  router has 1 on phone). Fixed on the way: `check:storybook` refused every What's New and Social
  Proof story since 2026-12-07 (it measured a 0px stylesheet); `decisions.mjs` refused What's New
  (two wordings) and never saw Social Proof's or rich-content's pending calls (they sat outside the
  drift list; moved). Open: the arrows keep Spectrum's 0.13s press and hover feedback under reduced
  motion (Spectrum's atom as shipped; a question for Spectrum, not fixed). Acom checks still don't
  run in CI. Also stale and fixed: the category router's story still moved the heading into the
  block (pre-C2-6) and `check-category-router-storybook.mjs` crashed on the old class; the story now
  renders our rich-content in its own section with Milo's page styles (46 of 46 match at every
  width, the old 32px "known" gone). `npm run check:all`: 17 of 18 pass; the one refusal is the
  category router's "Live adobe.com" story, whose local media copy was never fetched
  (`node scripts/fetch-category-router-posters.mjs`, headed Chrome; adobe.com blocks headless).

- **Social Proof, the testimonials carousel (2026-12-08, uncommitted; WORKLOG 1-3 in
  contracts/acom/social-proof).** Next homepage block, built from the smallest piece up. Stage 1
  evidence (design 4 widths, live Milo carousel-c2 measured; `scripts/read-milo-social-proof.mjs`),
  1b teardown (new contracts carousel, testimonial-slide, dot-pagination; block defs), stage 2
  build: `src/blocks/social-proof`, a drop-in for carousel-c2 (SWAPS). 22 `--acom-carousel-*`
  tokens, `type-title-2-*` and a typography title-2 role. JS 3,176 / 4,758 B, CSS 1,540 / 2,180 B
  gzip for Milo. npm test 85/85, composition and derive checks clean; story matches the test page.
  Our rich-content now skips a table marked `data-acom-built` (the carousel builds its slides'
  copy), so the two ship together. Tooling: a `planned` field lets a teardown write an atom or
  molecule contract before code exists (build-atoms and derive-contracts skip it).
  **Stage 3 overlays done** (WORKLOG 4, `scripts/overlay-social-proof.mjs`): design 19/22, 22/22,
  22/22, 15/16 at 1920/1440/1024/375, everything else named; board chapter 10, section 16976:200159.
  Fixed: `cta-solid` now carries `cta`'s 14 label and 24 padding (hero's solid buttons too), and the
  quote's opening mark hangs. **Stage 4 motion done in code** (WORKLOG 5, `scripts/check-social-proof-motion.mjs`): slide, spread
  and arrows within 0.01 of Milo; copy KNOWN (taller box); reduced motion holds. **Stage 5 speed done** (WORKLOG 6, FINDINGS 2026-12-08): no measurable
  speed cost, all four blocks, phone and desktop, 60 loads; Social Proof's own desktop range only just
  includes zero (+30 ms, -3 to +72), rerun optional. Board chapter 10 done (10.1–10.6). Scroll tuned below Milo's.
  **Next:** the desktop rerun's result into WORKLOG 6 and board 10.5; Figma rebuild (10.2) when wanted. dot-pagination stays `planned` (dots built inside the carousel).

- **Category router on the live page (2026-12-05, uncommitted; WORKLOG 23, FINDINGS 2026-12-05).**
  The live swap now swaps the category router too (it had only ever swapped the hero; arm
  `ours-hero` / `--hero-only` keep Milo's). Two live-only bugs fixed: heading hidden under Milo's
  section background layer (test pages now author the live `background #fff`); posters loaded at
  page start (now within a screen of view, as Milo's lazy pictures). Results: phone no measurable
  difference; desktop ours 35-60 ms later in 4 of 5 runs, not the category router (three-arm run),
  first paint moves too, likeliest the shared sheet in the head. Ledger 111.0 vs 107.3 KB.
  Committed 5ce9fc5f (the live claim), then 2ed82971 (WORKLOG 26, FINDINGS late night): the
  shared sheet ships with the first block. router-marquee defs milo["carries-shared-sheet"]: true;
  the build writes the sheet (marked --acom-shared) at the top of the hero's Milo CSS; every block
  loads /styles/acom-shared.css once if the marker is missing (SHARED_GUARD). Category router JS
  2835 / 2835 B (splitAlt became altVideo). Live, 60 loads, as built: desktop 568 vs 586 ms, phone
  862 vs 915, neither measurable: **the claim holds for what ships.** Board 8.5/8.6 updated.
  Open: whether the hero's CSS budget counts the carried sheet.

- **Category router, speed in the lab (2026-12-05, uncommitted; WORKLOG 22).** Scroll: desktop
  45.9 vs Milo 51.4 ms, phone 393.8 vs 1,720.5; hover (each card opened) 269.5 vs 317.2; page
  load: new scorecard check `category-router-performance`, 16/18 no worse than Milo, bytes
  5,154 vs 6,146 B. Fixed: the scroll script's parked pointer opened cards mid-scroll (both arms);
  the Milo bundle kept its comments (3,953 B, now 2,640); build-blocks now weighs the bundle a
  Milo page loads (JS refuses, CSS warns). **Open for the owner:** DOM nodes 87 vs 56 (design
  structure); hero shipped CSS 2,572 vs Milo 2,385 (warn or refuse); the lockup atom bundled
  twice on a page with both blocks. **Next:** live page swap + ledger (headed Chrome; auto mode
  may block adobe.com, then the owner runs them), board chapters.

- **Category router, phone autoplay + Storybook check (2026-12-04; WORKLOG 20-21).** Committed and
  pushed 82052e67: on phones the frontmost card at least 60% on screen plays its video (Milo's
  behavior), covered cards stop and rewind, never under reduced motion; the JS build drops
  whole-line comments, budgets re-measured from Milo the same way (category router 2223/2835,
  router marquee 7976/10382). Uncommitted: `npm run check:category-router-storybook` (story vs
  test page at four widths, 45/46 the same; the one known difference is Milo's section spacing
  `spacing-xs-bottom`, which Storybook doesn't load). The live story now prefers a local copy of
  the media (`src/blocks/category-router/fixtures/media/`, gitignored), saved by
  `fetch-category-router-posters.mjs`. **Open:** the owner runs that script (headed Chrome; the
  auto-mode permission check blocked it), then check:storybook should pass 15/15.

- **Category router, steps 2-4 done (2026-12-04, committed 77384bbb; category-router WORKLOG 10-17).**
  Card, row, heading and block overlaid on the design at 375/1024/1440/1920 with adobe.com's real
  posters (`scripts/fetch-category-router-posters.mjs`, headed Chrome): 1440 41/41 within 1px.
  Hover follows the design over Milo: a middle card grows from its center, card 1 and 5 open fully
  on screen, width eases on motion-duration-control + easing-expressive (`--cr-pin`, container
  query); build-blocks now refuses a transition on a layout property without a `/* layout: */`
  reason. Motion check 13/13. Page panel: top/bottom padding (token panel-padding, 128 at 1280+,
  80 below, as the design's Body frame). Phone cards at the design size (359x463, picture 351x279, token category-card-media-height-phone). Phone: the sticky card is capped so its bottom stays 24px
  on screen (Milo's `min(18%, 100dvh - height - 24px)`, card height from a ResizeObserver; JS
  3053/3082 B). The hero rolls under the panel: Milo's `parallax-move-up-fast` section style, kept
  by name in panel.css on our hero-move-up / hero-fade-to-dark recipes (token panel-hero-dim).
  Figma (branch file, Homepage rebuild page): CategoryCard 0.2.1, rebuild frames with the
  design's padding variables, overlay section 16779:6367 and scroll+hover Motion section
  16779:11283, notes in the board's note-card style. Against live Milo: `scripts/overlay-category-router-milo.mjs` (WORKLOG 19, Figma section 16792:16220); every difference is a named design choice except a 2.4px row offset at 1440/1920. **Next:** steps 5-6 (speed scorecard + ledger,
  board chapters); design questions: phone deck vs Milo's stack, card 2's Firefly panel, 1024's
  older type, card fill, copy gap, where 80 turns into 128 (we use 1280), the 124 section gap at 1440.

- **Category router, redo the router marquee's way (2026-12-04, uncommitted).** Owner: build it
  smallest piece up, overlay on the new design (Home — A.com fMKQndDRSNu4yTjDYyiQoN, 8473:16613 /
  18202 / 17134 / 17667) and on live Milo at each width, motion against Milo, speed + ledger, board
  chapters. **Step 1 done:** `scripts/read-figma-category-router.mjs` (REST evidence),
  `scripts/figma/read-category-router-type.js` (plugin; rendered type in
  `category-router.figma.type.json`: REST reports only the base 56px), `scripts/read-milo-category-router.mjs`
  (live layout, `fixtures/milo-layout.json`); 12 drift entries in the defs (WORKLOG 8). Bug found:
  our heading/paragraph/description type is not responsive. **Step 2 started:** the page panel
  (`src/page/panel.css`, tokens `--acom-panel-*`, built into acom-shared.css by build-blocks from
  `src/page/*.css`): 32px corners overlapping the section above, 16 on phones, keyed on Milo's
  `rounded-corners-top/-bottom` styles. Measured on both test pages and in Storybook. **Next:**
  log the panel in the defs + WORKLOG 9, then the card (responsive type, 2-line clamp) with
  overlays at 375/1024/1440/1920, then row, heading, whole block.

- **Category router, started 2026-12-03.** Milo's live block recorded at phone and desktop, motion
  and reduced motion: `scripts/record-milo-category-router.mjs`, numbers in
  `src/blocks/category-router/fixtures/milo-scroll.json`, write-up in
  `contracts/acom/category-router/WORKLOG.md`. Scroll-driven CSS on margin and filter (phone layout
  137 ms with motion, 9 without); no reduced-motion rule of its own; reduced desktop freezes the
  starting gaps. Open design call: what our reduced-motion view shows.
- **Type roles done 2026-12-03** (8f7fe429) (`contracts/acom/typography/`, `npm run check:typography`,
  `npm run read:figma-type`): eyebrow, heading-2, body-lg, body-md, label as `--acom-type-*` tokens
  over Spectrum's; heading-2's 56/56/-1.68 is ours. Matches the design in 19 places. Design drift at
  1024 and on phones logged (category router WORKLOG 2). Next: section heading, then elastic card.
- **Shared Spectrum 2 layer, three tiers: built 2026-12-03** (Mariah on board). `token-tiers.mjs` +
  build-tokens enforce tiers, no repeats, no unread component tokens; build-blocks writes
  `milo/styles/acom-shared.css` (head) + each block's own file. Hero like for like: 16,396 vs 16,186 B;
  shared 3,499 B. Head link is platform's call. Next: the category router proves no repeats.
- **Category router: built with motion 2026-12-03** (status draft; WORKLOG entries 4-5). Milo's
  elastic-carousel rows, shared lockup atom, type roles; scroll motion on transform and opacity
  only; `npm run check:category-router-motion` 9/9 against Milo's live recording (one known desktop
  difference, cause not found, guarded). Scroll cost, lab: phone all main-thread work 185 vs Milo's
  1,281 ms, desktop 41 vs 71 ms; no slow frames either. For Milo: CSS 1,995 vs 3,087 B, JS 3,336 vs
  3,082 B. 2026-12-04: the heading is ours (heading-2 + body-lg, no component; owner), placed just
  above the block so Milo's lift moves only the cards; JS 2,994 / 3,082 B; motion 9/9. Figma:
  acom/CategoryCard 0.1.0 + frames at 1440/1024/375 (WORKLOG 7). Live page (ledger): block CSS 2.0 vs 3.0 KB; whole page 109.8 vs 107.3 KB
  with both blocks (3 KB with the hero alone); Milo's site-wide sheet frees nothing, platform's
  call. Storybook: adobe.com/Blocks/Category router + on the homepage page. Open for design: card fill, copy gap, video
  rewind, phone arrow position. Heading stays Milo's rich-content (proposed).
- **Page ledger** (`scorecard/ledger.mjs`, FINDINGS 2026-12-03, uncommitted): live homepage CSS by
  owner with Milo's hero and ours. 107 vs 110 KB gzip; the hero swap frees no Milo site-wide rule;
  half the page's CSS is the Adobe assistant's (50 KB, 0% used at load, its own Spectrum 2 tokens).
  `live-swap.mjs` now exports its helpers (run unchanged when called directly).
- **Shared sheet experiment** (`scorecard/shared-sheet.mjs`, FINDINGS 2026-12-03): block's own CSS
  2.4 KB vs Milo's 2.5; works only linked in the page head. Build unchanged pending platform.

- 2026-12-03 (evening): reference is now Milo main; font stacks unified in the theme. Scorecard
  3 fails (style + layout 51 vs 45 ms phone, 13 vs 11 desktop; download 19.4 vs 16.2 KB). Next levers:
  a shared atoms sheet, the extra start-up style passes, parity with Milo's helpers (work log 37).

- 2026-12-03 (later): first CI scorecard run: 48 pass, 7 fail. The pause-control gaps (56 vs 32 ms,
  72 vs 24 ms) were single-load noise: 20 alternating loads give the same median, 56 ms, for both
  blocks at both widths (`scorecard/pause-repeat.mjs`, FINDINGS). Still real: block download
  19.4 vs 14.6 KB gzip (not like for like) and style + layout time. Motion's Figma-video half can't run
  in CI. `fetch-milo-media.mjs` now also writes the committed `fixtures/live-homepage.json` for
  Storybook. Figma "Start here" now has the new video and a Live links card (16751:202498). Walkthrough video: the "never heavier than Milo's block" line corrected and re-voiced
  (10:49). Next block: category router; record Milo's live scroll effect and its reduced-motion
  behavior first, then write the motion section of its contract.

- 2026-12-03: first push. Branch `acom/router-marquee`, draft PR #232 with a preview (Storybook,
  Contract Book, Studio, scorecard). CI now installs `source/s2` before building. The preview's hero
  story shows placeholders: fixture media is gitignored.

- **Scorecard dashboard (2026-12-02):** `apps/scorecard`, a D3 page for stakeholders and leadership
  that replaces the Figma panel as the thing to show people. Verdict and tiles, live-homepage Core
  Web Vitals bands, head-to-head diverging bars, widths, trend, open items explained, gates, the
  current-Milo token question kept apart, all numbers as tables. Reads `acom/scorecard/published.json`
  (written by every recorded run, committed nightly) and `history.jsonl`. `npm run scorecard:dev`
  (port 6040). Not yet on the Pages site.

- 2026-11-30: package started. Step 0, the breakdown, is done:
  `breakdown.md`. It found eight sections, 12 atoms (Spectrum 2 covers eight,
  three of them contracted) and seven molecules, all ours.
- 2026-11-30: step 1, the token layer, is built. `tokens/theme.json` is the
  adobe.com theme, promoted from the theming proof of concept's stand-in.
  `tokens/motion.json` holds the motion layer. Spectrum 2 already ships
  durations and easings (`--swc-animation-*`), so three of our durations alias
  them. The new tokens are Milo's expressive curve `cubic-bezier(0.42, 0, 0, 1)`,
  750ms and the hero's `ease-out`. There are five scroll recipes
  (`acom-parallax*`, `acom-stagger`, `acom-hero-move-up`,
  `acom-hero-fade-to-dark`, `acom-grid-scale-down`), read from Milo's
  `parallax-*` classes. The build refuses a recipe that animates a layout
  property, keyframes that change something the recipe didn't declare, a recipe
  with no reduced-motion rule, and a hardcoded easing or duration in our CSS.
  Output: 5.2 KB, 1.3 KB gzipped. Spectrum's `tokens.css` is 124.5 KB, 17.1 KB
  gzipped, which the page build will need to trim. 8 tests pass, and the
  browser check passes.
- 2026-11-30: every token of ours is `--acom-*` (owner). Overrides keep
  Spectrum's name (`--swc-*`), since that's the slot they change; in
  `theme.json` an alias to one of ours is written `acom:<name>`. 9 tests pass.
- 2026-11-30: step 2, first two atoms done: action button and progress bar.
  Contracts curated in `acom/contracts/s2` (see that STATUS). adobe.com's overrides
  are in `atoms/<slug>/overrides.json`: action button `media-control` (marquee and
  card pause/play) and `carousel-arrow`; progress bar `marquee-timer`. An override
  picks Spectrum's own props (size, staticColor), then changes only what
  adobe.com does differently, with tokens; `build-atoms.mjs` refuses an unknown
  prop or part, a missing token, a literal with no reason, and any transition or
  animation (motion stays in the motion layer). The browser check renders each
  override through the generated decorator and compares it with Milo's own CSS: all
  match in light and dark, and the timer in both directions. Correction to an
  earlier note: the Milo render drops Spectrum's `--swc-action-button-*` hooks,
  since nothing on a Milo page reads them, so an override is a small stylesheet over
  the atom, not theme values in those hooks.
- 2026-11-30: step 3 started with the router marquee (owner: top to bottom,
  one block at a time). Contract draft `blocks/router-marquee/router-marquee.block.json`
  has seven sections: pieces (each with its S2 source and bucket), layout, motion,
  accessibility, performance, tokens to add, and drift. Layout waits on Will's
  sign-off. Accessibility has 10 floor items and 7 gaps. The performance budget
  is Milo's JS at 12,163 B and CSS at 2,385 B gzipped; LCP, CLS and INP are not
  measured yet. There are 10 drift items. S2 covers both CTAs (Button `Primary -
  Static white`, Fill and Outline), the pause button and the timer.
- 2026-11-30: Figma rebuild, pass 1. In the copy "Home — Rebuild S2" (`16612:28177`)
  the hero's CTAs, pause button and active-tile timer are real S2 / Web instances at
  all four sizes; the old frames are hidden as `[old] …`. Six S2 drift items found
  and recorded in the block contract (85% white fill, 16/20 label, square pause,
  no red timer, unbound radius, primitives in static variants).
- 2026-11-30: Figma rebuild, pass 2 (owner: wrap for now, S2's label size wins). New section
  "acom — S2 wrappers" (`16612:198389`) holds `acom/MarqueeTimer`, `acom/MediaControl` and
  `acom/RouterCard` (a clone of RouterNavItem — v2 with the timer swapped). The four heroes
  now use them. Found: ProductLockup — v2's knockout Label isn't wired to its property
  (worked around; fix is the owner's call). 19 drift items in the contract.

- 2026-12-02: router marquee, Figma and motion (work log 22 to 26). Figma components
  `acom/RouterCard` 0.1.2 (one-line label, ellipsis) and `acom/MediaControl` 0.1.1 (new
  `acom/Icon/Pause` and `acom/Icon/Play`, the code's glyphs) caught up with the code. The
  contract's motion tracks name tokens (`{acom-marquee-stagger-base}`, `"use":
  "acom-motion-use-marquee-copy-in"`), resolved from `out/tokens.css` by `check-motion.mjs`.
  New scripts: `figma-motion-keyframes.mjs` writes Figma's keyframes from the tokens (54 of
  54 already matched) and `figma-motion-evidence.mjs` re-reads the evidence and saves the
  video. Board: "Play me" banner on the one-timeline stage, motion parity section
  `16682:10127`. 16 of 16 motion checks hold.
- 2026-12-02: product lockup is adobe.com's own atom (work log 27, owner "do it"):
  `atoms/product-lockup/atom.json`, built by `scripts/own-atom.mjs` from `build-atoms.mjs`.
  Shape from the S2A contract, gaps from the final design (three of four differ from S2A's
  component, printed as S2A DRIFT), values from Spectrum 2 spacing through four
  `--acom-product-lockup-gap-*` tokens. The router card uses it; phone icon-to-label gap
  8 to 12 (the design); card sizes unchanged. All checks pass. The fixture and the
  Storybook story list each atom's CSS by hand; product-lockup.css was added to both.
- 2026-12-02: paused on the owner's call to step back on structure. Board section
  "Code map" `16683:11028` shows the three systems, five contract homes and three (now
  four, with atom.json) contract shapes. Nothing renamed or moved. The owner is bringing
  reference contracts (Workiva POC, golden data set) to set one shape and one home.

- 2026-12-02: **scorecard** (`scorecard/`, `npm run scorecard`, README there; CI
  `.github/workflows/acom-scorecard.yml`, nightly + PRs, not pushed). Our router marquee against
  Milo's own, same harness: performance (main-thread total, style + layout, LCP, CLS, blocking,
  interaction, bytes), axe, pixel parity, the existing checks as gates, and a separate
  current-Milo section testing a Milo engineer's token claim with Milo's own sync script run unmodified.
  History in `scorecard/history.jsonl`. What it found and fixed: the reset button sat inside the
  tablist (axe critical at phone width); now `.acom-rm-tabs` holds only the tabs, 0.000% pixel
  change. What it found and kept: the label's `1cap` trim costs style time, but a fixed margin
  only moves it to layout (reverted). Open: block bytes 15.3 KB vs Milo's 14.6 KB gzip (ours
  carries atom CSS Milo keeps in its global styles.css; not like for like yet); live adobe.com
  needs headed Chrome; Firefox/WebKit not installed.
  Lab and field (2026-12-02): `scorecard/MEASUREMENT.md` maps every source (AEM RUM, Lana
  page-perf, CrUX, PageSpeed, Search Console, Contentsquare, AEP, Akamai, Preflight, Nala).
  New checks: `lighthouse.mjs` (local), `stability.mjs` (layout shift at 8 widths), `field.mjs`
  (CrUX + PageSpeed on the live homepage; needs `GOOGLE_API_KEY`, not set yet). The sweep found
  and we fixed a 0.18 shift of the card row at 1280-1440px (controls hidden until placed).
  Lighthouse added as a root dev dependency (13.6.0).
  Kept over time: `scorecard/FINDINGS.md`, the Figma panel (section `16705:199816`, rebuilt by
  `scorecard/figma-panel.mjs`), and the `/scorecard` skill that runs the routine.
- 2026-12-02: **props are data attributes in Milo** (decision: `docs/decisions/milo-props-as-data-attributes.md`).
  S2 atoms render `data-size="l"`, treatments are `data-treatment="cta"`, the lockup's responsive
  orientation is `data-orientation-xl`, the router card's state is `aria-selected`. Why: Milo has
  no shared prop vocabulary (button-l vs l-button, large vs l, bare .dark). Performance: no
  measurable style cost (measure-prop-attributes.mjs); bundle CSS +37 B gzip. All checks green;
  S2A output unchanged. Also fixed: render headers said `--system=s2`, a command that fails.
- 2026-12-02: **board: "acom: how the router marquee builds up"** (section `16699:198372`,
  page "↳ Homepage rebuild"). A tree (S2 → acom atoms → router card → card row → block, edges
  labelled extends / part / repeats) and the seven contracts side by side in build order, values
  grouped by condition. Drawn from the contract files. Found: `acom.product-lockup` is still
  S2A's contract copied as is (s2a.* tokens, parts repeated under `frame-1`); re-derive it from
  the acom Figma file on S2 tokens.
- 2026-12-02: **router card and card row contracts** (WORKLOG 28). Molecules derived from
  the block CSS by selector; both pass the golden schema. Open: d-card-inline-padding (Figma
  inline 12 all round, 48 tall; code 12/12/16, 46), d-row-no-figma.
- 2026-12-02: **derived acom contracts.** `scripts/derive-contracts.mjs` (`npm run derive:contracts`,
  `check:contracts`) writes `contracts/acom/<slug>/<slug>.contract.json` in the golden shape:
  S2's contract plus a `treatment` prop that keys every override value; own atoms re-identify
  the contract they point at. action-button, progress-bar and product-lockup pass the schema.
  Then the pipeline fix (owner: "fix the pipeline"): the contract writer now writes Figma's
  value map as `values`, the schema's name, so all 13 S2 contracts pass and so does
  acom.button; `x-` keys are stripped before validating, per the 2026-11-04 decision. Only
  `valueMap`→`values` changed in 5 contracts (avatar, badge, button; S2A collapsible, radio);
  every render, atom, block and Milo file is byte-identical. Derive runs in `npm run build`.
  Figma: the "Before" code map was deleted (owner).
- 2026-12-02: **re-architected into `acom/`** (owner: "make it so", all four
  recommendations). `packages/dotcom` and `packages/spectrum2` are gone:
  Spectrum 2's source is `source/s2`, its 13 contracts `contracts/s2/<slug>` with
  ids `s2.<slug>` (were `spectrum.<slug>`; tools still address the system as
  `spectrum:<slug>`), its renders `generated/s2`; adobe.com's atoms and the router
  marquee are `contracts/acom/<slug>/<slug>.defs.json` with `id`, `tier` and
  `extends` (overrides.json, atom.json and block.json are gone); the block's code
  is `src/blocks/router-marquee`; what Milo loads is `milo/`. Product lockup's S2A
  contract and evidence were copied to `contracts/acom/product-lockup/from-s2a/`.
  The theming POC, toolkit-tokens and two unused plugins moved to `archive/`.
  Proof: every file Milo loads, every atom and the block's dev build are byte
  for byte the same as before (only header comments name the new paths); the S2
  contracts differ only in their id. All acom checks pass (47 tests, floor 10/10,
  motion 16/16, trim, overrides, tokens, measure:milo equal or better, 9 adobe.com
  stories); 12 Spectrum components render in Storybook with no errors; the
  Contract Book typechecks and builds. Fixed on the way: the upstream renderer
  wrote story imports and a CSS header assuming every system is under
  `packages/` (one came out as an absolute path from this machine).

## Open threads

- **C2 build history (asked 2026-12-08):** how long the ~12 live C2 pages took and how many engineers built them is not recorded anywhere. Ask Chip (Mariah fallback). Feeds the final readout.

- Social Proof calls waiting on others: slide width (Will, C2-13), slide height at 1024 (Will or
  design), quote size on phones (design: the 375 frame shows 56 and a "cc" placeholder), arrow
  offset and copy width at 1920 (design). Built to the design's values meanwhile.

- Live-page swap (`scorecard/live-swap.mjs --as-authored`, FINDINGS 2026-12-03): ours reads MAS fields and takes the promotion like Milo's. On the live page the blocks can't be told apart (every gap inside the noise; summary `compare` tests it). The one real gain is the page-head preload hint on phones (−409 ms). LCP fixed 2026-12-03: full-screen images are background to Chrome, so the viewport is 0.1 px short (`--acom-rm-lcp-offset`, as Milo's MWPW-215812); confirmed by a 15-load rerun: LCP is the hero IMG in all 60 loads, no measurable gap to Milo's. Open: Korea free-trial rule and MEP preview clone event (need Milo utils). `context/milo` was pinned to 2026-10-13; since 2026-12-03 it is Milo main (see Decisions).

- Scorecard dashboard (`apps/scorecard`) is not on the Pages/PR preview site yet; add it to `pr-preview.yml` with `SCORECARD_BASE_PATH` when the owner is ready to push.

- Router card and card row as molecule contracts (the layout build-up).
- Product lockup: the final design draws the router card at 1024 as block (icon above
  label); the S2 rebuild is inline below 1280 like Milo (`d-tile-tablet-layout`, Will).
- Steps 2 to 4 of the layout build-up (card, card row with pause, marquee, each with its
  layout tokens in the contract) are not started.


- Step 2 next: link and typography. Both are CSS only, so the drafter has to
  read their `--modifier` classes as the API. Typography carries adobe.com's
  larger heading sizes and the line height for Japanese, Chinese and Korean
  (left out of progress bar, decision pb-rule-0).
- The generated parts atom (progress bar) takes no options, so size and static
  color are classes the caller adds. Action button's decorator does take them.
- The atom stylesheets are loaded whole (every Spectrum variant). A block will
  trim to the overrides it uses; the pipeline already does this for blocks.

- The theme so far only covers what Button needed in the proof of concept. Each
  atom at step 2 adds its own values.
- Marketing type sizes (adobe.com's display headings run larger than Spectrum's
  scale) are left to the typography atom at step 2.
- Recipe class names are `acom-*`, not Milo's `parallax-*`, so they can't clash
  on a Milo page. Whether authors keep writing Milo's names is a step 5 question.
- `hero-move-up` ignores Milo's promo-bar offset and short-laptop distance. The
  marquee block takes those on.
- The parallax recipe animates `filter` (blur), which repaints. Reported, not
  refused. Milo does the same.
- Which Milo block renders Products on the live page.
- Can Spectrum 2's `card` be the frame for the media card and news item?

## Decisions

- 2026-12-08 (owner: "yes, yes, yes"): the carousel stays generic (any slides, reusable for the
  Offer page); the testimonial slide is its own molecule, built by the carousel, not a
  rich-content quote shape; the arrows get the design's glass blur (not drawn yet: the white fill
  hides it, noted in the pieces). Why: one carousel for every block that needs one, and slide copy
  owned by one contract.

- 2026-12-04 (owner): the rounded white panel every section below the hero sits in is ours, one
  shared page piece (CSS only, in the shared sheet), not part of any block and not Milo's values.
  The design draws it as one panel over four sections. Authors keep Milo's rounded-corners-top /
  -bottom section styles; only the values change (32, 16 on phones; Milo 32/22/22). Platform to
  hear via Mariah. Section spacing stays Milo's for now.

- 2026-12-03: `context/milo` moves from the 2026-10-13 pin to Milo main (9a2df5410, 2026-12-02),
  byte-identical to the live router marquee. Every scorecard comparison is now against what adobe.com
  runs (owner). The Oct 13 copy lacked Milo's MAS and promo handling, so it made ours look 1.5 KB heavier
  than it is. Move the pin forward again before each new block's comparison.

- 2026-12-02 (owner): S2A goes into maintenance; adobe.com's new system is acom, in one
  top-level folder so it can leave for its own repo in one piece. Why: the old layout had
  three systems, five homes for contracts and four contract shapes.
- 2026-12-02 (owner): two kinds of contract. `s2.*` writes down what Spectrum 2 ships
  (it has no contracts of its own); `acom.*` extends it, or stands alone where S2 has no
  part. Why: when S2 updates, re-reading `s2.*` shows every acom contract's drift.
- 2026-12-02 (owner): the golden schema (Southleft's ds-contracts-poc), plus our additions
  kept in the defs. Why: it is the closest thing to a standard, and the S2 contracts already
  validate against it.
- 2026-12-02 (owner): the name `acom` for the system, its folders and its ids.

- 2026-11-30: S2's names and values win (owner). adobe.com names only for drift; tokenize every
  literal in a thin `--acom-` layer. Block contracts carry layout (Will signs), motion (Milo for now,
  swappable), a11y (zero regression), perf (≤ Milo).

- 2026-11-30: our tokens are all `--acom-*` (owner); overrides keep Spectrum's
  slot name.
- 2026-11-30: the fill's percentage is an input, `--progress-bar-value`, not a
  token, set beside `aria-valuenow`. Overrides declare their inputs.
- 2026-11-30: Storybook gets an `adobe.com` section in the existing Storybook,
  not a second Storybook (owner asked for one or the other).

- 2026-11-30: navigation and footer stay out of the proof (owner). They load
  from the shared navigation every adobe.com page uses.
- 2026-11-30: the category rail's margin animation is not carried over. It
  redoes layout every frame, so the block will use transform instead.
- 2026-11-30: package name `dotcom`, chosen by the owner.

- **2026-11-30, router marquee in code.** `blocks/router-marquee/router-marquee.{js,css}` on three Spectrum atoms (button added to `atoms/`, no override). `scripts/build-blocks.mjs` builds to `out/blocks/` and refuses untokenized values, off-token motion, missing pieces and anything over Milo's size (ours: JS 6,498 B, CSS 2,104 B gzip; budget 12,163 / 2,385). `scripts/check-blocks-browser.mjs` holds all 10 a11y floor items at 1440 and 390 (`--serve` shows the fixture on port 6011). 35 `marquee-*` / `router-*` tokens added to `tokens/theme.json`, `motion-duration-autoplay` to `motion.json`. Story `adobe.com/Blocks/Router marquee` written, not yet opened in Storybook. Not done: a real Milo page, live LCP/CLS/INP, video and promo slides in the check, tests for build-blocks. ProductLockup — v2 Label wired (2.0.1).
- **Open, motion:** owner wants Ryan Smith's motion system (motiondesignsystem.org: primitives, `--motion-use-*` recipes, choreography) as the naming for our motion layer, over Spectrum's 14 durations and 4 curves. Needs Ryan's token file; the site ships no package yet. Then rename `motion.json`, and try the router marquee in Figma Motion.

- **2026-11-30, motion.** Figma collection "Motion" (83 variables, `VariableCollectionId:16612:201092`) made in the rebuild file from Ryan Smith's Motion Design System (`motiondesignsystem.org/motion/motion.css`): primitives, semantic, `use/*` recipes as duration + easing pairs; adobe.com additions under `motion/acom/*` and `motion/use/marquee-*`. His two spring curves are not in yet. Figma Motion tried on a clone of the 1440 hero: stage `16612:201177` in section "acom — Router marquee motion" `16612:201176`, 5.3s timeline (copy staggers in over 1s, timer runs 5s, copy leaves over 300ms). Figma refuses keyframes inside instances, so the timer is a plain stand-in rectangle. Not played back or exported yet. Code motion tokens not renamed yet: needs the owner's call on prefix and on snapping 300ms / 1000ms to the ladder.

- **2026-11-30, Figma Motion findings.** Keyframes authored on a main component do play in its instances; keyframes cannot be written onto instance sublayers. So `acom/MarqueeTimer` is now 0.2.0: its own `.fill` layer carries the 0-to-full motion, Spectrum's bar sits at 0% as the track (`acom/RouterCard` 0.1.1). Verified by exporting the stage as video (official Figma MCP `export_video`, frames via ffmpeg; copy at `acom/contracts/acom/router-marquee/evidence/figma-motion-1440.mp4`). (The 2s stop is fixed and the eval exists; see the next entry.)

- **2026-11-30, motion eval.** `acom/scripts/check-motion.mjs` (`npm run check:motion` in `acom`) holds three things to `motion.checks` in the block contract: Figma's keyframes (`fixtures/figma-motion.json`, read with `figma_execute`), Figma's video render (`fixtures/figma-motion-1440.mp4`, timer sampled at 4 moments with ffmpeg), and the built block in a browser. 16 of 16 hold. The snapshot and video are refreshed by hand through the MCP tools after any Figma motion change; the script cannot reach Figma itself. Timer bug fixed: a Figma track written while the timeline is at its default 2s keeps 2s for good, so set the timeline length before the first keyframe. `acom/MarqueeTimer` was rebuilt as `16612:202621` (0.2.1); swapping it turned 9 hidden timers visible, which were put back. Known limits: the timer keyframe is 220px wide, so the 192px inline card fills early; the video half checks only the timer; the next slide entering is not in the Figma stage.
- **2026-11-30, fixture.** `blocks/router-marquee/fixtures/default.html` now has the live homepage's five cards, eyebrows and product icons (four SVGs copied from adobe.com into `fixtures/icons/`, promo slide left out). The browser check also confirms every card icon loads. Spectrum 2 has no product icons, so cards keep `AppIcon` and `B_app_*` in Figma.

- **2026-11-30, motion tokens renamed in code** (owner: keep Milo's values, keep the `--acom-` prefix). `tokens/motion.json` now follows the Motion Design System's tiers: its ladder under `system` (emitted as `--acom-motion-primitive-*` and `--acom-motion-duration|easing-*`), adobe.com's own values beside it (`control`, `move`, `enter`, `media`, `dwell`; `expressive`, `hero-exit`), and `uses` recipes that carry a duration and an easing (`--acom-motion-use-hover` … `--acom-motion-use-marquee-slide|copy-in|timer|track`). `motion-ease-*` became `motion-easing-*`, `autoplay` became `dwell`. The block CSS uses the recipes. The Figma "Motion" collection was renamed to match (88 variables). Not done: an export from the Figma collection to `motion.json`; the transforms, springs and choreography tiers.
- **2026-11-30, on a real Milo page.** `build-blocks.mjs` also writes a self-contained Milo folder, `out/milo/blocks/acom-router-marquee/` (authored as `acom-router-marquee`, so it never collides with Milo's `router-marquee`). `milo/` is a consumer-style harness: `ours.html` and `milo.html` carry the same content and are loaded by Milo's own loader from the submodule, untouched. `npm run serve:milo` (port 6020), `npm run measure:milo` (ours against Milo's on the same page, fails if ours is worse). Result, 5 runs: equal on LCP, CLS and click; 143 DOM nodes against 393. Live adobe.com lab numbers are in the contract (`performance.live-lab`): LCP about 1.1s, CLS 0.05 desktop and 0.23 phone, pause click about 60ms, 799 nodes. Open: with its atoms the folder is heavier than Milo's block (JS 9,640 B, CSS 8,366 B gzip against 12,163 and 2,385) and makes six requests against two; trim atom CSS to used variants and bundle the JS. The harness logs two Milo page errors on both pages (a null `insertAdjacentHTML`, the martech script), not from either block. No field data yet.
- **2026-12-01, inner classes renamed `rm-` to `acom-rm-`** (owner go). Storybook showed the hero squeezed to a fifth of the width: S2A's older RouterMarquee (`packages/components/src/router-marquee/`) also styles `.rm-slide`, and its `position: relative; transform: translateX(100%)` overrode ours once both stylesheets were in the page. Milo's own block uses the same names, so the same would happen on a page with both. Classes and keyframes are now `acom-rm-*` in the CSS, JS, contract pieces and checks; `measure-milo.mjs` accepts both spellings since it reads Milo's page too. Not renamed: the root class `router-marquee` and the private `--rm-*` custom properties. Verified inside the full Storybook (not only the bare iframe, which is how this was missed): slide is full width, no foreign `rm-` rule matches our elements. All checks rerun and pass.
- **2026-12-01, Storybook smoke check and live content.** `npm run check:storybook` loads every adobe.com story inside the full Storybook (needs it running on 6006) and refuses on: error screen, console or page error, failed request, image or video that did not load, another stylesheet styling our elements by class, a block not filling its width, elements past the right edge outside a clipped or scrolling row, a control with no name, an empty label/title/eyebrow. Pictures and `report.json` go to `out/storybook/`. Proven against the morning's collision (old names put back: 3 stories refused). `npm run fetch:media` opens real Chrome on adobe.com and saves the live hero's six slides (copy, button, card, icon, video, poster, still) to `blocks/router-marquee/fixtures/media/` with a `manifest.json`; gitignored (Adobe's campaign assets, 17 MB). The router marquee stories use it when present and fall back to placeholder copy when not, so CI and the PR preview show the placeholder. The Phone story now really renders at 390. Not done: the fixture the other checks use (`fixtures/default.html`) still has placeholder copy and flat backgrounds; no pixel comparison against Figma yet. Gotcha: the block finds a card's icon by an address ending in `.svg`, so a data URI or a query string leaves the card empty.
- **2026-12-01, tile matched to the design, and code-over-design overlays.** Card labels clamp to one line with an ellipsis (owner go; Milo wraps); a cut label gets the browser tooltip via a ResizeObserver. The label is trimmed to cap height with `margin-block: calc((1cap - 1lh) / 2)`, because the design uses Figma's leading trim: tile is now 67.2px at desktop (design 67, was 76). Measured the original design at 1920/1440/1024/375 over REST and the build at the same sizes; results are on `d-card-height`, and two new drift entries: `d-tile-tablet-layout` (design keeps stacked desktop tiles at 1024, code and Milo switch to the phone tile; pending, Will) and `d-tile-phone-gap` (12 vs 8 between icon and label at 375). Still open: 48 vs 46px tile at phone width; pause control 38 vs 40px at desktop; side padding 160/120 in code vs 64 in the design (already `d-padding`). `npm run shoot:slides` screenshots all six slides at the four Figma hero sizes, one pixel per Figma pixel, motion off, into `test-assets/screenshots/router-marquee/` (`acom/test-assets/` is gitignored). In Figma (branch file, Playground page) section "Router marquee — code over design (2026-12-01)" `16646:204116` holds a copy of each original hero with six `[code]` screenshot layers on top at 50%; slide 4 (Acrobat, the slide the design shows) is visible, the rest hidden. Originals untouched. The design frames include the global nav and design copy; the screenshots have live Cyber Monday copy and six tiles to the design's five.
- **2026-12-01, Figma: new page and six-slide motion.** Branch file page "↳ Homepage rebuild" `16660:210055` holds all rebuild work as a four-chapter story (story cards on tokens and text styles); moved from Playground, comments kept. Design source is now Home — A.com, page "Home — Final" (fMKQndDRSNu4yTjDYyiQoN / 8450:13352), not the Original Design Specs (WORKLOG 18): our Figma copies and the Figma rebuild updated; code tokens eyebrow tracking 0 and phone title -1.68. 375 row reviewed 2026-12-02 (WORKLOG 17): reset button now 46 x 46 so cards are 46 tall like the design; live Milo's phone title has no tracking (missing token, `d-title-tracking-phone`). 375 Figma frames reshot; one comment per 375 overlay frame. Motion: one 30.3s Figma Motion timeline for all six slides, section `16660:214427` (replaced the six chained frames); timer bars are plain layers because a component's own timer cannot start mid-timeline. Verified by video export. 2026-12-02: copy pinned to the top (it had centered), a contract snapshot card `16680:217717` and two comments beside it; contract motion.values now names the real tokens; snapshot card redone as two readable panels; nine leftover gray body texts (motion stage, first motion study, two 1920 hero frames) moved to content/default (WORKLOG 21). Comment on the motion frame: slide 5's four-line title pushes its button into the router cards (copy-meets-controls, same question as the 1440 comments). Uses six cards at 200 wide, the open proposal. Work log entries 14 ("Free trial" checkout-link minimum width, `d-checkout-label-min-width`) and 15.
- **2026-12-01, stacking sent to Chip and Mariah.** Milo's stacking is what makes its hero type jump 56px on slides 1, 3 and 5 at 1440 (two-row controls touch the copy). Block option `stack` (default true); `stack: false` keeps the pause control on the row. Story "Proposed: controls stay in one row"; `shoot-slides.mjs --story= --out=`; pictures in `test-assets/screenshots/router-marquee-proposed/`. Figma section `16656:210041` (above the overlay section); six comments on the 1440 overlay frames, nobody tagged. `d-controls-fit` back to pending (Chip, Mariah). Checks pass (stories now 9).
- **2026-12-01, Milo's two fit rules built (owner: "we can align with milo on that").** `fit()` in `router-marquee.js`: `is-stacked` on the controls when padding + cards at max width + gaps + pause is wider than the window; `is-compact` on the viewport (top gap 144 to 88) when copy comes within 24 of the controls, `min-block-size` so the hero never clips, 80 of slack before it relaxes. Runs on slide change, ResizeObserver and window resize; re-measures once after the gap changes (Milo does not). 1920, 1024 and 375 pictures are pixel-identical to before. At 1440 x 810 both stack; slide 1 copy top stays 144 in ours vs 88 in Milo because our controls are 29 shorter. Open: Milo wraps a long card label, ours cuts it. Drift `d-controls-fit`; work log entry 12. Checks: 38 tests, smoke 8/8, floor 10/10, motion 16/16, trim clean.
- **2026-12-01, the 1440 layout explained, and a correction.** Earlier entries below say `context/milo` is behind the live block and lacks the compact 1440 layout. That was wrong. The October copy has both behaviors; they are in script, and I had only searched the stylesheet. Live CSS differs from the copy only by a 0.1px height offset for LCP and one `::before`. Milo (1) stacks the pause control above the cards when padding + cards at 220 + gaps + pause is wider than the window (`updateControlsLayout`; six cards: below about 1690; five: below about 1416), and (2) drops the top padding from 144 to 88 and grows the hero when copy would meet the controls (`updateContentSpacing`, `rm-compact`). The S2 rebuild has neither: it shrinks six cards to 183 and nothing stops a long headline reaching the cards. With the design's five cards, Milo and the design agree at 1440. Not built; waiting on the owner (work log entry 12).
- **2026-12-01, naming: our build is the "S2 rebuild", the other is "live Milo"** (owner: "code" could be read as Milo's code). Figma sections and frames renamed to match: `16649:205067` "Router marquee — S2 rebuild, our build for Milo, clean", frames "S2 rebuild — <size> — <slide>"; `16646:204116` "Router marquee — live Milo and S2 rebuild, overlaid", layers "[live Milo] adobe.com" and "[S2 rebuild] acom". The owner deleted that section's top row of design copies. Older entries below say "code" and "Code — ..." for the same things.
- **2026-12-01, pause control fixed.** It was an oval (38.4 x 40; the card row squeezed it) and its icons were drawn at Spectrum workflow scale, about 60% bigger than the design's and Milo's. Now 40 x 40 (`flex: none`) with pause and play glyphs at the design's size (7 x 8, 6 x 9). Fill, edge and blur already matched. Milo's is 42 because its 1px edge sits outside the circle. Drift `d-pause-control-size-icon`; work log entry 10. Checks: 38 tests, smoke 8/8, floor 10/10, trim clean. Figma overlay and code-only frames refreshed.
- **2026-12-01, router cards follow the design; two more Figma sections.** Owner: align with the design (220 x 67), not Milo (244 x 76), and call it the first major flag. Drift `d-router-card-size` (flag: major, go, owner). The piece is a "router card" everywhere; stop saying tile. Figma, Playground page of the branch file: "Router marquee — code only, clean (2026-12-01)" `16649:205067` (24 frames of our build, nothing on top) and "Router marquee — design, with each slide's background (2026-12-01)" `16649:205092` (24 copies of the original design heroes with each slide's live still as the background; originals untouched; at x 28060 because the space below was taken). To refresh the code-only frames after a change, import `test-assets/screenshots/router-marquee/<size>/<n>-*.png` into the frame named "Code — <w> × <h> — <slide>". Seen while checking: the design's body copy is dim gray, ours and Milo's white; not reviewed yet.
- **2026-12-01, work log started (owner asked for one).** `blocks/router-marquee/WORKLOG.md`: what was looked at, who was off, what was done, who decided and when to revisit, in order, newest day first. Add an entry every time something is compared, changed or decided on this block. The contract keeps the same decisions for the build; the log is the one to reread.
- **2026-12-01, the hero buttons get a thin adobe.com override on Spectrum's button.** Owner, after the overlays: Spectrum's Large button brings its own type and sizing, so bind a thin override. `atoms/button/overrides.json` now has two: `cta` (label 14/18 in Adobe Clean through `--s2-default-font-family`, side padding `--acom-button-padding-inline` 24px) and `cta-solid` (solid white fill). The block puts `acom-cta` on both buttons and `acom-cta-solid` on the fill one. Both values are what the redesign and live Milo agree on. Chip still confirms (`d-s2-button-type`, recommendation flipped to no-go; `d-s2-white-fill`); deleting the overrides puts Spectrum's button back. **Pipeline change:** an override's selector now names its Spectrum props (`.s2a-button.primary.l.white.acom-cta-solid`), because the two-class selector lost to the atom's own three-class rule. All five overrides were rebuilt; smoke 8/8, floor 10/10, motion 16/16, trim 7,514 snapshots, 38 tests. Measured at 1920, 1024, 375: font, size, padding, fill and position equal Milo's. Left: Milo's button has a 2px white border, so it is 110 wide and ours 106 (the design has none; documented as drift `d-button-border-width`, pending the owner); hover is Spectrum's (white 96%) where Milo's is white 64%. **Tile labels** were checked against Milo the same day: text, font, color and ink width are identical on all six; only position differs, and that follows from the tile size (ours 220 x 67 like the design, Milo 244 x 76).
- **2026-12-01, body paragraph gap matches Milo.** Owner: "align with Milo on these." At 1280 and up `.acom-rm-body` uses `gap: var(--s2-spacing-500)` (32px), as Milo does; 8px below that was already equal. Measured on slides 2 and 3 at 1920, 1024 and 375: paragraph gap, body-to-button gap, type and link style are now the same on both sides. Drift entry `d-body-paragraph-gap`. **Where decisions live:** the contract's `decisions` list (dated, who, and now a `revisit` note on the newer ones), each drift entry's `decision`, and the generated `router-marquee.decisions.md`.
- **2026-12-01, story copy comes from Milo as a visitor reads it.** Owner's rule: for what the copy says, lean on Milo; not for tokens or look. `fetch-milo-media.mjs` now saves `bodyHtml` per slide: paragraphs, links and struck-through prices kept, non-breaking spaces kept, hidden and screen-reader-only text left out (the old read flattened everything into one paragraph, so "Regularly at US$69.99/mo Alternatively at..." showed up as visible copy). The story uses `bodyHtml`. Slide 2 at 1920 now reads the same as live. Still different on that slide: the gap between body paragraphs (Milo about 32px, ours 8px; the design shows only one paragraph) and the video frame behind it, which is why slides 2 and 3 pixel-compare near 40%. Like-for-like slides at 1920 are now 5 to 6% against Milo, 4 to 5% at 1024.
- **2026-12-01, the title names its own font.** New token `--acom-display-font-family` (Adobe Clean Display; Spectrum 2 has no display face), set on `.acom-rm-title`. Before, the block relied on the page for it, so in Storybook the title drew in Adobe Clean at 900 and ran wider (597px against Milo's 568px). Checked with the browser's own font report: live Milo and our build now draw the title with the same face and identical line widths at 1920. Drift entry `d-title-display-face` (go, owner). Open: Milo swaps headings to the body font for some locales (`styles.css:478-491`); the token does not. Code screenshots reshot and re-imported into the Figma grid. Also drafted (not sent, the owner sends) a message to Chip asking whether the design or live Milo is the source of truth for this POC; the owner's assumption is the design. A first pixel comparison of Milo against code gave 6 to 8% on like-for-like slides at 1920 before this fix; it is not a fair number yet (slides 2 and 3 near 40% unexplained, phone uses desktop media). A design-against-code number needs a story with the design's exact copy and five tiles.
- **2026-12-01, Milo screenshots and the three-way Figma grid.** `npm run shoot:milo` shoots Milo's own router marquee on live adobe.com (real Chrome), all six slides at the four Figma hero sizes, into `test-assets/screenshots/router-marquee-milo/`. Desktop widths switch slides by hover; 1024 and 375 run as touch devices, go back with Milo's reset button and advance with a real swipe (tiles do not switch slides on touch). Both `shoot:milo` and `shoot:slides` force the same state: pause control drawn as "pause", video on its first frame, no focus ring. The Figma section `16646:204116` (renamed "Router marquee — design, Milo and code (2026-12-01)", moved to x 4900 on the Playground page) now has: the four design copies with hidden `[milo]` and `[code]` layers per slide, and below them 24 frames "Milo + code — <size> — <slide>", Milo at 100% with code on top at 50%. Measured slide 1 on both (numbers in `test-assets/milo-vs-code-2026-12-01.txt`, gitignored). **Findings:** (1) `context/milo` is from 2026-10-13 and the live block has moved on: live tiles are 244 x 76 at 1920 (ours 220 x 67, which matches the Figma design), and at 1440 x 810 live Milo draws a compact layout (copy 56px higher, pause control at the left above the tiles, labels wrap) that neither our code nor the reference copy has; cause not confirmed. (2) Side padding 160/120/85/24 is identical to Milo; only the Figma design says 64. (3) Type is identical except the title's letter-spacing at 375 (Milo normal, ours -1.2px). (4) The button differs everywhere: Milo 14px, solid white, 24px side padding; ours is S2's 16px, white at 80%, 16px padding (Chip's pending questions). (5) Pause control 42 in Milo, 40/38 ours. (6) Phone and tablet tile 46 in Milo, 48 ours. (7) The story uses desktop media at phone width; Milo has phone art, and the story's body copy flattens the price lines and non-breaking spaces, which may explain the title wrapping to three lines at 1024 (Milo two).
- **2026-12-01, "look" renamed "override"** (owner: "looks" was confusing). `atoms/<slug>/overrides.json`, `<slug>.overrides.css`, the `override` field on a piece, `code.atoms.overrides`, the build and the Storybook stories. Class names (`acom-media-control`, `acom-marquee-timer`) are unchanged. Why this word: it is Spectrum 2's component with a few things overridden, and a no-go on a drift decision keeps or creates one. Figma still calls the same thing a wrapper.
- **2026-12-01, the product lockup is its own piece, with proof that Spectrum 2 has none.** `rm-card-lockup` in the router marquee contract: bucket 3, to become `acom/ProductLockup`. It carries `no-s2-match` (what we looked for, where, the date, 144 sets checked, three near misses ruled out, and what would make it worth rechecking) and `flattened-into: rm-card`, because the code has no wrapper element for it. `scripts/pieces.mjs` (6 tests) checks both and the build uses it; the build report lists our own pieces that carry no proof yet (six: background, overlay, card, cards, screen-reader hint, reset). Why: "we have our own" should be a dated, checkable claim in the defs, not a habit.
- **2026-12-01, human go or no-go on every difference.** A drift entry in a block contract can now carry a `decision`: the question in plain words, who decides, a recommendation, and a status (`pending`, `go`, `no-go`) with a date and name once answered. `npm run decisions` checks them and writes `blocks/<slug>/<slug>.decisions.md`, the sheet to walk through with each person (generated; change the contract). A contract cannot be `signed` with one pending. Router marquee has 10 waiting: 5 for Chip (button label, white fill, pause shape, timer color, chevron), 3 for Will (padding, pause placement, three raw layout numbers), 2 for the owner (app icon wrapper, product lockup as `acom`). Also recorded: 351 of 412 bindings in the 1920 rebuild still point at S2A variables; S2 has a chevron but no app icon or product lockup. Why this shape: the owner needs to take visible changes to Chip and have the answer live in the contract, not in chat.
- **2026-11-30, the Milo folder is trimmed and bundled.** `scripts/trim-css.mjs` cuts each atom's CSS to the classes the contract says the block sets (`code.atoms`) and drops every custom property nothing reads; the JavaScript is one file (each atom in its own scope, no bundler dependency). Two requests, as for Milo's block. JS 7,818 B (Milo 12,163), CSS 5,017 B (was 8,307; Milo 2,385), together 12,835 B against 14,548 B. `npm run check:milo-trim` compares computed styles, trimmed against untrimmed, for every element across 13 states, 2 widths, light and dark; it caught two real misses while being built (tokens read only in keyframes, and the action button's `icon` class). Why per block: one block is all there is to measure today. Open decision: ship atom CSS inside each block, or once per page as a shared sheet the way Milo does its buttons; with a second block on the page the shared sheet wins.

**Composition, every molecule and block (2026-12-07).** Each molecule and block contract says what
it is composed of in `composition` (the shared pipeline's field, by contract id), replacing
`builtFrom` and the router's free-form tree; atoms keep `usedBy`. `npm run check:composition`
(`scripts/composition.mjs`, tested) prints each block's tree and checks that every part resolves
and `usedBy` agrees. New method stage `block-teardown` (1b, between evidence and build): tear the
block into rows, cards and atoms, check S2 first, write the tree, owner signs off before build.


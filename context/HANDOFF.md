# Handoff

Where the last session stopped and what to pick up. Read this first, then the
STATUS file of the area you will work in. Replace this file at the end of
every session; the STATUS files hold the detail, this points at them.

Agents writing here at the same time: read the file again just before you
write, keep the other session's entries, and add your own.

## Last session

- **December 21 (Claude Code, Opus 5.5), branch `acom/router-marquee`.** C2-64 done: tabs, rich-content and
  merch-card reach Milo's helpers via `miloLibs()` (from the utils.js the page loaded); build refuses relative
  paths into Milo; proven cross-origin. Then C2-66: a refused block made the build write a partial shared sheet; now a
  refused build writes nothing (0388a185, pushed). Logged C2-67 (open-decisions format at HEAD) and C2-68
  (localization, in depth: to iterate with the owner). Then C2-65 (67aee444, pushed): six blocks run Milo's Korea free-trial rule on /kr (contracts' `milo.button-rules`, shared `milo/styles/acom-milo-rules.js`); new `npm run check:wiring` holds our blocks to Milo's wiring in en-US, de and kr, 24 of 24, in check:all, proven by check:prove `wiring-kr`. check:all 38 pass, 1 fail (open decisions, C2-67, pre-existing). Category router left out: decision d-cr-kr-rule pending (no-go recommended). Logged C2-69 (MEP in the parity check). Then C2-67 (c5b65a0c, pushed): tabs' and rich-content's decisions rewritten in the format (nine, not four), asks reworded so go/no-go read right, tabs.decisions.md generated, check:prove `decisions-format` proven; open decisions passes. Then C2-69 (92887265, pushed): the wiring check adds a personalization pass (a manifest using real terms on every block: header, CTAs, link href), 32 of 32 match, check:prove `wiring-mep` proven. Dec 22: owner said no-go on d-cr-kr-rule and took the tabs recommendations as design calls for now (uncommitted). Localization (C2-68) moved to Someday: owner says it is way down the list. C2-70 started (1abb5b84, pushed): acom/docs/wiring-coverage.md rates all 36 wiring hooks (7 gaps, 11 untested); the biggest gap is analytics inside blocks (link labels, 2 missing events), which check:wiring never compared. Then C2-70 fix order 1 (ca641ca4, pushed): analytics labels and events match Milo's in the router marquee and What's New (shared `milo/styles/acom-milo-analytics.js`); check:wiring compares every label and event; 3 owner calls pending (d-cr-analytics-budget, d-tabs-nested-label, d-rm-link-positions; category router patch in its WORKLOG §29). Video 6, rewritten to the owner's feedback as a standalone plain-language walk of the Platform map ("The platform map: making the next redesign cheap", 5:43; transcript acom/docs/videos/6-platform-map.md, replacing 6-where-we-are.md) with the acom video kit at context/private/acom-platform-map/video/ (gitignored; OPENAI_API_KEY in .env was renewed Dec 22); on the Figma board in Platform map section 2b (17417:200767), video frame 17417:200769 below the four cards (uploaded by serving the mp4 on localhost:9300, a port the s2a-toolkit manifest allows, then figma.createVideoAsync). Board: Platform map page, section "2b · The hidden wiring, checked (2026-12-22)" (17417:200767), four cards. check:all after the guard fix: the 3 checks that failed (404 outside Milo; pause words) pass, as does check:wiring. Next: those calls, then C2-70 fix order 3 (federated icons), then the open Phase 1 items in docs/future-notes/acom-proof-plan.md.
- **December 18, evening (Claude Code, Opus 5.5), uncommitted, branch `acom/router-marquee`.**
  Platform deep dive (goal: make the next redesign cheap). Done: `docs/future-notes/platform-proposal.md` (round one,
  six points of view) and `docs/future-notes/platform-deep-dive.md` (numbers: 14,573 source pages, 34 block types = 95%,
  14 shared look decisions, C2 ~100 engineer-months, Astro+Stacki lab vs Milo, redesign drill, conversion prototype).
  Evidence in `docs/future-notes/platform-proposal/deepdive/`; prototypes in `experiments/content-convert/` and
  `experiments/astro-stacki/`. Figma page "↳ Platform map" (17389:199404) is built: a read-me-first section (17399:199405)
  and nine sections in a 3x3 wall (17399:199751–199759), cloned note cards, each ending with "Connects to".
  Visuals done: 29 figures (9 charts, 5 screenshots, 15 code snippets with file:line) inside the nine sections,
  38 Dev Mode annotations (category Development) with the technical detail, a Threads section on the left with
  14 labeled lines between parts. Sections stack top to bottom. Assets: docs/future-notes/platform-proposal/visuals/
  (charts + src/, shots/, snippets.json, evidence/ = cached converter files copied in from the scratchpad). Logged C2-64 (helper import paths) and C2-65 (Korea free-trial rule,
  analytics labels). Committed as 4d22b677 (not pushed).
- **December 18, later (Claude Code, Opus 5.5), pushed `9438cf80`, branch `acom/router-marquee`, PR #232.**
  C2-63 done: our merch card answers Milo's M@S autoblocks; test page `acom/harness/milo/plans-cards.html` (9 panels,
  24 cards); `overlay-plans-cards.mjs` 38 match, 0 fail (in check:all); tabs' card motion now takes our cards.
  Detail in acom/STATUS.md and contracts/acom/merch-card/WORKLOG.md §16. Open: router-marquee CSS over budget
  (2,579 / 2,385 B gzip, from before); speed with real cards in tabs; other plans pages. Next: owner's call.
- **December 18 (Claude Code, Opus 5.5), pushed (`6d6b590d`), branch `acom/router-marquee`, PR #232.**
  Product-page headings' Figma side: chapter 15, acom/SectionHeading 0.2.0, overlay pictures; "Choose a plan." added to 14.2.
  Tabs work before it pushed as `96bacfd1`. Next: C2-63 (our merch card inside Milo pages).
- **December 17-18 (Claude Code, Opus 5.5), pushed `96bacfd1`, branch `acom/router-marquee`, PR #232.**
  Tabs: dark set built, motion matched (136 checks), and its Figma chapter 14 (Plans section): components, 14.2 frames, 14.3 overlays,
  14.4 recordings. The recordings found and we fixed two bugs (panel background covering cards; heading on #131313). Nothing
  committed: waiting for the owner's OK to commit and push. Detail in acom/STATUS.md and contracts/acom/tabs/WORKLOG.md §8-10.

- **December 16 (Claude Code, Opus 5.5), pushed (`7c89199e`), branch `acom/router-marquee`, PR #232.**
  Merch card: opening one card opens its whole row, as Milo does (subgrid + row toggle). Plans page
  stories match the live pages; sections not rebuilt yet are marked (C2-49). Contracts for the five
  "planned" pieces; dot pagination brought over from S2A as our own atom. check:all runs every block's
  overlay but the router marquee's (C2-56). C2-52 done: `npm run check:prove` plants a fault per check
  (17 cases, all refused); it found the What's New overlay could never fail (fixed: exit 1, pinned
  sizes). Touched: `acom/STATUS.md`, `apps/storybook/STATUS.md`, `BACKLOG.md`. C2-57 done after: every
  overlay pins its named differences; check:prove has 32 cases. C2-56 done Dec 17: router marquee overlay in check:all; fixed the 1920 card (244 → 220); new pending call d-hero-copy-spacing (Will, with d-padding). `npm run build` stops at build-s2 (C2-59). C2-55 done: News on our stagger recipe (+117 B gzip shared sheet, owner kept); shared-sheet builder no longer repeats keyframes; Products stays Milo's (C2-60). C2-59 done: `npm run build` runs end to end (checkbox defs fixed, its contract derived). Pushed C2-56 `37071781`, C2-55 `c925d83a`. Next: owner calls (d-padding with d-hero-copy-spacing, C2-53, C2-54), C2-48 done: 15 piece stories (`stories/dotcom/piece.js`), 27 of 27 pieces storied, 71 stories pass check-storybook and check-sheet-order. C2-44 done: a hand edit to `acom/milo/` stops the build (milo-guard.mjs; 2 new prove cases, 36 in all). C2-45 closed (fixed by C2-59). C2-37 done: `acom/docs/redesign-pages-inventory.md` (10 live redesign pages, 137 blocks, 23 kinds; next for C2-22: rich-content dark/narrow, then tabs). Hub and Creator plans addresses needed from Chip. C2-22 started: rich-content builds the product pages' per-screen-size headings with Milo's reader (owner's call); matches Milo at 3 widths; overlay-pdp-headings.mjs: 351 match, 16 known (tone; asks d-rc-dark-eyebrow, d-rc-light-tones for Will), 0 fail. Tabs: built for CC Pro plans and overlaid (WORKLOG §4–5): 184 match, 34 known, 0 fail. Logged C2-62 (token subset gap), C2-63 (our merch card inside Milo pages). Dark set (Photoshop, Premiere, Firefly) built to the design as text tabs on black (WORKLOG §6–7): overlay 245 match, 57 known, 0 fail; a11y 12/12; stories added. Open for Will: d-tabs-dark-phone (phone row overflow, heading spacing, billing pill). Motion done (WORKLOG §8): cards rise in as Milo's, 136 checks hold (check-tabs-motion.mjs). Figma side for tabs done Dec 17-18 (WORKLOG §9-10): board chapter 14 in the Plans section; acom/Tabs, acom/RadioPill, acom/PickerField in acom — S2 wrappers; 14.3 overlays (shoot-tabs-overlay.mjs); 14.4 recordings, ours beside Milo's (record-motion-pair.mjs --clicks; videos reach Figma via the bridge fetching localhost:9300). The recordings found two bugs, fixed Dec 18: a panel section's background covered its cards (Milo's z-index rule added to tabs.css) and the heading sat on Milo's #131313 .dark fill (cleared in rich-content.css); overlay now checks both: 253 match, 57 known, 0 fail; two new check:prove cases, both proven. Uncommitted, awaiting the owner's OK. Product-page headings' Figma side done Dec 18 (rich-content WORKLOG §9): chapter 15 in the Plans section; acom/SectionHeading 0.2.0 (Show Body, Measure=narrow, Align=start, Breakpoint=wide); 15.3 overlays (shoot-pdp-headings-overlay.mjs); the pictures show two things the overlay doesn't check (paragraph measure at 1440, letter spacing at 1920). Uncommitted. Next: C2-63 (our merch card inside Milo pages); Figma keyframes for tabs later. Owner calls open: C2-53 (page contract shape), C2-54
  (token review), router marquee Milo CSS 2,579 / 2,385, the Plans designer message, d-dp-not-buttons,
  Firefox for `--engines` (`! npx playwright install firefox`). Uncommitted on purpose: re-saved
  Storybook PNGs, date-only overlay JSONs, `browsers.report.json`, the s2 accordion/link contracts.
- **December 14 (Claude Code, Opus 5.5), pushed (`38abd65a`).** Next pages are the plans pages, picked for
  speed (owner, with the manager's steer: the pages failing Core Web Vitals win buy-in). Field and lab
  checks done; the one failure the lab reproduces and block code can fix is on Pricing (`/pricing.html`,
  in an A/B test), so Pricing is next. Findings are private: `context/private/acom-plans-perf/findings-2026-12-14.md`.
  New script `acom/scorecard/plans-interact.mjs` (tap timing and shifts, `--early=ms`).
  `acom/scorecard/cls-hunt.mjs` no longer sends a phone user agent unless `--android-ua` (owner rule:
  no spoofing on adobe.com); `plans-tests.mjs` and `lcp-breakdown.mjs` still do.
  **Built** (owner: bar only; `acom/contracts/acom/pricing/WORKLOG.md` 1–4): our filter bar on the
  live page shifts 0 at every width (Milo 0.156–0.179 on desktop), same boxes at rest, under Milo's
  budget, 15/15 browser checks (`acom/scripts/check-pricing.mjs`). **Done since:** Figma rebuild (WORKLOG 5), speed (6: desktop shift → 0 on every load, no measurable
  LCP cost), board speed card `17200:198024` (7), taps (8–9: the bar doesn't change INP; the 206 ms is
  likely the global nav, notes only, owner's call), story (10: `apps/storybook/stories/dotcom/PricingBar.stories.js`,
  4/4 pass; `check-storybook.mjs` now skips aria-hidden controls, as axe does). Storybook is running on 6006.
  **Overlays (pushed `d0269183`, December 15; WORKLOG 11):** every piece within 1 px of the design or
  named; live Milo differs only by the pill gap; the story matches the live page. Fixed: pill stroke
  (transparent 1px border) and the phone edge fade (68, as drawn). New: `acom/scripts/overlay-pricing.mjs`,
  `overlay-pricing-milo.mjs`, `check-pricing-storybook.mjs`; Figma frame `17202:198047`. The Milo
  page's CSS is 12 B over budget (warning; owner to accept or trim). `check-storybook` re-saved every
  picture in `acom/generated/storybook/`.
  Motion skipped (owner); board chapter 13 done in the Plans section, header `17204:198057`
  (WORKLOG 12). **Pick up:** Pricing's stages are done but the handoff; open are the two design
  calls, the CSS now 5 B over, accepted as a warning for now (owner; trimmed from 12, December 15, WORKLOG 13; the board's speed card no longer quotes a field number). Pushed as `d0269183`. C2-40 done December 15, pushed `b9e81432`: the panel draws only under the homepage's rolling hero (`acom/src/page/panel.css`); live CC Pro plans tabs as Milo's, homepage unchanged (`acom/scorecard/panel-scope.mjs`); category router test pages author the hero's style; check:all 21/24 then the two related fails fixed (the third is the Homepage story's cache request, as before). C2-46 done December 15, pushed: both category router overlay scripts run again, the design one names its differences (0 open, now in check:all), new drift d-cr-section-layout (accepted, as What's New's); against Milo now all named after re-reading live Milo (category-router WORKLOG 27). CC Pro phone shift: the Target-run A/B test (ACE1260) forced on gives 0 shift; no real-visitor data coming soon (owner, December 15), so 10 lab loads with Target's real answers ran (owner yes): 0.0003 shift on 10 of 10, Target answered in under 1.2 s; the shift is not the A/B test or Target before scrolling; scrolling to the bottom also 0.0003 on 10 of 10; the lab can't reproduce it, parked until field data can be split (private findings 2026-12-14). December 16: audit of the rules (S2 first, contracts, failing cases, a11y, motion) logged as C2-50 to C2-54; C2-50 done: five contracts derive (dot pagination brought over from S2A as its own atom). C2-51 done (check:all gained 6 checks; --live and --engines opt-ins). C2-52 done: `npm run check:prove` (17 planted faults, all refused); it caught the What's New overlay that could never fail. Next: C2-56 (router marquee overlay) or C2-57 (pin other overlays' named differences). Plans pages, December 15: page story split into CC Pro plans and Pricing as live, missing sections marked (C2-49); merch card no longer moves the other cards when one opens (subgrid, WORKLOG 13). Dec 16: its toggle opens the whole row, as Milo's (WORKLOG 14). Router card lockups vanished in Storybook, December 15: the shared sheet loaded late and the timer's atom rule won; fixed with two-class rules (router marquee, category card) and a new check, `acom/scripts/check-sheet-order.mjs` (router marquee WORKLOG 38). Stories, December 15: merch card, filter pill, search field and a CC Pro plans page story added; every built piece now needs a story (`acom/scripts/check-stories.mjs`, check:fast), 15 older ones wait (C2-48); the Plans designer message is drafted for the owner to send. Left uncommitted on purpose: `context/milo`, `token-pipeline.png`, `analyticsSnapshot.js`, untracked s2 accordion/link contracts (origin unknown), 26 re-saved Storybook pictures for unchanged blocks. The Plans design file is **read only**; our Figma work goes in "s2a x s2 x forge x milo".
  `pricing.figma.evidence.json` stays out of git (ignored).

- **December 10 (Claude Code, Opus 5.5), committed, not pushed.** The merch card is built from one contract
  (plain, Lit, and a stand-in for M@S's file), overlaid against the design, and swapped into the live
  plans page: 60 loads per arm, cards ready about 250 ms sooner on a phone, same LCP, lab numbers.
  Engineer feedback turned into docs: `docs/decisions/exceptions-and-hotfixes.md` (a proposal) and
  "Questions engineers ask" in `acom/docs/build-a-block.md`. New backlog items: C2-40 to C2-44.
  **Pick up:**
  1. Board, done: the "Questions engineers ask" card is in "Start here", `17129:6596`, under the
     build-a-block card. It has no link yet: add one to the new section of
     `acom/docs/build-a-block.md` once that file is pushed.
  2. Board: the merch card's speed card in the Plans section `17086:199632`. Offered, not asked for.
  3. C2-40, then C2-44.
  **Watch:** Storybook (6006) stopped with the restart. **Engineers stay anonymous** in this repo and on
  the board (owner, December 10): name the role or the ticket, never the person.
  **Before pushing:** the repo is public. The December 10 work is in three local commits, with internal
  material taken out. The plans-page speed findings are in `context/private/acom-plans-perf/`. The owner
  confirmed (December 14) that the merch card's speed numbers can be public; pushed with the Pricing work. Board slides 8 and 9 in the
  Plans section (`17089:218441`) are hidden until they are exported again without a name.
  Detail: `acom/STATUS.md`, "Now".

- **End of day, December 9:** pushed `6c6b936f` (the MAS correction: transcripts, the live-swap
  comment, export-to-milo's note). Board is current. **Pick up:** the offered
  as-authored live run with all six blocks at 60 loads (about 2 hours, headed Chrome), then the
  analytics check across the six blocks. This note and `acom/STATUS.md` are uncommitted.
- **Correction (December 9, evening, uncommitted): the hero does read MAS fields.** It has since
  2026-12-03 (router-marquee WORKLOG 34; live as-authored run, 15 loads, hero only, no measurable
  gap). A stale comment in `scorecard/live-swap.mjs` said otherwise and the claim "ours does not
  speak MAS" got into video 4, its transcript, the notes for Chip and the local Milo branch's
  commit message. All corrected: video 4 re-rendered (3:44) and replaced on the board, transcripts
  regenerated, comment fixed, POC commit 3 amended (`bf41a50c5`). True limits now: the 60-load
  six-block run uses pre-resolved hero text and leaves the promo out; as-authored is 15 loads on
  the hero alone. Still open on the hero: Korea free-trial rule, MEP preview clone event, CSS 187 B
  over, not run from a Milo checkout against real MAS.
- **Opener added to videos 4 and 5 (December 9, evening, uncommitted):** a "What this is for" scene
  after the title (two goals, what a contract is, not a decision). Now 3:33 and 3:47; replaced on
  the board, labels and the engineer card updated ("Three steps, 10 minutes": goal pictures, video
  5, video 4). Transcripts regenerated by the new `context/private/make-transcripts.py` (run from
  the repo root); `acom/docs/videos/` has four changed files not yet committed.
- **Board, who should watch what (December 9, evening):** two white cards beside the summary card
  in "Start here": "Milo engineer? Watch 4 and 5." (`17030:199334`) and "Leadership or design?
  Watch 2." (`17030:199339`); rows 2 and 3 renamed to say their audience. The summary card got
  the two-part goal, the Safari fix and a new "Next" line (a decision on how far the proof goes).
  `docs/future-notes/acom-proof-plan.md` is updated to match and **uncommitted**: Phase 2 on hold
  until Friday's answer.
- **Latest (December 9, end of day):** pushed `932dc4db`: `acom/docs/videos/all.md` (all five
  transcripts in one page, about 24 minutes) and the updated contracts transcript. Board: pill
  "Read all five transcripts" `17030:199332` beside the row 2 heading in "Start here". Working
  tree is clean apart from this note, `acom/STATUS.md`, `context/milo` and `token-pipeline.png`.
  **Pick up:** the owner's Friday 1:1 with Chip (private notes in `context/private/chip-*.md`; tell
  Mariah first); the two-part goal as text on the white card and the drift lines in video 3 are
  offered, not asked for; no new block until Chip answers how far the proof should go.
- **"Start here" reorganized, with the owner's go-ahead (December 9, late):** four numbered rows:
  1 the goal in four stills (`17030:199325`..`199328`; source deck `context/private/acom-goal/video/`,
  PNGs in `out/stills/`), 2 videos 1 to 3 (now 1281 wide), 3 videos 4 and 5 plus the build-a-block
  card, 4 the link and summary cards. Zone headings are `.zone-heading`. Section is 5585 high.
  The old positions are saved on the section as plugin data `layoutBefore-2026-12-09`. The hidden
  card `16727:202444` stays hidden. The goal is two parts: one shared system, and contracts so
  drift can be measured. Not done: the same two-part goal as text on the white card, and the drift
  lines in video 3. Private notes for Chip: `context/private/chip-1on1-2026-12-11.md`, `chip-slack-2026-12-09.md`.
- **Pushed `1e41b164` (December 9, afternoon):** transcripts in `acom/docs/videos/` and
  `export-to-milo.mjs`. Board "Start here" now has five videos: 4 (`17020:199293`, moved up to
  y 1040) and 5 (`17020:199296`) in the middle column, a transcript link under each
  (`.video-transcript`), labels "of 5", the summary card's sentence updated. Video 3 was
  re-rendered (8:39) and replaced on the board: the judgment file is "drafted by an agent, decided
  by a person", no longer "hand-written" (owner's call). Not done: the "contracts measure drift"
  lines for video 3; this note itself is uncommitted.
- **Transcripts in the repo (December 9, uncommitted):** `acom/docs/videos/` has one page per video
  (1 walkthrough, 2 progress, 3 contracts, 4 testing in Milo, 5 build a block) and a README index,
  generated from each video's `script.json` and deck headings in `context/private/`. Links work
  only after a push. The build-a-block video was revised the same afternoon (3:11): step 1 is
  "generated", step 2 is "an agent drafts the contract, you answer the questions". Video 3 still
  calls the judgment file hand-written; the two should be reconciled.
- **Video "Build a block for Milo" (December 9):** 2:49, 8 scenes, News start to finish, the by-hand
  path with one card saying the design can be read by hand or by a tool. At
  `context/private/acom-build/video/out/acom-build-a-block-2026-12-09.mp4`. Not on the board yet;
  owner has not reviewed it. Decided with the owner's question open: one video, not a second
  "with the Figma console MCP" version (only step 1 differs; that one would be for designers).
- **Video for Milo engineers, "How we test this in Milo, without a Milo PR" (December 9):** 3 min,
  8 scenes, at `context/private/acom-testing/video/out/acom-testing-2026-12-09.mp4` (private,
  gitignored; kit copied from the contracts video). Covers the three tests (local loader pages, the
  live swap, the local Milo branch), why not a PR, limits, and Milo's `externalLibs` setting as a
  place it could plug in (read in `getBlockData`, not tried). Owner has not reviewed it yet.
  On the board: "Start here" `16741:202497`, video frame `17020:199293` (1026 wide, right of video 2),
  label `17020:199294`, caption `17020:199295`; the three older labels now read "of 4".
- **Milo branch, local only (December 9, late afternoon, uncommitted here):** so Milo engineers can
  read the code in Milo's own layout without a PR. A separate clone at
  `~/Desktop/milo-acom-poc` (not `context/milo`), branch `acom-s2-poc` on Milo main `8128ea41b`,
  three commits made by the new `acom/scripts/export-to-milo.mjs --to=<checkout> --step=add|register|swap`:
  1/3 adds our seven block folders and `libs/c2/styles/acom-shared.css` (15 files, nothing of
  Milo's changed); 2/3 adds seven names to `C2_BLOCKS` in `libs/utils/utils.js`; 3/3, demo only,
  answers six of Milo's blocks with ours (the hero is not swapped: the live hero fills from MAS,
  ours does not). Checked: Milo's own test pages (`harness/milo/*-milo.html`) served from that
  branch (`MILO_LIBS=<checkout>/libs/ `, new in `serve-milo.mjs`) get our blocks, no new page
  errors; not compared by picture. **Not pushed anywhere**; the clone's push address is disabled
  on purpose. Next is the owner's: fork Milo, install AEM Code Sync on the fork, push the branch
  there, then try the homepage preview with `?milolibs=acom-s2-poc--milo--<account>` (that form is
  not yet confirmed on the homepage site).
- **Where it stands, December 9, afternoon:** everything below is committed and pushed as
  `83287994` on `acom/router-marquee` (not `token-pipeline.png`, not `context/milo`). The page for
  Milo engineers is live at `acom/docs/build-a-block.md` on that branch, and the board's "Start here" has a
  new card for it, "Build a block for Milo with this" (17007:199273), under the contracts links
  card. Uncommitted: this file and `acom/STATUS.md`.
  **Pick up:** the second call with the first engineer (middle of next week); how the files would land in Milo
  itself is still nobody's written decision; the progress video's Products line is stale.
- **Then, December 9 (same session):** the owner shared the transcript of a first one-on-one
  walkthrough with an Express developer. Their worry: a file per component means
  extra requests. Written for them: `acom/docs/build-a-block.md` (what a Milo page loads, a block's
  code, the steps, what changes in Milo, what is measured, what is not done), linked from
  `acom/README.md`. A second call with
  them is planned for the middle of next week. Not decided anywhere: how these files would land in
  Milo itself.
- **Latest, December 9, 2026, midday (Claude Code, Fable 5.2), uncommitted:** C2-38 done. Products
  is rebuilt in the board file: `acom/ProductCard` 0.1.0 (17001:198544, "acom — S2 wrappers") and
  frames at four widths in 12.2 (619 of 624 within 1px of the code). Overlay pictures on the board
  for News (11.3) and Products (12.3); motion recordings, ours beside Milo's, in 11.4 and 12.4
  (`acom/scripts/record-motion-pair.mjs`, new). **A real bug found on the way and fixed:** News's
  titles, links and icon were painted under the section's background under reduced motion; fix is
  one line in `src/blocks/news/news.css`, with a new painted-on-top check in `check-a11y.mjs` and
  the floor rule reworded in the News defs (News WORKLOG, last entry). Checks run: unit 97/97,
  composition, contracts derive, a11y, News overlay and motion. Not run: the full `check:all` and
  the Milo trim. Stale now: the progress video's line that Products' Figma rebuild is still to
  come. Uploading to Figma: serve the folder on port 9420 with a CORS header, then `fetch` inside
  `figma_execute`.
- **Latest, December 9, 2026 (Claude Code, Opus 5.5 then Fable 5.2), uncommitted:** Products (the
  sixth and last homepage block) is through stage 5. Build, overlays (0 open at four widths, WORKLOG
  5), motion (577/577 against Milo, WORKLOG 6), speed lab (no cost; the glass blur is free in real
  Chrome with the GPU, it only looked slow headless, WORKLOG 7) and speed live (all six blocks ours,
  60 loads per width, no measurable speed cost, WORKLOG 8). check:all 22/22. `measure-block.mjs`
  gained `--css --script --arm --span --headed`; `live-swap.mjs` gained the explore-card swap and
  arm `ours-nopc`. **Then a plan to March 5:** `docs/future-notes/acom-proof-plan.md` (15 gaps, phases
  P0 to P4) and the backlog grew to 27 open items, C2-16 to C2-37, each tagged with its phase.
  Found: light and dark is not wired (Milo's `.dark` doesn't set `color-scheme`, so S2's theme colors
  stay light in a dark section; our dark blocks use fixed white/black) = C2-19. Every check is Chrome
  only = C2-27. Committed and pushed `3ee5807d`. Then C2-17 done (uncommitted): whole-page CSS +0.4 KB of 108 KB with all six ours (FINDINGS 2026-12-09; ledger.mjs swaps all six). Board chapter 12 built (16995:198181, 12.1–12.6), cover card and chapter 9 note updated (WORKLOG 9, uncommitted). Pushed `bfc675f6`. Then C2-27 part done (uncommitted): `acom/scripts/check-browsers.mjs`, WebKit 26.5 clean on all six blocks; Firefox's Playwright build won't start on this Mac. Pushed `d69c6357` (Safari check, scorecard fixes). Progress video re-rendered for six blocks and put on the board 2026-12-09: 19 scenes, 7:51, with a Products scene and a 'does it hold up' scene (`context/private/acom-progress/video/out/acom-progress-2026-12-09.mp4`; Dec 8 script, scenes and audio kept as `*.dec8.*`). It replaced the Dec 8 video in frame 16983:198178 of 'Start here'; captions and the cover's 'Start here' line updated. Contracts deep-dive video made and put on the board the same day: 19 scenes, 8:24 (`context/private/acom-contracts/video/`, output `out/acom-contracts-2026-12-09.mp4`; board frame 16997:198314, right of the progress video). Every number in it is from the contract files or a build run that day. Owner: drop the March 5 date from videos and slides; removed from the progress video's last slide and three board cards (the plan doc keeps its name). 'Start here' (16741:202497) reorganized 2026-12-09: the three videos in order down the left, each labeled 'Video N of 3' (walkthrough, progress, contracts), the three summary cards on the right; the section is 552 shorter and everything below it moved up 552 (chapter 12's header is now near y 115280). Links card 'Follow a contract into Milo' added beside video 3 (17000:198318): 13 GitHub links in the contracts video's order, from Spectrum's button contract to the built Milo blocks. The owner has since rearranged 'Start here' by hand; read positions before moving anything. Not done: a running Milo test page in the PR preview (the harness pages need Milo's loader; only Storybook, Contract Book, authoring and scorecard are hosted). How the upload works: serve the file on a port the plugin allows (9420) with a CORS header, then `fetch` + `figma.createVideoAsync` in `figma_execute`. Owner noticed the Figma side is thin: Products has no Figma rebuild, and neither News nor Products has overlay pictures or a motion recording on the board (text cards only) = C2-38, next after the video. Scorecard in CI looked at (7 fails, none new): two fixed (uncommitted): the category router's node count is tracked, not a pass line (owner); a motion half that can't run in CI reads as not run (check-motion exits 2). Still red in CI from four timing lines at 5 loads on a shared runner: owner's call whether those become tracked (part of C2-30). **Pick up:** Firefox by another route or C2-18 (live full-page scroll), then C2-19 (light and dark); C2-38 is the Figma rebuild of the product card. Friday asks are in the
  plan (field experiment, who runs the gate, release path). Owner calls: d-pc-shapes, d-news-budget,
  d-pc-arrow-icon (design), d-pc-hero-top (Will); theme swapping per section only or also the
  visitor's OS setting. Away runs need a commit first. Leave `token-pipeline.png` and `context/milo`
  out of commits.
- **Earlier, December 8, 2026, night (Claude Code, Opus 5.5), pushed `77708e98`:**
  Social Proof finished in Figma (acom/TestimonialSlide 0.1.1, within 1px at every width, WORKLOG 7).
  **News, the fifth block, complete (every stage):** drop-in for Milo's news, new
  molecule `acom.news-item`; a11y 10/10, motion 239/239, overlays 0 open, unit 4/4 (90/90 overall),
  lab no slow frames; Figma `acom/NewsItem` 0.1.1 + frames 224/224 within 1px of the code; board
  chapter 11 (16983:197801); on the homepage story. Details: acom/STATUS.md Now, News WORKLOG 1–9.
  **Live speed done (WORKLOG 9, board 11.5):** all five blocks ours vs Milo, desktop +21 ms
  [-52, 106], phone -41 [-106, 20]; News's own +56 / -40, opposite ways: noise. Claim holds (approved
  wording). Logs in `acom/generated/scorecard/live-swap/news-2026-12-08/`. **Progress video rendered**
  (5:16, 14 scenes): `context/private/acom-progress/video/out/acom-progress-2026-12-08.mp4`; rebuild
  with `python3 assemble.py`, then `node render.mjs voice|video` from `acom/`. `check:all` 20/20.
  Backlog C2-15 (designers using our blocks in Figma) logged. Video on the board ("Start here", frame 16983:198178; everything below moved down 1414); cover
  card rewritten for all five blocks. **Pick up:** Products (first: which Milo block, base-card,
  explore-card or hover-list); owner call d-news-budget; optional Friday handoff one-pager.
- **Earlier, December 8, 2026, late night (Claude Code, Opus 5.5), pushed `2ddeb203` `8c947b73`:**
  Social Proof stage 5 speed done: no measurable speed cost, all four blocks, phone and desktop, 60
  loads (FINDINGS 2026-12-08, WORKLOG 6). Scroll tuned (copy rise on the showing slide only,
  `contain: paint`): scroll work now below Milo's. CSS ledger now swaps all four blocks. Board
  chapter 10 complete (10.1–10.6; 10.2 says not rebuilt in Figma yet). Milo C2 effort history in
  `context/private/readout/effort-comparison.md` (13 engineers Feb 18–Mar 30; homepage live early
  June 2026 per Wayback). **Running:** 60-load desktop rerun (`swap-desktop-2.log` in the session
  scratchpad) to settle Social Proof's +30 ms near-miss. Uncommitted: WORKLOG/STATUS board notes.
  Desktop rerun done (ours vs Milo −7 ms, Social Proof's own +20, not real), in WORKLOG 6, FINDINGS
  and board 10.5. **Then, rules and checks caught up across all blocks (uncommitted):** every block
  contract has a11y floor + must-keep items, each naming its check (51 rules: 48 browser, 1 unit, 2 by
  hand); new `check-a11y.mjs`, `check-coverage.mjs`, `check-all.mjs` (npm check:all / check:fast);
  scorecard axe on all four blocks; decisions moved onto drift lists. Three stale checkers fixed
  (check:storybook, decisions, the category router story check + its story). rules.md and the acom
  profile now require coverage and a full check run at every gate. scorecard/run.mjs never records
  an --only run. **Pick up:** commit when asked; fetch the category router's media
  (`node acom/scripts/fetch-category-router-posters.mjs`) to clear the last check:all refusal; acom
  checks into CI (not started); then Figma rebuild (10.2) or the next block (News).
- **Earlier, December 8, 2026, night (Claude Code, Opus 5.5), pushed `ed58fafa` (+ uncommitted speed scripts):**
  previews are faster and self-cleaning (27 dead previews deleted from gh-pages, 1.1 GB to 314 MB;
  `pr-preview.yml` no longer waits on the S2A Studio checks; new `prune-previews.yml`). Social Proof
  is on the homepage story. Board: live links beside chapters 1, 7, 8, 9, 10 (all point at the PR #232
  preview; move them to `/consonant/storybook/` at merge). Social Proof stage 5 speed: lab done
  (load check 18/18; scroll costs ours 4 ms more desktop, 10 ms more phone, no slow frames); live
  check passed; **60-load live swap running** (arms milo, ours, ours-nosp; logs in the session
  scratchpad `swap-desktop.log`, `swap-phone.log`). Uncommitted: `scripts/measure-block.mjs`,
  `scorecard/lib.mjs`, `scorecard/checks/social-proof-performance.mjs`, `scorecard/live-swap.mjs`.
  **Pick up:** read the swap results, write the claim (approved wording), WORKLOG 6, FINDINGS, board
  10.5; then 10.1, 10.2, 10.4, 10.6.
- **Earlier, December 8, 2026, evening (Claude Code, Opus 5.5), pushed `3aad4aa2`:** Social Proof
  stage 4 motion done in code (WORKLOG 5, `acom/scripts/check-social-proof-motion.mjs`): slide,
  spread and arrows within 0.01 of Milo at 1440 and 375; copy KNOWN (taller box, d-sp-copy-wrap);
  reduced motion holds. Tests 86/86, overlays still all named. Storybook build fix: `.storybook/main.js`
  `build.cssTarget` so Lightning CSS keeps `light-dark()` (the PR preview's homepage panel was
  see-through); see apps/storybook/STATUS.md. Hosted `/storybook/` 404s until PR #232 merges; share
  `pr-preview/pr-232/storybook/`. Open ask: Chip, how long the ~12 C2 pages took and how many
  engineers (not recorded anywhere; draft Slack line given).
  **Pick up:** check the preview shows a white panel; Social Proof motion in Figma (optional), then
  stage 5 speed; board chapter 10.4 motion.
- **Earlier, December 8, 2026, late (Claude Code, Opus 5.5), uncommitted:** Social Proof (the
  homepage testimonials carousel) through stage 2. Evidence, teardown (carousel, testimonial-slide,
  dot-pagination contracts) and the build: `acom/src/blocks/social-proof`, a drop-in for Milo's
  carousel-c2, within budget, tests 85/85, story `adobe.com/Blocks/Social Proof`. Details:
  acom/STATUS.md Now, `acom/contracts/acom/social-proof/WORKLOG.md` entry 3. Also today (private,
  gitignored): engineer notes and the 30-minute question plan in `context/private/interviews/`;
  backlog C2-13 (shared layout contract) and C2-14 (Milo/Figma tech-debt ledger; repo or private
  not decided). Servers: Storybook 6006, Milo harness 6020.
  **Then, stage 3 overlays done** (WORKLOG 4): every difference within 1px or named; board chapter
  10 (section 16976:200159). The button contract changed: `cta-solid` gets `cta`'s label and
  padding, which also changes the hero's solid buttons (check:blocks 10/10).
  **Pick up:** stage 4 motion for Social Proof (owner says go); commit when asked (leave
  `token-pipeline.png` and the `context/milo` submodule out).
- **Latest, December 7, 2026, evening (Claude Code, Opus 5.5), committed (see git log):** the
  drop-ins (C2-6) and rich-content (C2-8). What's New is a drop-in for base-card; rich-content is
  ours for the section heading, other shapes fall back to Milo's own (`?acom-fallback`). Owner
  calls: What's New byte overage accepted (d-wn-budget), paragraph width Milo's 680 for now
  (C2-9), fallback measured (no measurable cost), C2-10 one token set later, C2-2 gets a
  leadership trade-offs panel. Checks: rich-content overlays 134/0 fail
  (`scripts/overlay-rich-content.mjs`); live swap 60 loads/arm/width with new arm `ours-norc`:
  no measurable speed cost (phone hero ~61 ms sooner with all our blocks, cause unproven, not
  quoted); Figma `acom/SectionHeading` 0.1.0 (16895:14235); What's New scripts and story moved to
  the drop-in markup (motion 13/13, Storybook 115/115); board text fixed (16828:5732, 16864:6510);
  authoring-research TL;DR updated. Storybook restarted (`npm run storybook`, 6006).
  **Pick up:** owner call d-wn-section-layout (Milo's section layout vs the design's gaps and
  widths); Will: d-rc-phone-gap, d-rc-heading-wrap-1024, C2-9; push when asked; C2-2 board
  chapter with the trade-offs panel; C2-7 authoring board section.
  **Then (pushed):** a3f67e4a What's New on the homepage story + storybook:build passes again
  (token audit: brace globs, CSS-like template, #fff); schema lock updated (gate GREEN; the
  composition `id` from c8e8701a was never locked); ci: preview and deploy workflows fetch the
  Milo submodule (the stories import Milo's styles.css). Studio LCP check flaked once (2620 vs
  2580), passed on rerun. Figma board "Live links" card: category router and What's New story
  links added, date Dec 7. Backlog C2-11 (section layout call), C2-12 (questions for Will, list
  in chat). **Pick up:** confirm the PR #232 preview deployed and the board's links open.
  **Dec 8:** preview deployed, all 8 board links open. C2-11 decided (keep Milo's sections;
  design picks spacing styles), C2-1 FINDINGS entries, C2-2 board chapter 9 (9.1–9.6, trade-offs
  panel in 9.5; WORKLOG 13). Uncommitted: BACKLOG, What's New WORKLOG/defs, FINDINGS, overlay
  script. **Pick up:** commit when asked; redo 9.3 overlays after design picks spacing (C2-12).
  **Later Dec 8 (517c3ebe committed that).** C2-3 done: live premiere-pro.svg in fixtures/icons,
  both What's New test pages use it (a stale serve-milo from Sunday was holding port 6020; restarted).
  C2-7 done: board chapter "Authoring" A.1–A.5 at x 39440 (header 16949:199733). Uncommitted:
  nothing (1d8fb3df). Open: C2-4 (Mariah questions),
  C2-12 (Will, low priority).
  Then: Will's three cards in 9.6 (16949:199718/21/24) now explain each question with design-frame
  links; Will has the board link. Logged C2-13 (one shared layout/grid contract, Will signs; blocks
  keep their own layout sections for now). Uncommitted: BACKLOG (C2-13). Next: Friday walkthrough prep.
- **Earlier, December 7, 2026 (Claude Code, Opus 5.5):** committed and pushed f9bb2c3d (What's New
  stage 2). Then, uncommitted: owner said go to d-wn-one-block and d-wn-budget; **What's New stage
  3, overlays, done.** New `acom/scripts/overlay-whats-new.mjs` (design: 1440 61/61, others 60/61,
  leftovers named), `overlay-whats-new-milo.mjs` (live Milo: type and hover match, the rest named),
  `check-whats-new-storybook.mjs` (115/115). Test setup fixed: both arms play video (live alts +
  serve-milo finds `media_<hash>` by name), pictures carry the live `<source>` tags (Milo's poster
  comes from them), `spacing-3xl` (not -top/-bottom), and `read-milo-block` finishes Milo's
  scroll-driven motion before measuring (fixture re-read). Block fixes: link trimmed with
  `text-box`, 3x6 chevron, phone intro gap 4, pause 24 in at 768-1279, description 467, and the
  poster kept in Milo's `data-video-poster`. Board chapter 9 + section 16864:6514. WORKLOG 5,
  acom/STATUS.md. **Pick up:** commit when asked; design has 4 calls (`whats-new.decisions.md`,
  new: d-wn-description-1920); next stage `block-motion` (with the phone mid-scroll comparison).
  **Then, same day: What's New stage 4, motion, done** (stages 3, 4 and the Figma rebuild committed as cdf80b0e, not pushed). `check-whats-new-motion.mjs`
  13/13 against Milo's recording. Fixes: media `overflow: clip` (hidden broke the pictures' view
  timelines), only pictures settle (not the video), the rise timed over Milo's section tail
  (tokens `whats-new-stagger-tail{,-tablet}`), hover curve `motion-easing-media-hover` (ease).
  Known: phone settle up to 9% sooner, corner grow (design). Figma: 9.4 + section 16865:6973
  (1440 and 375 keyframed from `sample-whats-new-motion.mjs`, rendered and checked). Overlays,
  Storybook 115/115 and tests unchanged after. WORKLOG 6. Also drafted a Slack reply to Jon on
  token clutter (user sent it). **Pick up:** commit when asked; stage 5, speed (add the What's New
  arm to live-swap); the phone mid-scroll Milo-vs-ours pair goes in the board chapter.
  **Then: What's New rebuilt in Figma** — `acom/WhatsNewCard` 0.1.1 (16865:13727) and frames at
  1920/1440/1024/375 (section 16865:13762), measured against the code (110/112 at 1440; misses are
  Figma's line wraps). `block-build` now includes the Figma rebuild step. CMux installed; brief for
  a separate authoring-research session in `inbox/authoring-research-brief.md`, running as a background agent at handoff; its output goes to `docs/future-notes/authoring-research.md`. **Pick up:** push when asked; read the research; stage 5, speed.
  **Then: teardown and composition**, committed c8e8701a (not pushed): skill `block-teardown`
  (stage 1b); `composition` on every acom molecule and block, `npm run check:composition`; What's
  New's `acom.whats-new-card` + `acom.whats-new-card-row` contracts; authoring research note.
  **Then: stage 5, speed for What's New** (uncommitted). Lab done (WORKLOG 9): less work than Milo's
  four blocks on load, scroll and hover; 5.3 KB vs 9.7 KB; one fail, DOM nodes 75 vs 69 (owner call:
  chevrons in CSS would put us under). New: `whats-new-performance` check, `WN_PAGES` in
  scorecard/lib.mjs, `scripts/measure-block.mjs --slug=` (was measure-category-router.mjs),
  live-swap's What's New arm (`withWhatsNew`, tested) with arms milo / ours / ours-two.
  Live run, 60 loads per arm per width, done (WORKLOG 10; results in
  `acom/generated/scorecard/live-swap/whats-new-2026-12-07/`, gitignored): no measurable speed cost,
  phone and desktop; blocking time no difference. Desktop only: hero ~40 ms sooner with our What's
  New, range excludes zero, cause unproven (suspected Milo's extra early requests). **Pick up:**
  committed as b4eb867f. Owner: skip isolating the desktop gap (it favors us; never quoted as
  "faster"). Recommended keeping the chevron SVG (the design's icon; Milo's base-card draws none;
  6 nodes, nothing measurable) as a named exception to the node budget; owner said go (d-wn-nodes). Backlog kit installed; open items are C2-1..C2-4 in BACKLOG.md.
  Next: FINDINGS entry; board chapter (stage 6); push when asked.
- **Earlier, December 6, 2026, later (Claude Code, Opus 5.5):** committed and pushed 889c76ab
  (What's New evidence, `--slug` evidence scripts). Then, uncommitted: **What's New stage 2,
  build, done.** One block `acom-whats-new` (heading + featured card with video and pause control +
  three cards), contract `acom/contracts/acom/whats-new/whats-new.defs.json`, new type role
  heading-5 (design's rendered sizes read via plugin: `whats-new.figma.type.json`), test pages
  `acom/harness/milo/whats-new{,-milo}.html` (new `/media/whats-new/` route in serve-milo), story
  `adobe.com/Blocks/What's New`, `acom/scripts/whats-new.test.mjs` (6; npm test 66/66). Milo bundle
  JS 3183 / CSS 1887 B gzip vs provisional base-card + rich-content budget 3746 / 5617. WORKLOG 4.
  **Pick up:** owner says "commit"; owner calls d-wn-one-block and d-wn-budget (decision sheet
  `whats-new.decisions.md`; design has 3); then `block-overlay`. Before speed: Milo's arm shows
  posters locally (Milo makes video only for trusted hosts). Fix read-milo-block rest timing
  (mid-stagger) before overlays. Harness server runs on 6020, Storybook on 6006.
- **Earlier, December 6, 2026:** committed b3b26f65, the block-rebuild skills (team-neutral,
  profile per team); What's New stage 1 (evidence).
- **Earlier, December 5, 2026, late night:** the shared sheet ships with the first block
  (2ed82971); live claim holds for what ships.
- **Earlier, December 5, 2026, evening (Claude Code, Opus 5.5), committed 15e06f8d:** head-link test
  (arms `milo+head`, `ours-inline`), FINDINGS + WORKLOG 24.
- **Earlier, December 5, 2026, later (Claude Code, Opus 5.5), committed d48a5a55:** live swap + ledger
  with both blocks (the live swap had only ever swapped the hero). Fixed two live-only bugs
  (heading under Milo's section background; posters loading at page start). Desktop: ours 35-60
  ms later, not the category router (three-arm run), likeliest the shared sheet in the head;
  phone no difference; ledger 111.0 vs 107.3 KB. Detail: acom/STATUS.md Now, WORKLOG 23,
  scorecard/FINDINGS.md. **Pick up:** commit when asked; test an arm without the head link;
  owner's open calls (nodes, hero CSS budget, lockup bundled twice, fetch the media); board chapters.
- **Earlier, December 5, 2026 (Claude Code, Opus 5.5):** pushed c875d976 (Storybook check). Then
  speed, lab, uncommitted: category router no worse than Milo on scroll, hover and load
  (16/18; DOM nodes 87 vs 56 fail). Fixed the scroll script (parked pointer) and the Milo bundle
  (comments kept, 3,953 → 2,640 B); build-blocks weighs the shipped bundle (JS refuses, CSS warns:
  hero CSS 2,572 vs 2,385). Detail: acom/STATUS.md Now, category-router WORKLOG 22.
  **Pick up:** owner answers nodes / hero CSS / lockup bundled twice; owner runs
  `node scripts/fetch-category-router-posters.mjs`; then live swap + ledger, board chapters.
- **Earlier, December 4, 2026, night (Claude Code, Opus 5.5):** committed + pushed 82052e67 (phone
  autoplay like Milo, comment-free JS build with Milo-measured budgets, live-Milo overlay). Then
  the Storybook check, uncommitted: `npm run check:category-router-storybook` (45/46 the same as
  the test page; the gap is Milo's section spacing), live story prefers local media (gitignored).
  Detail: acom/STATUS.md Now, category-router WORKLOG 20-21. Storybook on 6006.
  **Pick up:** owner runs `node scripts/fetch-category-router-posters.mjs` in acom (headed Chrome),
  then rerun check:storybook (expect 15/15); commit when asked; then speed + ledger, board chapters.
- **Earlier, December 4, 2026, late (Claude Code, Opus 5.5), uncommitted:** category router steps
  2-4 done: overlays with real posters (1440 41/41), centered hover on motion tokens (motion
  13/13), page panel padding (128/80), phone cards stay on screen (Milo's sticky cap), the hero
  rolls under the panel (`parallax-move-up-fast` in panel.css). Committed + pushed 77384bbb. Then: phone cards at the design size, and the overlay against live Milo (WORKLOG 18-19, uncommitted). Figma overlay + Motion sections
  restyled to the board's note cards. Detail: acom/STATUS.md Now, category-router WORKLOG 10-17.
  Phone videos (Milo vs ours) in the session scratchpad only. Storybook running on 6006.
  **Pick up:** commit when the owner says; steps 5-6 (speed + ledger, board chapters); design
  questions listed in acom/STATUS.md.
- **Latest, December 4, 2026, evening (Claude Code, Opus 5.5), uncommitted:** owner: redo the
  category router the router marquee's way, against the new design (Home — A.com 8473:16613 /
  18202 / 17134 / 17667) and live Milo. Step 1 (breakdown) done: design REST + plugin type
  evidence, live Milo layout, 12 drift entries (WORKLOG 8); our type isn't responsive (bug).
  Owner decided the rounded white page panel is ours: `acom/src/page/panel.css` in the shared
  sheet, in both test pages and Storybook. Drafted a status note to Chip in chat (not sent).
  **Pick up:** step 2: log the panel (defs + WORKLOG 9), then the card with overlays at four
  widths, row, heading, block; then motion, speed + ledger, board chapters. Commit when the owner says.
- **Earlier, December 4, 2026 (Claude Code, Opus 5.5), uncommitted:** owner: the category router's
  heading is ours, not Milo's rich-content. Two type roles (heading-2, body-lg) and
  `--acom-category-intro-*` tokens; authored as the block's first row; placed just above the
  block so Milo's parallax-move-up lifts only the cards (motion 9/9 again); JS 2,994 / 3,082 B;
  live swap moves the heading in (`withIntro`). Figma (branch file, Homepage rebuild):
  acom/CategoryCard 0.1.0 (16776:202928, cloned from ElasticCard — v2, bound to s2a/router-card/*)
  and frames at 1440/1024/375 (section 16776:202929); chapter 8 card updated. Detail: category-router
  WORKLOG 7, acom/STATUS.md, apps/storybook/STATUS.md.
  **Pick up:** commit (owner says "commit"); design: card padding at 1024 (s2a/router-card/padding
  24 vs design/code 16), card fill, copy gap, video rewind, phone arrow; the authoring change
  (heading into the block's first row) to confirm with content authors; the desktop timing
  difference; a long category cut at 1024.
- **Earlier, December 3, 2026, late night (Claude Code, Opus 5.5):** the category router (second
  block) is done on our side and pushed: static card (16b9c570), scroll motion on transform and
  opacity (edf56b41), live page + Storybook (f634b540). `npm run check:category-router-motion` 9/9
  against Milo's live recording (one known desktop difference, cause not found, guarded);
  `scripts/measure-category-router.mjs`: phone scroll work 185 vs Milo's 1,281 ms. Live ledger: block
  CSS 2.0 vs 3.0 KB, whole page 109.8 vs 107.3 KB with both blocks (the shared sheet is paid once;
  Milo's site-wide sheet frees nothing). Storybook: adobe.com/Blocks/Category router and on the
  homepage page. Detail: acom/STATUS.md, category-router WORKLOG entries 3-6, scorecard/FINDINGS.
  **Pick up:** owner to confirm the heading stays Milo's rich-content (recommended yes, asked
  last); design questions (card fill, copy gap, video rewind, phone arrow); the desktop timing
  difference; a long category cut at 1024; then the next block (Features: rich-content heading +
  base-card x3), or rich-content for every section at once. Platform asks via Mariah: the head link
  for acom-shared.css, retiring Milo's tokens and rules as blocks move.
  The shared Spectrum 2 layer on three tiers is in aa9adc00 (token-tiers.mjs, acom-shared.css).
  Figma board (BbK14RqKK7Cz1NoXl8AVnj, page Homepage rebuild): chapter 8 "The second block: the
  category router" (header 16767:202599, card 16767:202602); chapter 7's order and the cover TL;DR
  now say the category router is built.
- **Earlier, December 3, 2026, late evening (Claude Code, Opus 5.5):** type roles for the category
  router committed and pushed (8f7fe429): `--acom-type-*` tokens, `npm run check:typography`,
  `read:figma-type`. Page ledger built (`acom/scorecard/ledger.mjs`, FINDINGS 2026-12-03), **uncommitted**,
  with `live-swap.mjs` now exporting its helpers: live homepage CSS is 107 KB (Milo hero) vs 110 KB
  (ours); the hero swap frees no Milo site-wide rule; half the page's CSS is the Adobe assistant's
  (50 KB, 0% used at load, its own Spectrum 2 tokens). Owner: Mariah is on board with one shared
  Spectrum 2 layer, only what's needed, three tiers. **Pick up:** owner to say "commit" for the
  ledger; then step 1 of the plan given in chat: sort tokens into tiers from @adobe/spectrum-tokens
  src (primitive: color-palette/layout/typography; semantic: color-aliases/semantic-color-palette;
  component: per-component files), add a no-repeats/tier-direction check, then the shared sheet.
  Platform (head link) and the assistant team (their S2 copy) go through Mariah.
- **Date:** December 3, 2026, afternoon (Claude Code, Opus 5.5). Branch `acom/router-marquee`, draft PR #232.
  Preview live at https://adobecom.github.io/consonant/pr-preview/pr-232/ (all five pages load).
  Storybook + pause-test work committed and pushed (26814847, 85d133c0); preview rebuilt and the
  Live adobe.com story checked in real Chrome (assets load from adobe.com; headless Chromium is blocked).
- **Servers:** Storybook 6006 (restarted after the Storybook upgrade), Contract Book 6007, Milo harness 6020.

### Touched

- **CI on PR #232:** authoring-quality passed on rerun (Studio LCP 2524 vs 2440 budget was runner
  noise), preview deployed. Scorecard job is red: see acom/STATUS.md Now (pause gap disproved,
  bytes and style + layout remain).
- **Storybook** (apps/storybook/STATUS.md Now): adobe.com first; router marquee "Content only" and
  "Live adobe.com" stories; new `adobe.com/Pages/Homepage` that grows block by block; old S2A homepage
  moved to "S2A pages (previous)".
- **Walkthrough video** (`context/private/acom-walkthrough/video/`, gitignored): size line fixed, re-rendered.
- **Figma board** (BbK14RqKK7Cz1NoXl8AVnj, "Start here" 16741:202497): new 10:49 video set in slot
  16741:202495 (uploaded by fetching it in the plugin from a temporary localhost:8787 server); new
  "Live links" card 16751:202498 with the PR #232 preview links; caption and cover updated.
  TL;DR card size line now 18.9 vs 14.2 KB (re-measured locally, current build). Cover 16660:210058 has a
  POC TL;DR (what, how, result, next); everything below shifted down 288 px.
  Size growth explained (FINDINGS): +3.7 KB JS from poster-first, MAS and promo handling (work log 33-36).
  Owner decided: `context/milo` now pinned to Milo main 9a2df5410 (2026-12-02, same as live); gate,
  specs 86/86, Studio and acom tests pass on it; full scorecard rerun against it. Board chapter 7 "Where we go next: the full homepage" (header 16751:202546,
  section 16751:202549) added at the end; cover TL;DR Next line updated.
- **Pushback doc** (owner talk-through, 2026-12-03): `docs/future-notes/spectrum2-poc-pushback-and-answers.md`,
  draft, not sent. Wording rule now on the board too: "no measurable speed cost in lab tests", never
  "no performance hit" or "disproved". Parity gaps vs Milo's block listed there (slide-seen analytics,
  tracking labels, MEP tag, Korea free-trial, federated icons, localized labels). Proposed, not agreed:
  design system/Forge owns blocks and contracts, platform owns platform; shared trimmed atoms sheet.
- **Style + layout fix** (owner: "let's address it"): font stacks unified in `acom/tokens/theme.json`;
  scorecard 5 fails to 3 against Milo main (FINDINGS, work log 37). New tool `acom/scorecard/style-attrib.mjs`.
  Still failing: style + layout (51 vs 45 ms phone), download (needs the shared atoms sheet).
- **Shared sheet experiment** (`acom/scorecard/shared-sheet.mjs`, FINDINGS; build not changed): block's own
  CSS 2.4 KB vs Milo's 2.5; shared 3.6 KB; works only linked in the page head (script-loaded shifts 0.497).
  Needs platform's agreement before `build-blocks.mjs` splits for real. Committed 8ad512fc.
- **Category router started** (owner: "make it so"): live Milo recorded at phone/desktop, motion and reduced
  motion (`acom/scripts/record-milo-category-router.mjs`, numbers in
  `acom/src/blocks/category-router/fixtures/milo-scroll.json`, write-up `acom/contracts/acom/category-router/WORKLOG.md`).
  Findings: scroll-driven CSS; animates margin and filter (phone layout 137 vs 9 ms with motion off);
  no reduced-motion rule of its own; reduced desktop freezes the start state (wide gaps). Open design
  call: our reduced-motion view.
- **Next:** the category router's parts (typography and link atoms, section heading, elastic card); the
  category router, starting from Milo's live scroll effect and reduced motion.

## Earlier, December 3 (morning) and December 2 (evening)

- **Date:** December 2, 2026, evening (Claude Code, Opus 5.5). Same branch, nothing committed or pushed.
- **Servers:** Storybook on 6006 (background).

### Touched

- **Router marquee: MAS fields and promo, done; live swap as authored** (owner: "make it so"). Block (`acom/src/blocks/router-marquee/router-marquee.js`) now follows Milo main's MAS handling: CTA rule (fixes 3x "Save now"), pending CTA/label fields, card sync on `mas:ready`, promo-placeholder variant, failed-field retry; plus loading fixes (held pictures in copied/removed rows, picture hero waits to decode). New offline fixture `fixtures/mas.html` + checks in `check:blocks`; all checks green. `live-swap.mjs --as-authored` runs the real page with promo and MAS. Significance test added (summary `compare`): no live block-vs-block gap is real, in any run; both blocks start up in ~5 ms. The only real result is the page-head hint on phones (−409 ms). Logged: FINDINGS, WORKLOG 34, dashboard live section, `scorecard/live-swap.json`. LCP fixed (WORKLOG 36): Chrome treats a full-screen image as background, so ours now sits 0.1 px short like Milo's (MWPW-215812); live LCP is the hero IMG on phone and desktop. Confirmed by a 15-load rerun (LCP = hero IMG in all 60 loads; hero and LCP gaps to Milo's both inside the noise); dashboard LCP card, FINDINGS and Figma TL;DR updated. Walkthrough video for Mariah (owner asked, 2026-12-03): kit in `context/private/acom-walkthrough/video/` (script.json, deck.html, render.mjs, export-figma.mjs; screenshots in assets/), 23 scenes, ~10 min, narration voiced (OpenAI TTS, `OPENAI_API_KEY` in .env); rendered: `out/router-marquee-walkthrough.mp4` (9:19, 1080p, narration, music, subtitles; frames and audio checked). Rerun: `node render.mjs voice|stills|video|audio`. Figma story page (BbK14RqKK7Cz1NoXl8AVnj, 16660:210055) reorganized 2026-12-03 for Mariah into the video's order: section "Start here" 16741:202497 (cover, video slot 16741:202495 with poster, TL;DR card moved out of the dashboard section), then chapters 1 How it is built (new header 16741:202489), 2 Rebuild in Figma, 3 Motion, 4 Slide by slide, 5 Speed (new header 16741:202492), 6 Waiting on a decision. Video itself not on the board: the bridge can't upload a 54 MB file; owner drags the MP4 in. Next block: category router (needs typography + link atoms, section heading, elastic card first). Servers left running: Storybook 6006, Milo harness 6020 (restarted, the Nov 30 one served stale paths), Contract Book 6007. Contract Book dev page was blank (missing `node:path`/`node:url` shims), fixed, see its STATUS. Page-head hint proposal drafted, not sent: `docs/future-notes/hero-image-preload-proposal.md`. Figma TL;DR lead now says "No performance hit". Open: Korea free-trial + MEP preview clone (Milo utils), `context/milo` pinned 2026-10-13 (behind live). Figma TL;DR card updated to match. Earlier this session: poster-first video, the fair 4-arm run (hint = page lever, 1.40 to 0.98 s phone).
- **Scorecard dashboard** (`apps/scorecard`, new; owner: the Figma panel is hard to grok, build something visual for stakeholders and leadership). A D3 page with the verdict (16 measures: 4 better, 9 same, 3 worse), headline tiles, a how-to-read primer, live homepage Core Web Vitals bands (CrUX, Milo's live page, not ours), head-to-head diverging bars, layout shift at 8 widths, the run trend, open items explained, gates, the current-Milo token question kept apart, and all numbers as tables. `npm run scorecard:dev` (port 6040). Data: `acom/scorecard/published.json` (written by every recorded run, committed nightly by the workflow) plus `history.jsonl`. Wording lives in `apps/scorecard/src/story.js`. Checked at desktop, phone, light and dark. Next: put it on the Pages/PR preview site when the owner pushes. Also waiting: the live-page swap check (not yet approved), the `GOOGLE_API_KEY` repo secret (key is in `.env`). Files: acom/STATUS.md, apps/scorecard/README.md, `.claude/skills/scorecard/SKILL.md`.

## Earlier, December 2 (afternoon)

### Touched

- **Lab + field added to the scorecard**: `acom/scorecard/MEASUREMENT.md` maps every source measuring adobe.com (AEM RUM, Lana pageperf at 20% on the homepage, CrUX, PageSpeed, Search Console, Contentsquare, AEP, Akamai, Preflight, Nala). New checks lighthouse / stability / field; fixed a 0.18 card-row shift at 1280-1440. Waiting on the owner: `GOOGLE_API_KEY` (in .env + repo secret) and access asks listed in MEASUREMENT.md. `/scorecard` skill at `.claude/skills/scorecard/`. Figma panel `16705:199816` refreshed.
- **Scorecard built** (`acom/scorecard/`, `npm run scorecard` in acom; CI `.github/workflows/acom-scorecard.yml`, nightly + PRs, not pushed). Router marquee vs Milo's own: 35 pass, 3 fail, 23 tracked (2 runs in `history.jsonl`). Fixed: reset button inside the tablist (axe critical). Open fails: style + layout (ours 18.6 vs 13.3 ms desktop; the label's `1cap` trim; total main thread within 8%), block bytes (not like for like). Token section is **current Milo only** (the Milo engineer's claim): css/dev vs css/core = 0 pixels, same LCP, style + layout within 1 ms, +1.5 KB gzip. Figma: decision moved to its own section `16703:199814`. Next: the owner's call on which findings go to leadership; extend to the next homepage block.
- **Props are data attributes in Milo** (owner decision; `docs/decisions/milo-props-as-data-attributes.md`). The spec-dictionary Milo renderer writes `data-<prop>` for the `s2` system only; S2A stays on classes and its output is unchanged. Treatments are `data-treatment`, the lockup's xl orientation is `data-orientation-xl`, the router card's state is `aria-selected`. Benchmark `acom/scripts/measure-prop-attributes.mjs`: no measurable style cost; bundle CSS +37 B gzip. All checks green (acom 47/47, specs 85/86 with the old token-map failure, blocks, trim, motion, atoms, storybook). Also fixed render headers that said `--system=s2`. Figma: panel "Why props are data attributes in Milo" `16703:199675` in the build-up board `16699:198372`. Files: acom/STATUS.md, WORKLOG 29, packages/spec-dictionary/STATUS.md.
- **Build-up board** done earlier the same day: tree + seven contract sheets (section `16699:198372`).

### Earlier, December 2 (morning)

- **Date:** December 2, 2026 (Claude Code, Opus 5.5). Before that, December 1 and November 30.
- **Branch:** still `feat/plugin-doc-single-component`, about 30 commits behind `main`, many uncommitted paths. Nothing committed or pushed this session.
- **Servers:** Storybook on 6006 (background). The contract sync server (9410) was started and stopped again.

### Touched

- **Router marquee, Figma and motion** (`packages/dotcom/STATUS.md`, work log 22 to 26). `acom/RouterCard` 0.1.2 and `acom/MediaControl` 0.1.1 caught up with the code (label ellipsis; the code's pause glyph as `acom/Icon/Pause`). Motion tracks in the contract name tokens; `npm run figma:motion` writes Figma's keyframes from them; `npm run figma:evidence` re-reads the evidence and saves the video. 16 of 16 motion checks. Board: "Play me" on the stage `16660:214428`, motion parity section `16682:10127`.
- **Product lockup atom** (work log 27). `packages/dotcom/atoms/product-lockup/atom.json` and `scripts/own-atom.mjs`. S2A's product-lockup evidence re-extracted and its defs anatomy refreshed (`packages/components/STATUS.md`). The final design differs from S2A's component in three of four gaps; the design wins.
- **Paused on structure.** The owner finds the package layout and contract shapes confusing. Board section "Code map" `16683:11028` on "↳ Homepage rebuild" lays out today's state. Nothing renamed.

### Earlier sessions


- **Date:** December 1, 2026 (Claude Code). Before that, November 30 and November 19.
- **Branch:** still `feat/plugin-doc-single-component`, behind `main`, about 160 uncommitted paths. One commit made this session on it: `2fdb8aa1`, the 0.0.24 token release.
- **Pushed:** branch `release/s2a-tokens-0.0.24` (off `main`), opened as PR #230 and merged to `main` by the owner's instruction with the admin override (squash, `1ed9ca2e`). The publish to GitHub Packages ran after the owner approved it. Nothing else pushed.
- **Servers:** Storybook on 6006 (restarted December 1, background). The Milo harness is served on 6020 (`npm run serve:milo` in `packages/dotcom`); the router marquee fixture is served on 6011 (`npm run serve:blocks` in `packages/dotcom`). A script-driven Chrome window may still be open on live adobe.com. Storybook may still be running on 6006.

### Touched

- **New direction, from the owner's meeting with Mariah on November 24.** Rebuild the adobe.com homepage end to end on Milo from Spectrum 2 foundations: tokens, atoms, molecules, blocks, page. It's Milo-native (no Lit, no React), with React possible later for Forge. Contracts gain performance, layout (pointing at the existing grid contracts), motion and accessibility. It goes in a new package in this repo, kept apart from S2A. The plan is `docs/future-notes/homepage-from-spectrum2-plan.md`. No STATUS file changed, because no area's code was touched.
- **Step 0 done:** `packages/dotcom/breakdown.md`. Eight sections, 12 atoms (Spectrum 2 covers eight, three contracted) and seven molecules, all ours. Also on the board: frame `2692:4807` in the section "POC" (`2692:4806`), where all POC board work now goes.
- **Step 1 done:** the token layer in `packages/dotcom/tokens/` (theme and motion), built by `scripts/build-tokens.mjs` into `out/tokens.css`, with refusals, 8 tests and a browser check. Details in `packages/dotcom/STATUS.md`.
- **Tokens renamed to `--acom-*`** (owner). **Step 2 started:** action button and progress bar vendored and drafted in `packages/spectrum2`. Fixed a pipeline bug (a nested `var()` lost its parentheses in Milo CSS) and re-ran `tokens:map`. See the STATUS files of `packages/dotcom`, `packages/spectrum2` and `packages/spec-dictionary`.
- **Step 2, first two atoms done:** action button and progress bar curated, adobe.com overrides (media control, called "looks" until December 1, carousel arrow, marquee timer) built and checked against Milo in a browser, new Storybook section `adobe.com/Atoms`, plus Spectrum's own `Spectrum/ActionButton` and `Spectrum/ProgressBar` stories for side-by-side comparison. `out/tokens.css` now uses the Milo atoms' `--s2-*` names and stands alone. Gate unchanged (1 deliberate failure, 169 warnings); specs:test 86/86.
- **Figma plugin bridge replaced** (owner approved all four proposals). figma-console-mcp bumped 1.40.9 → 2.5.0 at the repo root. `apps/s2a-toolkit` now runs Southleft's Desktop Bridge as shipped (vendored by `npm run vendor:bridge`, shimmed by `src/upstream-bridge.ts`, its window in the header drawer), so all ~80 MCP commands, change events, console capture, Cloud pairing and Slides work, not just `figma_execute`. Fixed a "proxy: inconsistent get" crash the owner hit on first load. See `apps/s2a-toolkit/STATUS.md`.
- **Plugin accessibility** (owner: every plugin must be a11y, saved as a memory). New `src/tooltip.ts`: names and tooltips on hover and focus for every header and bridge control; contrast fixes (`--text-3`, `--green-text`, chips, the bridge window's palette); `lang` and `<title>`. axe: no violations on any tab or the bridge window. Toolkit tests 50/50.
- **S2 names win** (owner): use Spectrum 2's components and names; adobe.com names only for drift (four buckets), no renaming bridge. The REST API shows S2 / Web (`xHBWBBIe2eo5vwoCeNrC4Q`, 144 sets) is enabled in the redesign file; the redesign hero is hand-drawn frames bound to S2A tokens, not instances.
- **Block contracts, router marquee first** (owner: top to bottom). Draft `packages/dotcom/blocks/router-marquee/router-marquee.block.json` has these sections: pieces, layout (Will signs), motion (Milo for now, swappable), a11y (zero regression: 10 floor items, 7 gaps), perf (≤ Milo: JS 12,163 B, CSS 2,385 B gzipped), tokens to add, and drift (10). Rebuild only in the Figma copy "Home — Rebuild S2" `16612:28177`; originals stay untouched.
- **Router marquee in code.** `packages/dotcom/blocks/router-marquee/` on three Spectrum atoms, built and gated by `scripts/build-blocks.mjs` (tokens only, motion tokens only, under Milo's size: JS 6,498 B and CSS 2,104 B gzip against 12,163 and 2,385). `scripts/check-blocks-browser.mjs` holds all 10 accessibility floor items at 1440 and 390. The fixture uses the live homepage's five cards and real product icons. Story `adobe.com/Blocks/Router marquee` is written but has not been opened in Storybook.
- **Motion** (owner: use Ryan Smith's Motion Design System naming, start in the rebuild file). Figma collection "Motion" (83 variables) is in "s2a x s2 x forge x milo". Figma Motion was tried on a clone of the 1440 hero (stage `16612:201177`); `acom/MarqueeTimer` was rebuilt (`16612:202621`, 0.2.1) so its own fill carries the timer's motion. The motion eval, `scripts/check-motion.mjs`, holds Figma's keyframes, Figma's video and the running code to `motion.checks` in the contract: 16 of 16.
- **Motion tokens renamed in code and Figma** to the Motion Design System's tiers, with Milo's values kept and the `--acom-` prefix (owner). **On a real Milo page:** `packages/dotcom/milo/` runs ours (`acom-router-marquee`) and Milo's own block through Milo's loader; `npm run measure:milo` holds ours to equal or better. Live lab numbers are in the contract.
- **Live page checked.** adobe.com's hero is Milo's `router-marquee` on C2, six slides including a Cyber Monday promo.
- **App icons.** Spectrum 2 ships no product icons; the cards keep S2A's `AppIcon` around Adobe's `B_app_*` brand icons.
- **Tokens, Milo's complaint (December 1).** Checked the Milo engineer's points on MWPW-206973 against the repo and the main Figma file; all hold, and `content-inverse` is a real break in our own components. Nothing changed in Figma or the token source. Findings and the owner's decisions are in `packages/tokens/STATUS.md`; the review list is `docs/audits/component-token-tags-2026-12-01.md`. Router marquee: the Milo folder is trimmed and bundled (`packages/dotcom/STATUS.md`).
- **Tokens 0.0.24 released (December 1).** The owner chose the smallest thing Milo asked for: `css/core/` is the 0.0.21 files plus two patches (tablet query 768, dark eyebrow 64); `css/dev` stays the full system with `content-inverse` fixed. On `main`, published, tarball checksum verified. Milo has not taken it yet: its script still pins 0.0.21 and reads `css/dev`, and its `s2a-tokens.css` tablet block is still 1024 (the update script matches breakpoints, it does not move them). The owner posts the reply to the Milo engineer himself. Detail in `packages/tokens/STATUS.md`.
- **Figma, S2A / Foundations:** `content/inverse` restored, 190 variables tagged `COMPONENT TOKEN`. Library not published. The branch file "s2a x s2 x forge x milo" was cut before this and still has the old values and no tags; "update from main" in Figma would bring them in. Owner: keep working in that branch for now, never merge it back, move to a new file later.
- **Human go or no-go on drift (December 1).** Drift entries in a block contract can carry a `decision` (question, decider, recommendation, status). `npm run decisions` in `packages/dotcom` checks them and writes `blocks/<slug>/<slug>.decisions.md`. Router marquee has 10 waiting: 5 for Chip, 3 for Will, 2 for the owner. Detail in `packages/dotcom/STATUS.md`.
- **Mariah.** She asked on November 30 for a day to meet on the POC. The owner has a drafted reply offering Friday December 4 or early the next week, and naming the router marquee then the category router as the blocks. Whether it was sent is not known here.
- **Board comments.** Checked: nothing new from Mariah since November 18.
- **Router marquee, afternoon of December 1.** Details in `packages/dotcom/STATUS.md` (four entries dated 2026-12-01). In short: inner classes renamed `rm-` to `acom-rm-` after a stylesheet collision in Storybook; new `npm run check:storybook` (smoke check inside the full Storybook), `npm run fetch:media` (live adobe.com hero copy and videos, gitignored) and `npm run shoot:slides` (every slide at the four Figma hero sizes, into gitignored `packages/dotcom/test-assets/`); tile labels clamp with an ellipsis and a browser tooltip (owner go); tile height matched to the design (67px). Figma, branch file, Playground page: new section "Router marquee — code over design (2026-12-01)" `16646:204116`, copies of the four original heroes with code screenshots on top at 50%. Originals untouched.

## Pick up here

- **acom is built (2026-12-02).** `packages/dotcom` and `packages/spectrum2` are now `acom/` (read `acom/README.md`, then `acom/STATUS.md`). S2A is in maintenance in `packages/`. Contract ids for Spectrum 2 are `s2.<slug>`; tools still say `spectrum:<slug>`. The theming POC, toolkit-tokens and two unused plugins are in `archive/`. Board: "acom: where everything lives" `16683:11316` (first), and "Before" `16683:11028` (history). Nothing committed: git will see `packages/spectrum2` as deleted and `acom/` as new until it is staged together. Storybook was restarted on 6006.
- **A Milo engineer on 0.0.24 (2026-12-02):** he reviewed `css/dev` (+166/−31), not `css/core` (0.0.21 + two lines). Reply drafted in chat, not sent; owner to confirm heading-1 tightening at 1280 with design, say what surface/page/content-on/section-default are for, and decide on legal type tokens for core. Agreed to per-release notes. Details: `packages/tokens/STATUS.md`.
- **Derived acom contracts done (2026-12-02):** `acom/scripts/derive-contracts.mjs`, in `npm run build`; all 4 atoms and all 13 S2 contracts pass the golden schema after the `valueMap`→`values` fix in spec-dictionary (renders byte-identical). Figma "Before" map deleted. Router card and card row contracts done the same day (WORKLOG 28). Board for the build-up done: section `16699:198372` (tree + the seven contracts side by side). **Next in acom, waiting on the owner's yes:** a scorecard that runs constantly (nightly + PR): live Milo baseline vs our rebuild on lab LCP/CLS/INP/TBT, bytes, visual diff, axe, and the token-overhead claim the Milo engineer made (MWPW-206973; size so far: css/dev is +135 tokens, +4.6 KB gzip over css/core; runtime not yet measured). Milo itself has no perf budget, no visual regression and no lab vitals in CI; its field logging is LCP + CLS only. Then: re-derive product lockup on S2 tokens (it is still S2A's contract); owner to decide d-card-inline-padding.
- **Pre-existing reds, not from the move:** specs:test token-map (S2A token `--s2a-play-pause-button-size`); gate SCHEMA_LOCK (S2A `button.spec.json` now rebuilt); S2A `milo-blocks/product-lockup` render stale after today's contract rebuild; Storybook production build stops on an `@property` rule in Spectrum's tokens.
- **Then, if the owner still wants it:** the layout build-up, steps 2 to 4 (router card, card row with pause, marquee), each with its layout tokens in the contract and a board chapter.

### Earlier (December 1)


- **Where it stopped (December 1, end of day; model: Fable 5.2).** Going through the router marquee with the owner one row at a time (1920 done for the top-level pieces, 1440 started), using Figma section `16646:204116` (live Milo and the S2 rebuild for every slide at every width; refreshed after each fix; the owner deleted its top row of design copies). Detail in `packages/dotcom/STATUS.md`, newest entries.
  - **Figma: everything moved to the page "↳ Homepage rebuild" `16660:210055`** (branch file), told as four chapters; motion for all six slides in one 30.3s timeline, section `16660:214427` (a comment on it flags slide 5's four-line title pushing the button into the router cards); copy now pinned to the top, a contract snapshot card `16680:217717` and two motion comments beside it (work log 20); every hero body text on the Homepage rebuild page is now content/default (work log 21). Node ids below are unchanged.
  - **Figma sections for this review (now on "↳ Homepage rebuild"):** live Milo and S2 rebuild overlaid `16646:204116`; the S2 rebuild alone `16649:205067` (say "S2 rebuild" and "live Milo", never just "code"); design copies with each slide's background `16649:205092`. After any code change, reshoot (`npm run shoot:slides`) and re-import into both the overlay `[code]` layers and the code-only frames. Router cards follow the design, the first major flag (`d-router-card-size`).
  - **Keep the work log going:** `packages/dotcom/blocks/router-marquee/WORKLOG.md`. The owner wants every comparison, change and decision on this block written there as it happens, with who was off and when to revisit.
  - **Done today:** title font fixed with new token `--acom-display-font-family` (Spectrum 2 has no display face); story copy read from Milo as a visitor sees it (owner's rule: Milo decides what the copy says, not tokens or look); body paragraph gap 32px on desktop like Milo (owner's rule: where the design is silent, align with Milo); hero buttons get two thin overrides on Spectrum's button, `acom-cta` and `acom-cta-solid` (14/18 Adobe Clean, 24px padding, solid white), and an override's selector now names its Spectrum props so it wins. Every rule is in the contract's `decisions` list with a revisit note. All checks pass.
  - **Also done, late December 1:** pause control fixed (it was an oval, 38.4 x 40, with icons 60% too big; now 40 x 40 with the design's glyph size; work log entry 10). Naming: "S2 rebuild" and "live Milo" (entry 11). Milo's two fit rules built: pause control stacks above the router cards when the row does not fit, top gap tightens from 144 to 88 when copy meets the controls (entry 12, drift `d-controls-fit`). All checks pass; the 1440 frames in both Figma sections are refreshed. Committed as 4d22b677 (not pushed).
  - **Stacking is with Chip and Mariah:** six Figma comments on the 1440 overlay frames and a proposal section `16656:210041` (pause control stays on the row, type never jumps). Block option `stack` defaults to Milo's behavior until they answer; on the decisions sheet as `d-controls-fit` (Chip, Mariah; we recommend no-go on stacking). The owner tags them.
  - **Waiting on the owner:** should a long router card label wrap like Milo (cards grow to 94) or stay cut on one line (ours)? Also sending Chip the drafted source-of-truth question (design or live Milo; the owner's assumption is the design). Not sent by us. Also the token name: `--acom-display-font-family` was my pick over `--acom-font-family-display`.
  - **Next steps:** (1) make `shoot:milo` and `shoot:slides` land on the same video frame, since slides 2 and 3 compare near 40% for that reason only; (0) the design source of truth is now Home — A.com, page "Home — Final" (`fMKQndDRSNu4yTjDYyiQoN`, `8450:13352`); "Home — Original Design Specs" is outdated (work log 18): Figma copies, Figma rebuild and two code tokens updated; open: code card height 67.2 vs Matt's 68; (2) all three rows reviewed (1440, 1024, 375 on 2026-12-02, work log 17: reset button now 46 x 46 so phone cards are 46 like the design; live Milo's phone title has no tracking because of a missing token, `d-title-tracking-phone`, worth a note to the Milo team); 375 frames reshot and each 375 overlay frame has an untagged comment; (3) a story with the design's exact copy and five tiles, then pixel-compare design against code; (4) phone and tablet art in the story; (5) Milo's two fit rules are built (work log entry 12; `context/milo` is NOT behind, an earlier note was wrong); still open: does a long router card label wrap like Milo or stay cut, and what should six cards do at 1440 (design is silent).
  - **Known differences left at 1920:** tiles (ours 220 x 67 like the design; Milo 244 x 76, which also shifts every tile label; this is the source-of-truth question for Chip), pause control (40 ours and design, 42 Milo: its edge is outside the circle), Milo's 2px border on the white button (110 wide against our 106), button hover (Spectrum's, not Milo's). Asked and unanswered: add revisit notes to the seven older decision entries and a "Decided so far" section to the generated sheet.
- **First:** the owner was asked two things and has not answered. (1) Give the product lockup, app icon and router tile their own contracts, with the S2 proof on each; the app icon is marked "S2 as is", which looks wrong. (2) Add a story with the design's exact copy and five tiles and reshoot, so the Figma overlay compares like with like.
- Read the 1920 overlay: side padding 160 in code vs 64 in the design, eyebrow about 17px higher in code, buttons larger than the design's. Padding and the new 1024 tile question (`d-tile-tablet-layout`) wait on Will.
- Not checked: the redesign's eyebrow is white at 64% in dark; ours is full white.
- The fixture the accessibility, motion and Milo checks use still has placeholder copy and flat backgrounds. No pixel comparison against Figma yet.

- **Tokens: 0.0.24 is released; what is left is on other people** (model: Fable 5.2). The Milo engineer needs to bump Milo's script (package name, checksum `a111bfa5…d68f` in `packages/tokens/STATUS.md`, folder `css/core`) and change Milo's tablet block to 768. If he objects to the folder, the fallback is a second tarball with the frozen files at `css/dev`. On sync, this branch's `2fdb8aa1` and `main`'s squashed release hold the same token files under different commits: take `main`'s side. Before publishing the Figma library, check for layers bound to `content/inverse` since September. Then freeze Foundations and start the new Figma file; the `COMPONENT TOKEN` tags are the list of what not to carry over. corp-jira needs the GlobalProtect tunnel connected.
- **Router marquee decisions: take the sheet to Chip** (model: Fable 5.2). `packages/dotcom/blocks/router-marquee/router-marquee.decisions.md`. Record each answer on the drift entry in the contract (status, date, by) and rerun `npm run decisions`. Not built: a FigJam before-and-after for each diff on the POC board (`2692:4806`); measurements for the 1440, 1024 and 375 heroes (only 1920 is measured); the register of the 351 S2A bindings in the rebuild with their S2 match. Proposed, not approved and not done: swap `S2a_Icon_Chevron_Right` for `S2_Icon_UIChevron_Size300_N` inside ProductLockup — v2 (needs a version bump), and delete the eight hidden `[old]` layers in "Hero - S2 rebuild" (`16644:203381`). The second block after the marquee is the category router; which Milo block builds it is not confirmed.

- **Router marquee, Figma rebuild done for controls and cards** (model: Fable 5.2). In "Home — Rebuild S2" the CTAs are S2 Button instances; pause, router cards and timer are wrappers from the new section "acom — S2 wrappers" (`16612:198389`). Owner decisions: S2's label size wins; wrap for now. Contract: `packages/dotcom/blocks/router-marquee/router-marquee.block.json` (25 drift items, 10 with a decision pending).
- **Router marquee, next** (model: Fable 5.2). Detail in `packages/dotcom/STATUS.md`.
  1. **Atom CSS: per block or shared?** The Milo folder is now two files, trimmed (`check:milo-trim` proves nothing in use was cut): JS 7,818 B, CSS 5,017 B, together lighter than Milo's block, but the CSS alone is over Milo's 2,385 B because Milo keeps button styles in its global sheet. Owner decision. Then the Figma-to-code export for the Motion collection, and a word with Ryan about a license.
  2. **Not built:** field performance data (CrUX or RUM); promo slides; video slides in the browser check; Milo's "Next" arrow on narrow windows; tests for `build-blocks.mjs`; the next slide entering in the Figma motion stage.
  3. **Open the Storybook story** and fix whatever it shows.
  4. **Write-up on the POC board** (`2692:4806`) once the above settles.
  5. **Will's sign-off** on the layout section; whether Figma's "Extend collection" is available.

0. **Bridge live check, the rest.** Passed in a design file (see `apps/s2a-toolkit/STATUS.md`). FigJam passed (test sticky made and then deleted). Still to do: the 2.5.0 server (this session ran 1.40.9; restart Claude Code). Cursor still runs 1.46.0 until restarted.

1. **Step 0 open questions** (`packages/dotcom/STATUS.md`): which block renders Products on the live page; whether the navigation and footer are in scope (suggested: no); whether Spectrum 2's `card` can frame the media card and news item.
2. **Step 2, atoms:** link and typography (CSS-only, so the drafter needs `--modifier` support). Typography carries the marketing type scale. Then the owner's review of the action button and progress bar contracts (curated-draft).
4. **The cover.** It says "Leaning Forge", but the work is now a Milo proof first. Reword it.
5. **Measure kit into `evals/`.** It's the page's performance gate.
6. **Carried over:** F36, F3, F35. See `packages/spectrum2/STATUS.md` and `context/private/spectrum-theming/`, on this machine only.

## Update 2026-12-03 afternoon: branch, PR and live links

- Branch `acom/router-marquee` (from the old feature branch, merged with origin/main), pushed. Draft PR #232
  "acom: the homepage router marquee on Spectrum 2, end to end". Preview, once CI passes:
  `https://adobecom.github.io/consonant/pr-preview/pr-232/` (storybook/, contract-book/, authoring/, scorecard/).
- Merge fixes: package.json takes main's upgrades + acom deps, lockfile regenerated, spec-schema.ts on Zod 4,
  schema lock updated, token map regenerated. Storybook build fixed: generator tokenizes story chrome and
  drops one invalid @property in Spectrum's shipped tokens (minifier refused it); demo backdrops tracked
  in token-audit-exceptions.json.
- CI: preview + nightly scorecard now install acom/source/s2; scorecard fetches only context/milo
  (apps/figma-console-mcp is a stray gitlink on main since May). Authoring checks now fetch context/milo too:
  the token map's 'missing from Milo' list came out empty in CI and failed the map test (fixed, df950f72).
  CI rerunning; next risk is the Studio e2e/visual/perf suites (not run locally). Preview 404 until they pass.
- Left out of the commits: token-pipeline.png (stray), context/private (now gitignored).
- Video now 10:40 with a checker chapter (refusal, decision records, gates). The refusals were triggered on
  purpose and the files restored byte for byte.
- Open: the preview's hero story uses placeholder backgrounds (media is fetched locally, gitignored).
  `aem-psi-check` fails on the PR; it's an external AEM check, not ours. #168 left as is.

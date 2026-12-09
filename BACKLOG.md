# consonant-2 backlog

Ids start with C2. Kinds: fix, feature, polish, docs, idea, chore.
"ready" means it is clear enough to do without asking the owner, and it has
a "Done when" line under it. A model after the kind (sonnet, opus, fable,
haiku) picks who works it. How to use this list: `.backlog/MANUAL.md`.

Bigger plans live in the status file or a plan; this list is for the things
that come up along the way. The order of work to the March 5 readout is in
`docs/future-notes/acom-proof-plan.md` (phases P0 to P4, noted on each item).

## Now

- [ ] C2-15 idea: Designers using our blocks in Figma. Today the rebuilt components (WhatsNewCard, SectionHeading, TestimonialSlide, NewsItem) sit on the POC board file, unpublished; there are no block-level components, no Code Connect, no usage notes, and the redesign file draws its own frames. Decide: where the library lives and who publishes it, block or piece level, how a design change reaches the contract (and back), and which S2 library it builds on. Part of the March handoff. (Dec 8) [P4]
- [ ] C2-14 feature: Tech-debt ledger for what we find in Milo and Figma (not our own code): a report generated from every contract's drift entries (81 today, tagged inconsistently: milo, redesign, s2a-figma, both, 22 untagged), grouped by where the debt lives, with owner and how it gets addressed. Needs one consistent 'where' tag on drift first. Will raised it (Dec 8: 'so much is getting pushed as fast as possible'). Part of the March handoff. (Dec 8) [P4]
- [ ] C2-13 feature: One shared layout contract (grid) every block points to: container widths, side padding per breakpoint, columns and gutters, section spacing; aligned with Will's grid and signed by him. For now each block keeps its own layout section (router marquee, category router, What's New, rich-content all list per-width numbers, sign-off pending); those become checks against the shared one. No grid tokens today (Milo's 8.333% is a literal). (Dec 8) [news-*, carousel-slide-* and products-* tokens each carry 124 / 88 / 1480 today: fold them into the shared one] [P2]

- [ ] C2-18 feature: Full-page scroll measurement in the live run: one scroll top to bottom per load (style work, slow frames, all work), ours vs Milo's, real Chrome; 20 loads to look, 60 for a claim. Today scroll is lab-only, one block at a time. (Dec 9) [P1]
- [ ] C2-19 feature: Light and dark mode, proven. Milo's `.dark` class doesn't reach S2's switch (`color-scheme`), so inside a dark section our theme colors stay light; our dark blocks only look right because they use fixed white/black. Wire it, decide per block what stays fixed vs follows the theme (design call), then run a11y (axe + contrast) and overlays in both themes. Open question: per section only, or also follow the visitor's OS setting? (Dec 9) [P1]
- [ ] C2-22 feature: The other ~11 redesign pages (Chip: ~12 live: home, 4 PDPs, 2 hubs, 2 offers, 3 plans) by early January. First: inventory every block and authoring shape they use, what we already cover, what falls back to Milo, and what's new; then build in the same stages. Make sure it builds correctly, not just fast. (Dec 9) [P2]

- [ ] C2-27 feature: Safari and Firefox. Every check runs in Chrome only. Look pass first: all six blocks on the test pages in WebKit and Firefox at phone and desktop (does it draw, does it move, does anything overlap; scroll-driven animations, `:has()`, `light-dark()`), then fix or name what differs. A real iPhone check after. (Dec 9) [P1] [Dec 9: WebKit 26.5 done with `acom/scripts/check-browsers.mjs`: all six blocks draw, 353 pieces within 2 px of Chrome's at both widths, nothing hidden with motion on, every feature supported. Firefox 153 (Playwright's build) will not start on this Mac (macOS 27.2.1: its helper process is refused, in or out of the command sandbox). Left: Firefox by another route, a real iPhone, and an older Safari without scroll-driven animations.]
- [ ] C2-37 docs, ready: Inventory of the other ~11 redesign pages: every block and authoring shape each page uses, which we already cover, which fall back to Milo, which are new, and how many pages each new block is on. (Dec 9) [P2]
  Done when: a table per page in `docs/future-notes/redesign-page-inventory.md`, with a ranked build order; no code changed.

## Soon

- [ ] C2-4 docs: Authoring questions for Mariah, from `docs/future-notes/authoring-research.md`. (Dec 7)
- [ ] C2-16 idea: Real-user (field) data. Everything is lab today. Options, strongest first: an experiment serving ours to 5–10% of homepage visitors, measured by the real-user timing adobe.com already collects (rum.hlx.page); a lower-traffic page first; a full launch compared before and after (weakest). Ask Friday: can Milo's tooling swap a block's code for a share of visitors, and who decides (Chip, Mariah, Milo engineering). (Dec 9) [P4]
- [ ] C2-20 feature: Theme switching demo: swap the whole theme to something visibly different (like the Playful / Nickelodeon theme from the first FigJam test) with no block code changed, side by side with today's; rerun a11y and overlays on it. Proves a future redesign is a token change. (Dec 9) [P3]
- [ ] C2-23 docs: Catalog of the skills we built and used (rebuild-block and its stages, scorecard, handoff, backlog kit, ...): what each does, when it ran, on which blocks, so the method is visibly repeatable. (Dec 9) [P4]
- [ ] C2-24 feature: What this costs to make: tokens, dollars and hours per block and per stage, from the session logs. (Dec 9) [P3]
- [ ] C2-25 feature: Accuracy with and without contracts: build the same block both ways several times, measure how far each run drifts from the design and from each other (overlay diffs, a11y, budget), record the runs on video. Define how drift is measured first. (Dec 9) [P3]
- [ ] C2-28 feature: Fallback share per page: how much of each page our blocks draw and how much they hand back to Milo (by block instance and shape), as a number in the scorecard and on the board. (Dec 9) [P2]
- [ ] C2-29 feature: Long copy and other languages: a long-copy (German-length) story and a right-to-left story for every block, with overlap and clipping checks; today only the router marquee has right-to-left. (Dec 9) [P2]
- [ ] C2-30 feature: The gate without Matt's machine: `check:fast` and the headless checks as a required check on pull requests; decide where the 15-minute and real-Chrome runs live and who owns them after March 5. (Dec 9) [P4] [Dec 9: the CI scorecard is red on every run. Fixed: node count tracked, motion half 'not run'. Left: four timing lines fail on the shared runner at 5 loads (pass on the Mac); decide tracked-in-CI or more loads. Also: CI has no GOOGLE_API_KEY, so the real-visitor lines (Chrome UX Report, Lighthouse) never run.]
- [ ] C2-31 feature: Page-level contracts and a coverage check: a contract per page listing its blocks, and a check that every block on the page has a contract (the Workiva "ladder"). (Dec 9) [P3]
- [ ] C2-32 idea: Should the contract generate the block's code, as the Workiva reference does? Today it describes and checks hand-written code. Spike on one block, then an owner call. (Dec 9) [P3]
- [ ] C2-39 feature: Host the Milo test pages (acom/harness/milo, ours and Milo's, on Milo's loader) in the PR preview, so the board can link to each block running as Milo loads it, not only the Storybook story. (Dec 9) [P2]
- [ ] C2-33 feature: Release path into Milo: a version and changelog per block and token change, how it lands in Milo, and how a block is deprecated. Ask Milo engineering (no date set; Friday is Chip only). Includes the contribution model for downstream teams (Mariah, Dec 9): one place to contribute, team overrides stay in the team repo until a second team needs them. (Dec 9) [P4]
- [ ] C2-36 docs: Handoff doc set, after the Workiva reference: glossary, hard questions, onboarding, architecture, what's next. (Dec 9) [P4]
- [ ] C2-26 docs: Getting-started tutorial series (videos): from a block on the live page to a contract, a build and the checks. (Dec 9) [P4]

## Someday

- [ ] C2-9 polish: Section heading paragraph width: ours follows Milo's 680 for now; the design draws 791 (category router) and 736 (What's New). Ask Will/design for one value. (Dec 7)

- [ ] C2-10 idea: One token set on the page. When adobe.com moves to Spectrum 2, our tokens move into Milo's page stylesheet and Milo's s2a tokens (~3.3 KB) go; our shared sheet drops its 1.7 KB token section. Deciders: Mariah, Milo engineering. (Dec 7)

- [ ] C2-12 chore: Questions for Will (owner takes them): phone heading-to-paragraph gap 4 vs 8 (d-rc-phone-gap); two-line heading at 1024 (d-rc-heading-wrap-1024); section-heading paragraph width 680 / 791 / 736 (C2-9); plus d-wn-section-layout if design should set the gaps. (Dec 7) [P4]

## Done

- [x] C2-38 feature: Products in the design file: acom/ProductCard component, the section at four widths, the design-tool overlays and a motion recording (board 12.2 says not yet). Also for News: overlay pictures (design, ours at 50%, ours) and a motion recording on the board; 11.3 and 11.4 are text cards only. (Dec 9) [P1] Done Dec 9: acom/ProductCard 0.1.0, frames 619/624 within 1px of the code, overlay pictures and recordings for both blocks; found and fixed News titles hidden under reduced motion.
- [x] C2-34 chore: Products board chapter 12 on the Figma board (stage 6): how it's built, overlays, motion, speed, open calls. Needs the s2a-toolkit plugin open in the board file. (Dec 9, done Dec 9: chapter 12 at 16995:198181, 12.1 to 12.6; cover card and chapter 9's trade-offs note updated. The Figma rebuild of the card is still open.)
- [x] C2-17 feature, ready: Whole-page CSS tally on the live homepage with all six blocks ours: every stylesheet by owner (ours, Milo's, shared), ours vs Milo's, and what the page actually uses. Load timing doesn't show weight. (Dec 9, done Dec 9: 108.3 KB with ours vs 107.9 KB with Milo's on desktop, +0.4 KB; block files 15.1 vs 14.7 KB; FINDINGS 2026-12-09; ledger.mjs now swaps all six.)
- [x] C2-7 feature: Authoring board section, far right of the block work: how authors write tables, Sidekick, what each block asks of them, where Forge and tags fit. (Dec 7) (Done Dec 8: board chapter "Authoring" A.1–A.5 at x 39440, header 16949:199733.)
- [x] C2-3 fix: The test harness's Premiere cards show the Creative Cloud icon. (Dec 7) (Done Dec 8: live premiere-pro.svg copied into fixtures/icons; both test pages point at it.)
- [x] C2-2 feature: What's New board chapter on the Figma board (stage 6, `board-chapter` skill). Include a trade-offs panel for leadership: the shared sheet's 4.4 KB (what's in it, why), What's New's named byte exception, the homepage total (blocks 2.0 KB lighter, page 2.5 KB heavier, no measurable speed cost), and C2-10 (one token set later). (Dec 7) (Done Dec 8: chapter 9 on the board, 9.1 to 9.6; trade-offs panel in 9.5.)
- [x] C2-1 docs: What's New speed results entry in `acom/scorecard/FINDINGS.md`, newest first. (Dec 7) (Done Dec 7: two entries, the one-block run and the drop-ins.)
- [x] C2-11 idea: What's New section layout (d-wn-section-layout): keep Milo's sections (ask design/authors for spacing styles that give the design's gaps; widths are Milo's grid) or have our code set the design's widths and gaps. At 1440 cards are up to 4 px off; heading to featured 32 (design 64); three cards ~92 closer. Owner call. (Dec 7) (Decided Dec 7: keep Milo's sections; design picks the spacing styles, C2-12 q4.)
- [x] C2-6 fix, opus: Make the category router and What's New drop-ins: Milo's tables and block names unchanged, only the code inside swapped; rerun the live speed swap. [reverses owner decisions of 12-04 and d-wn-one-block] [in progress: swap works, tests pass; left: overlay/motion/story scripts, live swap; owner calls: budget, panel shift. WORKLOG 11] (Dec 7) (Done Dec 7: 4f91ee15; live swap: no measurable speed cost; section layout open as C2-11.)
- [x] C2-8 feature, opus: rich-content as our own drop-in block on Spectrum 2 (contract in acom/contracts, a Figma component), swapped for all 6 homepage uses; brings back the design's heading type. (Dec 7) (Done Dec 7: section heading ours, other shapes fall back to Milo; overlays 0 fail; acom/SectionHeading 0.1.0; live: no measurable speed cost. Open for Will: d-rc-phone-gap, d-rc-heading-wrap-1024, C2-9.)
- [x] C2-5 chore: Chevron stays an inline SVG; node check allows its 8 nodes (d-wn-nodes). (Dec 7, done Dec 7)

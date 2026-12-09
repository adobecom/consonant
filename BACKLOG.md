# consonant-2 backlog

Ids start with C2. Kinds: fix, feature, polish, docs, idea, chore.
"ready" means it is clear enough to do without asking the owner, and it has
a "Done when" line under it. A model after the kind (sonnet, opus, fable,
haiku) picks who works it. How to use this list: `.backlog/MANUAL.md`.

Bigger plans live in the status file or a plan; this list is for the things
that come up along the way.

## Now

- [ ] C2-15 idea: Designers using our blocks in Figma. Today the rebuilt components (WhatsNewCard, SectionHeading, TestimonialSlide, NewsItem) sit on the POC board file, unpublished; there are no block-level components, no Code Connect, no usage notes, and the redesign file draws its own frames. Decide: where the library lives and who publishes it, block or piece level, how a design change reaches the contract (and back), and which S2 library it builds on. Part of the March handoff. (Dec 8)
- [ ] C2-14 feature: Tech-debt ledger for what we find in Milo and Figma (not our own code): a report generated from every contract's drift entries (81 today, tagged inconsistently: milo, redesign, s2a-figma, both, 22 untagged), grouped by where the debt lives, with owner and how it gets addressed. Needs one consistent 'where' tag on drift first. Will raised it (Dec 8: 'so much is getting pushed as fast as possible'). Part of the March handoff. (Dec 8)
- [ ] C2-13 feature: One shared layout contract (grid) every block points to: container widths, side padding per breakpoint, columns and gutters, section spacing; aligned with Will's grid and signed by him. For now each block keeps its own layout section (router marquee, category router, What's New, rich-content all list per-width numbers, sign-off pending); those become checks against the shared one. No grid tokens today (Milo's 8.333% is a literal). (Dec 8)

## Soon

- [ ] C2-4 docs: Authoring questions for Mariah, from `docs/future-notes/authoring-research.md`. (Dec 7)

## Someday

- [ ] C2-9 polish: Section heading paragraph width: ours follows Milo's 680 for now; the design draws 791 (category router) and 736 (What's New). Ask Will/design for one value. (Dec 7)

- [ ] C2-10 idea: One token set on the page. When adobe.com moves to Spectrum 2, our tokens move into Milo's page stylesheet and Milo's s2a tokens (~3.3 KB) go; our shared sheet drops its 1.7 KB token section. Deciders: Mariah, Milo engineering. (Dec 7)

- [ ] C2-12 chore: Questions for Will (owner takes them): phone heading-to-paragraph gap 4 vs 8 (d-rc-phone-gap); two-line heading at 1024 (d-rc-heading-wrap-1024); section-heading paragraph width 680 / 791 / 736 (C2-9); plus d-wn-section-layout if design should set the gaps. (Dec 7)

## Done

- [x] C2-7 feature: Authoring board section, far right of the block work: how authors write tables, Sidekick, what each block asks of them, where Forge and tags fit. (Dec 7) (Done Dec 8: board chapter "Authoring" A.1–A.5 at x 39440, header 16949:199733.)
- [x] C2-3 fix: The test harness's Premiere cards show the Creative Cloud icon. (Dec 7) (Done Dec 8: live premiere-pro.svg copied into fixtures/icons; both test pages point at it.)
- [x] C2-2 feature: What's New board chapter on the Figma board (stage 6, `board-chapter` skill). Include a trade-offs panel for leadership: the shared sheet's 4.4 KB (what's in it, why), What's New's named byte exception, the homepage total (blocks 2.0 KB lighter, page 2.5 KB heavier, no measurable speed cost), and C2-10 (one token set later). (Dec 7) (Done Dec 8: chapter 9 on the board, 9.1 to 9.6; trade-offs panel in 9.5.)
- [x] C2-1 docs: What's New speed results entry in `acom/scorecard/FINDINGS.md`, newest first. (Dec 7) (Done Dec 7: two entries, the one-block run and the drop-ins.)
- [x] C2-11 idea: What's New section layout (d-wn-section-layout): keep Milo's sections (ask design/authors for spacing styles that give the design's gaps; widths are Milo's grid) or have our code set the design's widths and gaps. At 1440 cards are up to 4 px off; heading to featured 32 (design 64); three cards ~92 closer. Owner call. (Dec 7) (Decided Dec 7: keep Milo's sections; design picks the spacing styles, C2-12 q4.)
- [x] C2-6 fix, opus: Make the category router and What's New drop-ins: Milo's tables and block names unchanged, only the code inside swapped; rerun the live speed swap. [reverses owner decisions of 12-04 and d-wn-one-block] [in progress: swap works, tests pass; left: overlay/motion/story scripts, live swap; owner calls: budget, panel shift. WORKLOG 11] (Dec 7) (Done Dec 7: 4f91ee15; live swap: no measurable speed cost; section layout open as C2-11.)
- [x] C2-8 feature, opus: rich-content as our own drop-in block on Spectrum 2 (contract in acom/contracts, a Figma component), swapped for all 6 homepage uses; brings back the design's heading type. (Dec 7) (Done Dec 7: section heading ours, other shapes fall back to Milo; overlays 0 fail; acom/SectionHeading 0.1.0; live: no measurable speed cost. Open for Will: d-rc-phone-gap, d-rc-heading-wrap-1024, C2-9.)
- [x] C2-5 chore: Chevron stays an inline SVG; node check allows its 8 nodes (d-wn-nodes). (Dec 7, done Dec 7)

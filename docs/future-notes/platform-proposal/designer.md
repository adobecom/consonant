# Persona: the Consonant (C2) product and visual designer

Read from the repo on 2026-12-18. Roles only, no names.
Tags: **[E]** evidenced in a named file. **[I]** inferred from that evidence.

## TL;DR

- 63 design decisions are logged across the block contracts. 49 still wait on someone. 40 of those 49 wait on design or leadership. Design has answered 1 of 35 questions asked of it. [E]
- Most of those questions are layout and spacing numbers per breakpoint (18 of 40). Next come Spectrum 2 look changes (7), type (5) and color (4). [E, our grouping]
- About a quarter of the questions exist because the design disagrees with itself: across breakpoints, across file versions, or in scaled frames. They are not design against code. [E]
- Designers would love proof that the build matches their frames within 1px, a Figma rebuild of each piece, and the rule "Figma is the target, fix the code." [I]
- They would push back on Spectrum 2 changing the look, on Milo's numbers winning when the design is silent or unclear, and on 40 questions written in pixels and stored in git. [I]

---

## 1. Who they are and how they work today

**The people.** [E]
- A **design lead** owns the grid and layout. Every block contract has a layout section that stays unsigned until the design lead signs it (`memory: project_block_contract_sections`; `docs/future-notes/acom-proof-plan.md` gap 12).
- **Page designers** own page families. One example is "the Plans designer" for the plans and pricing pages (`acom/contracts/acom/pricing/WORKLOG.md` §1, §14).
- Contracts also name a generic "design team" as a decider (15 open decisions say only `design`).
- **Leadership** (the manager and design-system leadership) decides where Spectrum 2 would change the brand's look (6 open decisions).

**The tools and files.** [E]
- They draw in Figma, in team files: Home, Product, Plans, Offer and Hub (A.com). These files are treated as **read only** by this project (`memory: feedback_design_files_read_only`).
- The homepage has two design sources: "Original Design Specs" and "Home — Final". The contract had to write down which one wins (`d-design-source`, router-marquee defs).
- Pages are designed one frame per breakpoint: 375, 768 or 1024, 1280 or 1440, 1920, and sometimes 2560. Text styles switch per breakpoint mode (`rich-content/WORKLOG.md` §6; `pricing/WORKLOG.md`).
- Designs change after A/B tests and in monthly passes. Plans pages are named "Post-Test Updates", "December 2026 Updates" and "Updates 11/12/26" (`memory: reference_redesign_pages`). The tabs inactive color has a January spec (48%) and a newer one (64%) (`d-tabs-unselected`).

**Handoff to Milo today.** [E]
- Milo has no Storybook. Engineers use the Kitchen Sink. Each block page links a "Tech spec" (a Figma dev-mode file) and an "At-a-glance" fragment (`memory: reference_milo_kitchen_sink`).
- The redesign Figma sits on S2A components and tokens. Milo's code never used S2A components (`docs/audits/forge-s2-milo-s2a-audit-2026-11-03.md` §6).
- In the 1920 homepage rebuild, 351 of 412 variable bindings outside Spectrum's own components still point at S2A (`d-token-bindings`).
- The redesign barely uses the Spectrum 2 Figma library: one deprecated action button and one iOS button on 2026-11-30 (`memory: reference_s2_figma_libraries`).
- The design lead said "so much is getting pushed as fast as possible" (Dec 8). That remark led to the tech-debt ledger idea (`BACKLOG.md` C2-14).

## 2. What they need

| Need | Evidence | Status in acom |
|---|---|---|
| **Fidelity**: the live page looks like the frame | Overlay checks hold every piece within 1px or name the difference. Example: Pricing had 184 matches, 34 known, 0 fails (`BACKLOG.md` C2-22). | Strong [E] |
| **Their decisions respected** | "The final design wins where it speaks; live Milo where it is silent" (`acom/README.md` Rules). | Stated rule [E]. Its effect is mixed (see §3) [I]. |
| **Speed of change** | "A redesign is a token change" is a claim with no picture yet (proof plan gap 4, C2-20). | Not shown [E] |
| **Tokens and theming** | Light and dark are not wired. Dark blocks use fixed white and black. Which parts follow the theme is "a design call" (C2-19). | Open [E] |
| **Motion** | The Figma "Motion" collection exists. `check:motion` compares the Figma file, its video and the code. The motion rule is transform and opacity only. That rule turned Milo's corner grow into a question for design (`d-wn-corner-grow`). | Partly [E] |
| **Seeing work live** | PR previews, Storybook stories for every built piece, a Milo harness, and board chapters with overlay pictures and motion recordings (`acom/STATUS.md`, C2-38). | Strong for engineers [E]. The designer's entry point is the board [I]. |
| **Not being blocked, and not blocking** | 49 decisions pending. Questions for the design lead (C2-12) have been logged at P4 since Dec 7. | Weak [E] |
| **Using the built pieces in Figma** | The rebuilt components (WhatsNewCard, SectionHeading, TestimonialSlide, NewsItem, ProductCard) are unpublished, on a board file. There is no Code Connect and no usage notes (C2-15). | Missing [E] |

## 3. Pain points, with evidence

### 3a. The pending design decisions

Source: every `drift[].decision` in `acom/contracts/acom/*/*.defs.json`. Read with a script on 2026-12-18. First-seen dates come from `git log -S` on each id.

**Totals.** [E]
- 144 differences logged. 63 carry a decision. 14 answered, 49 pending.
- Who answered: the owner answered 13. The design lead answered 1 (`d-rc-body-width`, Dec 7). The generic "design" decider answered 0 of 15. Leadership answered 0 of 6.
- The count is growing: 33 waiting on Dec 9 (proof plan), 35 on Dec 10 (C2-43), 49 today.

**Pending, by decider.**

| Decider (role) | Pending |
|---|---|
| Design lead (named, or "design (lead)") | 19 |
| "design" (no person named) | 15 |
| Leadership (Spectrum 2 look changes) | 6 |
| Owner (engineering and scope) | 7 |
| Owner or design | 1 |
| Content authors | 1 |
| **Total** | **49** |

**The 40 pending that wait on design or leadership, by kind.** The grouping is ours.

| Kind | Count | Examples |
|---|---|---|
| Layout, spacing, widths, grid per breakpoint | 18 | side and top padding (`d-padding`); hero copy spacing; tablet tile layout at 1024; the phone margin, 8 vs 24; columns at 1280 (`d-pb-1280-columns`); the 1920 frame (`d-pb-1920-frame`); which grid the slides follow (`d-sp-width`); "three raw layout numbers… are these intended?" (`d-layout-literals`) |
| Spectrum 2 changes the look (take Spectrum's, or keep the redesign's?) | 7 | white button at 85% (`d-s2-white-fill`); pause shape, circle or rounded square; progress bar color, red or neutral; heavier chevron; button label size; radius 12 vs Spectrum's 16 (`d-mc-radius`); the pill around radios (`d-tabs-radio-pill`) |
| Type size or style per breakpoint | 5 | phone eyebrow, label vs eyebrow; phone quote size; display type on tabs; tablet tab size, 20 vs 18; a heading wrap at 1024 |
| Color and tone | 4 | eyebrow and paragraph shading in dark sections; one tone for light; the tab underline token; inactive tab 64% vs 48% |
| Behavior the design does not draw | 2 | hover zoom (`d-wn-hover`); corner grow on scroll (`d-wn-corner-grow`). `d-controls-fit` (what happens when six cards do not fit) is a third, counted under layout. |
| File leftovers and content | 3 | an older "Hero" frame (`d-pc-hero-frame`); a hidden Buttons row; the add-on price |
| Icon size | 1 | arrow 24 vs 32 (`d-pc-arrow-icon`) |

**About 10 of the 40 exist because the design disagrees with itself.** [E] Examples:
- the 1920 description is 567 wide but 467 at 1440 and 1024;
- the gap differs from one section heading to the next;
- 48% in the January spec, 64% in the newer one;
- a 2560 frame is used for 1920;
- the 1024 heading may be a wrap from a scaled frame, or may be intended.

**How long they have been open,** as of 2026-12-18. [E]

| Age | Pending (design and leadership) | Which |
|---|---|---|
| 14 days or more (since Dec 3) | 10 | the router marquee: layout (4), every leadership question on Spectrum 2's look (5), controls fit |
| 7 to 13 days | 18 | rich-content, What's New, News, Social Proof, Products, merch card |
| Under 7 days | 12 | Pricing (sent to the Plans designer Dec 15), tabs (6), product-page headings (3), hero copy spacing |

The pattern is clear. Every block adds 2 to 8 questions. Answers come back at about one per two weeks from design. [E]

### 3b. Design-file problems found while building

These are not decisions. They are file hygiene that makes the frames unreliable as a spec. [E]
- **Scaled frames.** The md product heading is drawn at ×0.98. Phone category cards are scaled and unstyled, partly in retired `Desktop/*` styles. The Scale tool turns text into literal numbers and breaks the link to tokens (`rich-content/WORKLOG.md` §6; `category-router/WORKLOG.md`; `memory: feedback_figma_scale_tool_detaches_tokens`).
- **Mixed or retired type styles.** At 1024 the cards use older `s2c/typography/*` styles: the card description is 14px there and 16px at every other width. `Desktop/Label` is still in use (typography defs).
- **Primitives and literals bound in Figma.** CTA text, outline and pause bind `S2AC/Palette/*`. The CTA radius is a literal 75 (`d-primitives`, `d-cta-radius`, `d-cta-fill-token`).
- **Component bugs.** ProductLockup v2 knockout: the Label property is not wired, so setting it does nothing on dark cards (`d-lockup-label-unwired`).
- **Missing components or variants.** There is no Figma component for the router card row. CategoryCard has no tablet variant (`d-row-no-figma`, `d-cc-figma-breakpoint`).
- **A contrast failure in the older frames.** Body text used content/body-strong, which is #131313 in dark mode, on a dark hero (`d-design-source`).
- **Figma wraps text differently from Chrome.** Some cards are 20px taller in Figma (`d-wnc-figma-wrap`).
- **The grid is not one shared contract.** Each block repeats the same margins: 1480 / 1192 / 848 with 220 / 124 / 88. There are no grid tokens. Milo's 8.333% is a literal (C2-13).

### 3c. Friction in the process [I]
- Questions arrive as markdown sheets in git (`*.decisions.md`), in pixel terms ("261 or 350?"). The design lead got board cards with frame links for 3 of them (HANDOFF Dec 8). The other 37 have no designer-facing view.
- 15 questions name no real person (C2-43). They go nowhere by default.
- Defaults move ahead without design. When design has not answered, the build ships Milo's or Spectrum's value and labels it KNOWN. Designers may first see the outcome as a decision taken for them.

## 4. How they would react to acom

**What they would love.** [I, grounded in E]
- **"Figma is the target, fix the code."** It is a written rule (AGENTS.md, README). Their files are never edited.
- **Overlays at every width.** The checks found real build bugs, for example the 1920 router card at 244 wide instead of 220 (C2-56). Pictures and motion recordings are on the board.
- **A Figma rebuild of every piece,** within 1px of the code (acom/NewsItem 0.1.1, acom/ProductCard 0.1.0). The code finally agrees with a Figma component.
- **Board chapters** in their own medium, with "open decisions" as a sub-chapter.
- **Catching their file problems,** written up as fixable items, not blame: scaled frames, the contrast bug, the unwired label.
- **Motion checked against their Figma video.**
- **A theme swap with no code change** (C2-20), once it is shown.

**What they would resist.** [I]
- **Spectrum 2 changing the brand look**: 85% white buttons, a square pause, a neutral timer, a heavier chevron, radius 16 not 12. The recommendation already leans "keep the redesign" on 4 of the 5 leadership questions. That shows the team expects the pushback.
- **Milo winning by default** where the design is silent or unclear. Several recommendations keep Milo's numbers over the frame: columns at 1280, the 1920 frame, a phone margin of 24 not 8, the measure.
- **"Transform and opacity only"** for motion. A performance rule that removes effects they may want (the corner grow).
- **"S2 names win."** It means renaming and swapping components across their files. The owner plans to do the swap programmatically (`memory: project_s2_names_win`). Designers may still see a lot of changed layers.
- **A parallel Figma file.** The rebuilds live in the project's own file, not the team library. It can look like a fork of their work.
- **The volume.** 40 open questions, most of them about numbers, can feel like an audit of their files.

## 5. What a proposal must show designers

1. **One decision queue in their medium.** It should sit in Figma or the board, not git. Each item shows the frames side by side, the question, a recommendation and a one-click answer. A real person is named per item. Today: 49 pending, 1 answered by design.
2. **One grid, signed once by the design lead** (C2-13). That one sign-off would clear most of the 18 layout questions in bulk, instead of block by block.
3. **The Spectrum 2 look questions settled at the brand level,** not per block. Show each one as a before and after, with the cost of keeping the redesign (a thin `--acom-*` override).
4. **A published library they can drag from:** the rebuilt pieces, built on S2 / Web, with Code Connect (C2-15). Plus the plan for moving the S2A bindings (the 351) over.
5. **A design change reaching the live page,** shown end to end: change a token or variable, see the overlay update, see the page update. That is the "speed of change" proof (C2-20).
6. **File-hygiene guardrails they can run themselves:** flag scaled frames, retired styles, primitives and unwired properties before handoff. Show the list found so far as the reason.
7. **What they no longer have to do:** redlines, chasing engineers on spacing, re-checking each breakpoint by eye.
8. **Light and dark per section** (C2-19), with the design calls listed.

## 6. Open questions

- Who exactly is "design" for the 15 unnamed decisions? Is there a design owner per page family beyond the Plans designer? [no evidence]
- Has the design lead seen the decisions sheets, or only the 3 board cards? [HANDOFF suggests only the cards]
- Do designers want the rebuilt pieces in their library, or do they see them as the project's? (C2-15 is still undecided.)
- Will leadership take the Spectrum 2 look trade-offs together or one at a time? None of the 6 has been answered in 15 days.
- How do designers want scaled or contradictory frames reported, given their files are read only to us? Comments, a list, or a call?
- Which frame is the source of truth when a design is changed after an A/B test (Plans "Post-Test Updates")?
- Would designers accept "Milo's value when the design is silent" as a standing rule, so it needs no per-item question?
- Is the Figma Motion collection something designers will author in, or only the project?

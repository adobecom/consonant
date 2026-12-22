# acom proof plan: from "the homepage works" to "the system holds"

Written 2026-12-09 (owner: Matt Huntsberry). The order of work from today to the leadership readout
on 2027-03-05. The backlog (`BACKLOG.md`, ids C2-n) holds the items; this file holds the order and
the reason. Update it when a phase closes or the order changes.

## Where we are (2026-12-09)

- Six homepage blocks rebuilt on Spectrum 2 inside Milo, as drop-ins: router marquee, category
  router, What's New, Social Proof, News, Products (plus rich-content's headings and dark hero).
- Proven, in the lab: within 1 px of the design or a named reason at four widths; motion matches
  Milo's; each block at or under Milo's file size; all six on the live homepage, 60 loads per width:
  no measurable speed cost.
- 22 checks pass (`npm run check:all` in `acom/`). 110 differences written down; 33 wait on a person
  (design 11, Will 9, owner 6, Chip 5, others 2).
- Products and News are finished on the board and committed (`83287994`).
- For Milo engineers (Dec 9): five videos with transcripts (`acom/docs/videos/`), a build-a-block
  page (`acom/docs/build-a-block.md`), and a local Milo branch laid out by
  `acom/scripts/export-to-milo.mjs` (not pushed). One walkthrough held; a second is planned.
- **Phase 2 waits on a decision.** Before another page is started, Chip is asked on Dec 11 how far
  the proof should go: stop and package, one more page to measure reuse, or a Milo PR with a live
  measurement. Phase 1 carries on meanwhile.

## What is not proven (the gaps this plan closes)

| # | Gap | Why it matters | Items |
|---|---|---|---|
| 1 | Chrome and Safari's engine only | Safari's engine is clean on all six (Dec 9); a real iPhone, an older Safari and Firefox are not checked | C2-27 |
| 2 | Load timing only | Lower blocks barely move load numbers; weight and scrolling are unmeasured on the full page | C2-17, C2-18 |
| 3 | Light and dark not wired | Milo's `.dark` doesn't reach S2's switch; dark blocks use fixed colors | C2-19 |
| 4 | Theme swap never shown | "A redesign is a token change" is a claim without a picture | C2-20 |
| 5 | One page | Other pages use other shapes of the same blocks, and blocks we haven't built | C2-37, C2-22, C2-28 |
| 6 | English, left to right | 30+ locales; long copy and right-to-left untested beyond the router marquee | C2-29 |
| 7 | Lab, not field | No real-user data | C2-16 |
| 8 | Contracts check, they don't generate | The Workiva reference generates code from the contract; determinism comes from generating | C2-25, C2-32 |
| 9 | No page-level coverage | Nothing checks that every block on a page has a contract | C2-31 |
| 10 | Runs only on one machine | The gate doesn't block a merge; live runs need a screen | C2-30 |
| 11 | No release path | No version, changelog or deprecation for a change going into Milo | C2-33 |
| 12 | Layout is per block | Three copies of the same margins; no shared grid signed by Will | C2-13 |
| 13 | The method isn't packaged | Skills, cost, tutorials, handoff docs | C2-23, C2-24, C2-26, C2-36 |
| 14 | Designers can't use it | No published library, no Code Connect | C2-15 |
| 15 | Decisions pile up | 33 open calls; no ledger of the debt found in Milo and Figma | C2-12, C2-14 |

## The phases

Dates are targets; the holidays (Dec 24 to Jan 1) are assumed half speed.

### Phase 0: close the homepage (by Fri Dec 11, the 1:1 with Chip)
1. Products board chapter 12 (C2-34) and the Figma rebuild of the card (C2-38). Done Dec 9.
2. Commit the Products work. Done Dec 9.
3. Friday asks: who decides whether adobe.com adopts this, what "handed off" means, and how far
   the proof should go. Then: a field experiment (C2-16), who runs the gate after March 5 (C2-30),
   how a change reaches Milo (C2-33).

### Phase 1: does the homepage hold up? (Dec 9 to Dec 18)
The cheap, high-risk checks first: each could change what "works" means.
1. Whole-page CSS tally (C2-17). Done Dec 9: +0.4 KB of 108 KB with all six ours; holds.
2. Safari and Firefox look pass on all six blocks (C2-27). Dec 9: Safari's engine (WebKit 26.5)
   clean on all six; Firefox's build won't start on this Mac; a real iPhone and an older Safari
   are still to do.
3. Live full-page scroll (C2-18). Half a day plus a 2-hour run.
4. Light and dark wired and proven (C2-19). One day, plus design's call on fixed colors.

**Gate:** nothing in 1 to 4 breaks the claim, or the claim is rewritten.

### Phase 2: reach (Dec 14 to Jan 9; on hold until Friday's answer)
1. Inventory the other ~11 pages (C2-37): blocks, shapes, what we cover, what falls back.
2. Shared grid contract first (C2-13): every new block points at it instead of a fourth copy.
3. Build in page order by reuse (C2-22): pages our blocks already reach first; new blocks by how
   many pages use them.
4. Track the share of each page that is ours vs falls back to Milo (C2-28).
5. Long copy and right-to-left stories for every block (C2-29).

**Gate:** each page passes the same stages as the homepage; the fallback share is a number on the board.

### Phase 3: the system, not the page (Jan 5 to Jan 30)
1. Theme-swap demo (C2-20), after C2-19.
2. With and without contracts (C2-25): define drift, fix the baseline, 3 to 5 runs each, video.
3. Cost per block and stage (C2-24), from the session logs.
4. Page-level contracts and a coverage check (C2-31).
5. Decide: does the contract generate block code (C2-32)? A spike on one block, then an owner call.

### Phase 4: hand it over (Feb 1 to Mar 5)
1. The gate in CI (C2-30) and the release path into Milo (C2-33).
2. Debt ledger (C2-14) and the open decisions closed or handed to their owners (C2-12).
3. Designers' side: where the library lives (C2-15).
4. The package: skills catalog (C2-23), tutorial series (C2-26), handoff doc set (C2-36).
5. Field data (C2-16), if Friday's ask gets a yes; otherwise it is a recommendation in the readout.
6. The readout (March 5).

## How this feeds the readout

| Readout section | Evidence from |
|---|---|
| 1. Where the source of truth lives | contracts, C2-31, C2-32, C2-15 |
| 2. Shape and reach | Phase 1 and 2: six blocks, then ~12 pages, with the fallback share |
| 3. Adoption, governance, order of work | C2-14, C2-12, C2-13, C2-30, C2-33 |
| 4. What it takes to run | C2-24, C2-25, C2-23, C2-26, C2-16 |

## Rules for this plan
- A phase's gate is a number or a picture, not a feeling.
- Speed wording stays "no measurable speed cost".
- Nothing is committed, pushed or sent without the owner's word.
- A gap we choose not to close goes in the readout as a named risk, not left out.

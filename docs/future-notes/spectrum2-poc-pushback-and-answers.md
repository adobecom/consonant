# Spectrum 2 homepage POC: the pushback to expect, and our answers

Draft, 2026-12-03. Written from the owner's talk-through. Not sent. For Chip and Mariah first.

## TL;DR

- What we can say today: one real block, the homepage hero, rebuilt on Spectrum 2, shows **no
  measurable speed cost in lab tests** against Milo's own block. It builds 62% fewer page elements
  and scores 100 for accessibility against 94.
- What we can't say: that it is faster, that it is proven with real visitors, or that it fixes the
  homepage's slow phone score.
- Two asks come out of this: **access to run real-visitor numbers ourselves** (Chip), and **room to
  build the full homepage** as the real proof of concept.
- Four things in our block are not at parity with Milo's yet. They are listed below so we raise
  them before anyone else does.

## What we claim, in the words to use

| Say | Don't say |
|---|---|
| "No measurable speed cost in lab tests, phone and desktop." | "Faster", "proven", "no performance hit" without "in lab tests". |
| "We measured the full S2A token set in current Milo and saw no effect on speed or pixels." | "We disproved" anyone's claim (MWPW-206973). |
| "The download is bigger today, and here is why." | Nothing. Say it first. |
| "One block. The hard ones are ahead." | "The method is proven." |

## The pushback, one by one

### 1. "Lab numbers aren't visitors."

- **True.** Every number is 15 to 20 loads on one laptop with a simulated phone. The tests can't
  see a gap smaller than about 10%.
- **Our answer:** agreed, and that is the ask. We want to run real-visitor numbers ourselves, so
  decisions rest on data.
- **Ask for Chip:** the access listed in `acom/scorecard/MEASUREMENT.md` (Milo's real-visitor
  monitoring for the homepage), and a way to show a rebuilt block or page to a small share of real
  visits. Until then, every claim carries "in lab tests".

### 2. "The homepage's phone problem isn't the hero."

- **True, and our data shows it.** Real phones take 3.5 s to show main content. Both heroes are on
  screen in under a second in the live test.
- **Our answer:** that is why the next step is the whole page. One block can't rate a page.
- **Careful:** the one change that beat the noise, a "fetch this first" hint for the hero picture,
  needs no Spectrum 2. Don't present it as a Spectrum 2 benefit. It is a finding we hand to
  platform (`docs/future-notes/hero-image-preload-proposal.md`).

### 3. "Who keeps a second block in sync with Milo's?"

- **The fact:** Milo's block gained merchandising, promotion and loading changes in seven weeks,
  and we ported each one by hand.
- **Our answer (proposed future state, not agreed with anyone yet):** the design system team, or
  Forge, owns everything design system: contracts, tokens, components and blocks. Platform owns
  the platform: loader, page head, personalization, analytics plumbing. One block, one owner; not
  two blocks kept in step.
- **Open:** which of the two teams, and whether platform agrees to the split.

### 4. "It doesn't use Milo's plumbing."

Checked against Milo's current block on 2026-12-03. Ours does not yet do these:

| Milo's block does | Ours today |
|---|---|
| Sends a "slide seen" analytics event for each slide, marked user or automatic | Not sent |
| Builds tracking labels through Milo's label helper (normalized across languages) | Uses the first 20 characters of the label as written |
| Names tracking `rm-…` | Names it `acom-rm-…`, so reports would split |
| Adds the personalization (MEP) tag to slide tracking, and the MEP preview event | Neither |
| Hides free-trial buttons where a country's rule requires it (Korea) | Not done |
| Rewrites icon addresses for federated content | Not done; uses the address as authored |
| Reads its labels in the page's language from Milo | Takes translated labels only if the page passes them in |

- **Why:** our build refuses imports, so the block can't call Milo's helpers. That was a choice to
  keep the block self-contained while proving the method.
- **How we get ahead of it:** let the Milo build of the block receive those helpers from Milo, and
  add each row above as a check that fails until it matches. None looks large, but it is not
  scoped yet. Until it is done, say "not at parity on analytics and regional rules" plainly.

### 5. "Bundling styles into every block doesn't scale."

- **The fact:** our block's file is 5.5 KB of styles. Only 2.2 KB is the block's own; the rest is
  the button, pause control, timer and lockup it carries. Milo's block is 2.5 KB because its
  button styles come from Milo's site-wide stylesheet.
- **Our answer:** do what we already do for tokens. Tokens ship once, in a shared sheet
  (`acom/milo/tokens.css`), trimmed to what is used. Ship the shared parts the same way: one sheet
  of Spectrum 2 parts, trimmed to the ones the page uses, and each block ships only its own styles.
- **Measured as an experiment (2026-12-03, not shipped):** with the shared parts split out, the
  block's own styles are 2.4 KB against Milo's 2.5 KB, and the shared sheet is 3.6 KB. Linked in
  the page head, the page is pixel-identical and nothing shifts. Requested by the block's script
  instead, the block paints unstyled and jumps, so the head is the only place it works.
- **The honest cost:** on a page with one block it is slightly more to download, and one more
  request. The saving starts with the second block that shares the parts.
- **Built (2026-12-03):** the build now writes the shared sheet on three tiers (Spectrum's primitives
  and semantics, our semantic layer, the shared parts) and refuses any token defined twice. Checks
  unchanged: pixels, layout shift, accessibility, motion. It still needs the head link to ship.
- **Platform's call, and the ask:** a Spectrum 2 sheet in the page head, as its own file or as part
  of Milo's site-wide stylesheet.

### 6. "Where are Milo's tests?"

- **Our answer (proposed split):** unit tests for components and blocks belong to the design
  system team, in Milo's format. End-to-end tests of the platform belong to platform.
- **Today:** our checks run in our repo only. Not checked against Milo's contribution rules yet.

### 7. "The scorecard is red."

Against Milo's current block:

- **Download:** with the shared layer built (2026-12-03), the block's own files are 16.4 KB against
  Milo's 16.2 KB, like for like. Before, as one file, 19.4 KB. The shared Spectrum 2 sheet is 3.5 KB
  more, loaded once for every acom block; Milo's equivalent is its site-wide stylesheet, which the
  page loads either way.
- **Styling and layout work:** still slower, 51 ms against 45 ms on a simulated phone, after a
  fix on 2026-12-03 that took it down from 60 ms (our buttons named fonts adobe.com never loads).
  Total main-thread work now passes. What is left is not yet traced to one cause.
- **Until 2026-12-03** we compared against a copy of Milo's block from October 13. It is now
  Milo's current code. Say this ourselves.

### 8. "What does the Spectrum team think?"

- The owner met with Garth on the Spectrum team. He raised no objection to trimming and
  overriding their styles. That is a conversation, not a written sign-off. Mariah stays on all
  Spectrum team communication.

### 9. "The hard parts are ahead."

- **True.** One block is done. Scroll-driven motion and carousels are harder, and navigation and
  footer are outside this work.
- **Our answer:** this is why the POC has to grow to the full homepage. Milo won't take this on
  the strength of one block.

### 10. "Who owns this after Matt? It was built fast with an agent."

- **Our answer:** the same way as every engagement: teach up. Videos, written skills, and the
  agent layer that does the repeatable work, so one to three people can run it.
- **The evidence, stated carefully:** the block's code went from nothing to measured against live
  adobe.com between November 30 and December 3, by one person. Much of that time went to
  performance testing, more than a normal block would need. It leaned on the contract pipeline,
  which has been built since September. So "one block in about a week, on infrastructure that
  already existed" is accurate. "The whole thing took a week" is not.
- **Reviewers will still ask** who can explain the code line by line. Be ready to walk it.

## Parked on purpose

- The thirteen open design decisions (button style, layout sign-off and others). The owner expects
  the pushback above to come first.

## Where the evidence lives

- Numbers and corrections: `acom/scorecard/FINDINGS.md`.
- Who measures adobe.com and what access we lack: `acom/scorecard/MEASUREMENT.md`.
- The block's work log: `acom/contracts/acom/router-marquee/WORKLOG.md`.
- The board: "Start here" and chapter 7, "Where we go next: the full homepage".

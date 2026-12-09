# The story board: plan for the rework (2026-11-03)

Why: the Forge x S2 x Milo Audit page grew by accretion. Four tall sections
side by side, each in a different register (explainer, two deep comparisons,
a fourteen-band audit). The audit section in particular is dense and hard to
read. The owner asked for one polished story, with examples, snippets and
pictures, that tells the whole thing from Mariah's Forge presentation to the
decisions.

Goal, in the owner's words: create contracts from Spectrum 2, reskin them with
what adobe.com needs, and generate the code Milo builds with atomically.
Open question kept open: Milo stays the platform, or the platform moves into
Forge.

## Where it goes

A new page in the Agentic S2A file: **Forge × Spectrum 2 × Milo — the story**.
The old page stays as it is and becomes the appendix (deep dives stay there:
typography every style, tokens every category, the fourteen-band audit).

## Reading order, one chapter per section, left to right

| # | chapter | the one line | what is shown |
|---|---|---|---|
| 00 | Cover | Build from contracts. Theme Spectrum 2 for adobe.com. Ship it to Milo. | the map of the board; who it is for; the one open question |
| 01 | What Forge is, in Mariah's words | "Build today for where design on the web is going tomorrow." | timeline: today / January / 12–18 months; the four features; the organisational challenge |
| 02 | The ask, translated | Spectrum 2 is the parts bin. A thin token layer sits between. Milo is the platform. Forge is the workbench. | the three-layer picture; the three claims; Milo or Forge |
| 03 | What exists today | Four code bases, one design system to be | four cards with real counts and real renders |
| 04 | How a contract is made | Look · Decide · Derive · Show · Ship | the Avatar chain with the real files and Figma's render |
| 05 | It already works for a button | Three buttons, one shape | Milo's decorateButtons, our generated atom, Adobe's global-button.css |
| 06 | The merch card proof | Six of nine parts resolved; three are upstream gaps | the decomposition table; the golden sheet; the six missing atoms |
| 07 | The tokens | Same foundation, different names, two dark modes | grey ramp and spacing drawn; five type differences in the real fonts; dark-mode mechanisms; four vocabularies and Forge's scheme |
| 08 | What the audit found | Eight takeaways | the eight cards; scores |
| 09 | The road from here | Rename once, through the package | the three-step plan; Milo-platform vs Forge-platform scenarios; condensed phases |
| 10 | Decisions | Three gate everything; nine follow | twelve ADR cards, the gating three first |

## Visual system

- Section 5280 wide, white, 120 padding; chapters in one row with 320 gaps;
  page background #292929. Each chapter at most ~4200 tall so the row reads at
  one zoom.
- Type: Inter. Kicker 22 Medium muted, uppercase. Headline 72 Bold, max 3800
  wide. Intro 28 Regular, max 3200. Card title 30 Bold. Body 21 at 145%.
  Caption 17 Medium muted. Code in Source Code Pro 18 on an ink block.
- Colour: ink #1A1C20, body #3A3D44, muted #8A8F98, paper card #F4F3EF,
  accent blue #1473E6 (the blue-900 both systems share), tints for status
  only: green #DDF5E4, amber #FFE8B8, red #FFD3C2, purple #DCCBFF, blue #DEEBFF.
- Cards are rectangles, radius 20, no stroke. Images on white mats, radius 16,
  24 inset, with a caption. Every chapter ends with a "So what" line in a thin
  accent bar.
- Every claim is paired with a thing you can look at: a render, a file
  excerpt, a drawn value, or a number with its command.
- Node tagging: every node carries pluginData `chapter=NN` so chapters can be
  re-packed.

## Sources

Mariah's Forge overview transcript (pasted 2026-11-02), `docs/references/forge.md`,
`docs/future-notes/multi-system-contracts.md`, `merch-card-from-s2-atoms.md`,
`docs/references/s2-vs-s2a-tokens.md`, `s2-vs-s2a-typography.md`,
`docs/audits/forge-s2-milo-s2a-audit-2026-11-03.md`, and the existing board.

## Update, 2026-11-05

Two chapters added: 06c, the merch card built (`2411:4354`, x 44800), and 11, the theming evaluation (`2411:4355`, x 78400). Chapters 07 to 10 moved right one slot: 07 at 50400, 07b at 56000, 08 at 61600, 09 at 67200, 10 at 72800. Chapters 06, 06b, 07b, 09 and 10 carry an amber update note at the top right. Cover contents gained 11.

Same day, second pass after comparing every chapter with the findings. Corrected: 04 (contracts do not read Design Data yet), 02 and cover (who owns what), 08 (accessibility), 01, 03, 05, 07, 07b. Chapter 10 now has fifteen decisions. Chapter 11's overlay is defined as how the thin layer gets applied. The audit page carries a correction note at its top.

Chapter 11 also has a table of what adopting Forge would need, after the Forge fit band.

The cover and chapter 11 carry a red flag: Design Data cannot be read as the truth, because it disagrees with shipped code in places (step A).

## Update, 2026-11-06

The audit section on the old page (`2365:22054`, x 17040) was rebuilt in this visual system: 16 white band sections, each with a kicker, headline, intro and So what line, about 34,600 tall. Text is at least 18 and cards fit their content. Added real code excerpts, a drawn dark-mode example, breakpoint bars, name anatomy, an end-to-end token trace, drawn token decisions and a score heatmap. The old layout is parked untouched at x 22720 (`2416:9597`) until the owner says to delete it.

Facts changed in the rebuild: our breakpoints are 768, 1280, 1441, read from the built tokens, not 768, 1024, 1440. The three decisions that gate the layer now follow the audit doc: atoms or tokens, owner, dark mode. Accessibility and Forge token-source lines follow the 5 November correction. The "leaving Feb 2027" wording was removed. `docs/audits/forge-s2-milo-s2a-audit-2026-11-03.md` still has the old breakpoints.

## Update, 2026-11-06 (later)

Chapters 12 (`2420:11174`, x 84000) and 13 (`2420:11361`, x 89600) added to the story page: the evaluation so far and the recommendation. Private text sources are in `context/private/spectrum-theming/`. The red flag on the cover and chapter 11 still has its old wording; chapter 12 notes that it is too broad. The cover's contents do not list 12 or 13 yet.

## Update, 2026-11-19

Chapter 04b, contracts beyond components (`2625:4717`, x 28048), added after 04. Chapters 05 to 18 moved right one slot (+5600); the Evaluation Audit section is now 128576 wide. Its argument: a contract can describe any decision the system makes, not just a component. Status per kind: components and layout are shipped (`packages/grid/contracts`, 11 contracts); accessibility is partial (per-component `a11y` in defs, nothing that spans components); motion has only evidence (`evals/datasets/homepage/motion.json`, 27/27 passing) and no tokens. It also covers what motiondesignsystem.org adds (three tiers, named intent, checkable limits, reduced motion as a collapse) and includes a motion defs sketch, labeled as not in the repo. The cover lists 04b inside card 04, the way it lists 06b and 07b.

Same day: the one-pager (`2481:57608`, section now 4768 tall) gained a blue "A note on direction" box above "What is not proven yet". It says Chip has said the direction going forward is Forge as the platform, so the Milo-specific pain points fall away, while keeping brands apart stays open. Its React line now says React should be the easiest target (one more renderer in `lib/renderers/index.mjs`). The cover's open question is marked "Leaning Forge". The cover headline still ends "Ship it to Milo".

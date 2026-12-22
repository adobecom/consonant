# Tokens (packages/tokens): status

## What it is

The S2A token source and build. `json/raw.json` is the Figma variables export
(collection `VariableCollectionId:6:178` carries the responsive modes xl, lg,
md, sm); the build writes CSS to `dist/packages/tokens/css/dev/`
(`tokens.primitives.css`, `tokens.semantic.*.css`,
`tokens.responsive.{sm,md,lg,xl}.css`). Published as the token package Milo and
Storybook consume. Current version 0.0.23 (2026-09-25).

## Run and deploy

```
npm run tokens:build (nx)    rebuild dist/packages/tokens/css/dev from json/
/token-release               the release procedure (version, changelog, publish)
```

The Figma export needs `FIGMA_ACCESS_TOKEN` in `.env`. Release notes live in
`packages/tokens/CHANGELOG.md`.

## Now

- Nothing in flight on the build. Waiting on Milo to bump to 0.0.23.

## Open threads

- Milo's `libs/c2/styles` token files (and a `@media (width >= 1024px)` block
  inside its `styles.css` that re-declares typography tokens) predate 0.0.22,
  so between 768 and 1023px adobe.com shows mobile type: heading-2 at 32px
  instead of 48, h5 at 18px / −0.2px instead of 20px / −0.48px. The Slack
  thread (Taeho, Jingle, Ryan; MWPW-212980) has the answer; the fix is a
  token bump on the Milo side, not a design change and not a block override.
- Token values and Figma agree at every breakpoint for heading-2 and
  heading-5; the only drift is the breakpoint itself.

- Spectrum 2 typography against ours (2026-11-02): read from the vendored
  packages and written up in `docs/references/s2-vs-s2a-typography.md`, with a
  rendered side-by-side on the Agentic S2A board (section "Typography —
  Spectrum 2 against S2A", page Forge x S2 x Milo Audit). Sizes 12–20 line up
  exactly and the heading steps are within 2–7 px; line-height (ratio 1.3/1.5
  vs our px values, much tighter), heading weight (800 vs our Display Black
  900), tracking (0 vs our negative) and scale direction (their second scale is
  bigger, for touch; our sm is smaller) do not. super and heading-1 have no
  Spectrum step. Open for the thin token layer: do headings keep Display Black
  and tight line-height, or move to Spectrum's ratio and weight? Decides whether
  heading styles alias or stay ours.

- Every other token category against Spectrum 2 (2026-11-02, evening):
  `docs/references/s2-vs-s2a-tokens.md`, rendered on the board as the section
  "Tokens — Spectrum 2 against S2A, every category". Short version: the grey
  and blue ramps are identical hex for hex; every S2A spacing, border-width
  and opacity step exists in Spectrum; shadow level-1/2 equal their legacy
  100/200. Spectrum has motion, component heights, icon sizes and status
  colours and we have none; we have breakpoints, grid, container and section
  rhythm and Spectrum has none. Dark mode is built differently: Spectrum
  flips the ramp inside each token (light-dark()), S2A re-aliases every
  semantic in the Dark mode. The four decisions (text colour black vs gray-800; disabled 0.48
  vs 0.3; scrim alphas; dark mode flips the ramp vs re-aliases semantics) are
  amber cards at the foot of that board section, each with a named owner.

- Code reconciliation if the S2A name goes (2026-11-02): Milo references 496
  distinct `--s2a-*` names across 116 files (`context/milo/libs`: c2 48, mep 56,
  features 4, blocks 4, ui 3, navigation 1); the published CSS has 584 names;
  our components / milo-atoms / milo-blocks use 241 / 70 / 55, all generated.
  Plan on the board (chapter 0, "Reconciling the code"): new names + one
  release with `--s2a-*` kept as aliases, then migrate Milo from the name map
  and drop the aliases. `libs/mep/ace1209` is an experiment copy of the c2 blocks (same file
  names), so the real count is about 60 files. Spacing names dominate:
  `--s2a-spacing-lg`, `-md`, `-xs`.

- 2026-11-03 — **Playbook audit, consumer findings** (`docs/audits/forge-s2-milo-s2a-audit-2026-11-03.md`,
  board section "Audit — S2A × Milo × Forge × Spectrum 2, by the playbook",
  `2365:22054`). Milo's copy is pinned to **0.0.21** by sha256 in
  `.github/workflows/update-s2a-styles.js` (nightly PR), with 82 names
  filtered out on purpose (grid, font-family, color-button-*, color-iconbutton-*,
  spacing-124, viewport-vertical-padding-*) and breakpoints still at
  1024 / 1280 / 1440. 14 `--s2a-*` names are referenced in Milo and defined
  nowhere. Four of Milo's fifteen most-used names are primitives. Forge
  serves 1,823 token rows from an API (`source: s2 | acom-extension`) named
  `--spectrum2-[acom-]<role>-<property>`, and Recast's `moves.json` maps 91
  of our names to 77 of theirs. Forge never loads our CSS and never needed
  to; the "46 dead references" claim was wrong (tests and fixtures). Dials
  parses the live adobe.com sheet at runtime, so a rename reaches it the same
  day. By the crawl's method Milo references 270 distinct names in 102 files.
  Forge's scheme, read in full on 2026-11-03: `--spectrum2-<spectrum name>` (103)
  and `--spectrum2-acom-<role>-<property>` (42: super/heading-1…6 × five type
  properties, section-spacing 5xs…4xl, the font stack); every acom name is an
  S2A role under another name. Its base is spectrum-design-data at a pinned
  commit plus the extension, built on Forge's server. Board band 06b.

- 2026-12-01 — **Milo's token complaint checked (MWPW-206973, Rares), nothing changed yet.**
  Findings, all read-only:
  - `content-inverse` was repurposed in 0.0.22. In 0.0.21 it was white in light and
    black in dark (text on `background-inverse`). In 0.0.23 it is black in light, white
    in dark, the same as `content-default`; the old values moved to the new
    `content-on-inverse`. Rendered in Storybook: elastic card (expanded, mobile) and
    merch card highlight text are about 1:1 contrast in both modes. Product lockup's
    inverse style, the solid button icon and Studio's primary command are hit too. Milo's
    selected tab uses the same pair. In Figma, `content/on-inverse` and
    `content/on-inverse-subtle` carry the code name `--s2a-color-content-inverse`, and
    all three share one copy-pasted description.
  - Dark `content/eyebrow` is 64 on the main Figma file (Will fixed it); every release
    through 0.0.23 has 48.
  - A dry run (scratch copy; rebuilds 0.0.23 byte for byte) of a release from the main
    file today: +72 lines over 0.0.23 that nobody asked for (28 control-button colors
    in light and dark, play-pause sizes, one side-by-side padding), 1 wanted change
    (eyebrow). Against 0.0.21, what Milo has: +352, -62 (the old `iconbutton` names),
    and `typography-letter-spacing-heading-1` changes at `md`.
  - `.env` had `FIGMA_BRANCH_KEY` pointing at an old branch ("CPro — Hub and
    docementation cleanup"); a local release would have shipped that branch. The owner
    commented it out.
  - The README says component tokens are "filtered out until ready" and names
    `tokens.component*.css`; in fact they ship inside the semantic files and the build
    deletes those component files as obsolete. The build expected a Component
    collection in Figma that does not exist.
  - Milo's update script already excludes `color-button-*` and `color-iconbutton-*`.
- 2026-12-01 — **Component tokens tagged in Figma.** 190 variables in S2A / Foundations now start their description with `COMPONENT TOKEN.` (owner's answers and the full list: `docs/audits/component-token-tags-2026-12-01.md`). Descriptions only; library not published. The 27 design-only component variables were left alone. Next: the build split that reads the tag, then the `content/inverse` fix, then a dry run against 0.0.21. No motion tokens exist in Foundations or the package.
- 2026-12-02 — **Rares reviewed 0.0.24 against `css/dev`, not `css/core`.** His count (+166, −31 vs 0.0.21) is right for `css/dev`; `css/core` is 0.0.21 plus the two asked-for lines, checked again today. Confirmed from his list: `border-accent` is a literal `#3b63fb` (equal to `blue-900`, should alias it); `tab-side-padding` was already in 0.0.21 (20px at one breakpoint, a literal); heading-1 letter spacing in `css/dev` now tightens only at 1280 (Figma's md mode moved to `lg`), while in `css/core` it tightens at 768. Of the families he asked about, control-button (50), icon-button (43), promo-cta (10), router-nav-item, segmented-control and cards-immersive are all tagged `COMPONENT TOKEN.`; surface (6), page (3), content-on (2), section-default and the 3 legal type tokens are not. He asked for release notes per release (added/changed/removed with intended use, Milo or not, breakpoint changes). Reply drafted for the owner; nothing sent.
- 2026-12-01 — **0.0.24 released locally** (`releases/adobecom-s2a-tokens-0.0.24.tgz`, sha256 `a111bfa5…d68f`), committed on `feat/plugin-doc-single-component` and open as PR #230 (branch `release/s2a-tokens-0.0.24`, off `main`). Milo fetches from `main`, so it cannot take it until the PR merges. Its script needs the new file name, the new checksum, and `css/core` for `DEPS_PACKAGE_CSS_SUBPATH`.
- 2026-12-01 — **Frozen core layer built; `content/inverse` restored in Figma.**
  Owner's call after Rares named his two acceptable outcomes: give Milo 0.0.21 plus only
  what it asked for. `scripts/core-layer.js` (wired into `build-tokens.js`, 8 tests, 220
  token tests pass) writes `css/core/` from `core/baseline/` (the nine 0.0.21 files,
  copied from release commit `8bbcb9ef`) plus `core/patches.json`: tablet query 1024 to
  768 (MWPW-206973) and dark eyebrow 48 to 64 (DOTCOM-201966). The build refuses a patch
  that does not fit the baseline or that the fresh `css/dev` does not also contain.
  `css/dev/` and `tokens.min.css` stay the full, growing system, so our own tools are
  untouched. `package.json` exports `./core/*`. Milo opts in by changing one constant,
  `DEPS_PACKAGE_CSS_SUBPATH`, from `css/dev` to `css/core`.
  Dry run from Figma (scratch copy; repo `json/` and `dist/` untouched): core against
  0.0.21 is exactly those two lines. Full files against 0.0.23: +72 names, 3 values
  changed (eyebrow, `content-inverse` both modes), plus the `COMPONENT TOKEN.` prefix in
  190 comments.
  An earlier tag-based split (drop tagged tokens from a copy of dev) was built the same
  day and replaced by this: it still gave Milo 16 new names and the heading-1 change.
  The Figma tags stay; nothing reads them now. They are the list for the new file.
  In Figma (S2A / Foundations, not published): `content/inverse` is back to
  `content/knockout` in Light and `gray/1000` in Dark; `content/on-inverse` and
  `-subtle` have their own code names; descriptions rewritten.
  Open: the release itself (`/token-release`, version is the owner's call, 0.0.24
  suggested); whether any Figma layer was bound to `content/inverse` under its 0.0.22
  meaning (check before publishing the library); heading-1 letter-spacing at md changed
  in 0.0.23 with no changelog entry (dev only now, Milo is not affected).



## Decisions

- 2026-09-09 (0.0.22, MWPW-206973): the `md` tier opens at `width >= 768px`,
  not `min-width: 1024px`. The tablet range starts at 768, so md-tier tokens
  were flipping too late. `lg` (1280) and `xl` (1441) unchanged.
- 2026-10-29: Breakpoint ranges are greater-than ranges: mobile below 768,
  tablet from 768, desktop from 1280. 1024 should not appear in token or Milo
  CSS.
- 2026-10-29: Type is rem throughout (`--s2a-font-size-48: 3rem`); the px
  figures in Figma are the translation. A px-vs-rem argument about a type
  mismatch is usually a breakpoint problem.

- 2026-11-03: the comparison is now a file, `packages/spec-dictionary/lib/token-map.json`: 197 alias, 637 decide, 962 adopt, 21 unresolved of 1,817; of the 107 our Spectrum contracts use, 19 / 49 / 39. The 49 group into eight decisions (board chapter 07b). `--s2a-color-surface-default` is an alias target missing from Milo's pinned 0.0.21 copy.

- 2026-12-01 (owner): put `content-inverse` back to its 0.0.21 values. Why: the 0.0.22
  change broke text on inverse surfaces in our components and would break Milo's tabs.
- 2026-12-01 (owner): one package, not two; Milo's core files carry no component
  tokens, ours keep them. Mark component tokens in Figma with `COMPONENT TOKEN` in the
  description and have the build check the tag against component names. `DESIGN ONLY`
  stays as it is. Why: Milo does not want component tokens; our components and
  Storybook need them. Order: split first, then the Figma fix, in one release (0.0.24).

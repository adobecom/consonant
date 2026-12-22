# Audit: S2A × Milo × Forge × Spectrum 2, by the playbook

> **Correction, 2026-11-05.** This audit read Forge's frontend, not its server. The server also has theme tooling and a contrast checker, so the claims that nobody checks accessibility by machine and that Forge has no accessibility tooling are out of date. The rest stands as a record of 2026-11-03.

Run 3 November 2026 against the files on disk, following
`docs/workflows/design-system-audit-to-roadmap-framework.md` and the agent
template beside it. Board: Agentic S2A → Forge x S2 x Milo Audit → section
"Audit — S2A × Milo × Forge × Spectrum 2, by the playbook" (`2365:22054`,
chapter `2365:22055`). This file is the written record; the board is the
presentation. Numbers are from commands listed in the appendix.

## Executive summary

> This system has one palette, one spacing scale and a working contract
> pipeline across four codebases, but three token vocabularies, two dark-mode
> mechanisms and no owner for the layer between them are blocking the January
> atomic-design rollout.

**Feasibility: yes, on three conditions.**

1. One naming authority for the thin token layer, chosen from the two schemes
   that already exist (ours, `--s2a-*`; Forge's, `--spectrum2-[acom-]*`).
2. A dark-mode mechanism Milo pages can ship, decided before any Spectrum
   colour token is adopted. Spectrum colours are `light-dark()` and need
   `color-scheme`; Milo flips a `.dark` class and sets none.
3. One token package consumed by Milo and Forge from the same release. Today
   Milo takes a filtered nightly copy of 0.0.21; Forge serves 1,823 token rows
   from an API whose source is not in its repo.

With those, atomic design across design and dev is a migration, not a
rebuild. Without them, every block rebuilt onto "Spectrum Foundations" picks
its own answer.

## Evidence reviewed

| codebase | where | state |
|---|---|---|
| S2A | this repo | branch `feat/plugin-doc-single-component`, two commits unpushed |
| Spectrum 2 | `packages/spectrum2/node_modules/@adobe/` | spectrum-wc 2.0.0-beta.6, spectrum-design-data 3.7.0 |
| Milo | `context/milo` | submodule at `e524fd090`, 13 Oct 2026 |
| Forge | `~/Desktop/forge-web` | forge-web 0.1.0, React 19.2.7, Vite 6 |

Not reviewed: the redesign Figma file (link not given), Forge's token API
source, the Baycom Recast output.

## 1 · System snapshot

**S2A.** 32 token JSON files with 1,534 values; 584 `--s2a-*` CSS names;
`@adobecom/s2a-tokens` 0.0.23. 49 component source folders, 45 specs, 18
contracted, 6 Milo atoms, 13 Milo blocks, 93 story files, 27 test files.
Gate: 8 checks, RED on a deliberate schema lock, 169 warnings. 12 GitHub
workflows. One maintainer on a contract.

**Spectrum 2.** 1,771 `--swc-*` custom properties with `light-dark()` colours;
axes colour scheme, contrast, scale. 97 components in design data; the web
package is missing checkbox, picker, field label, radio, switch, text area.
7 contracted here. About 40% of custom-property assignments in its own
stylesheets are literals.

**Milo.** 122 C1 block dirs (102 registered), 41 C2, 127 more in 25 MEP
campaigns. `libs/c2/styles` holds 404 `--s2a-*` names, a nightly copy of
tokens 0.0.21 with 82 names filtered out. 270 of our names are referenced in
102 files. 9 custom elements, Lit vendored, 36 Spectrum 1 web-component
packages vendored at 1.7. 362 unit tests (3 of 41 C2 blocks), 114 nala specs
(0 for C2), axe in nala only. 51 workflow files, no CHANGELOG.

**Forge.** 226 component files, 140 CSS modules. 29 React Spectrum S2
components in 43 files; 26 S2 icons; 190 inline SVGs. 134 `--pf-*` chrome
tokens; Studio serves 1,823 token rows (`source: s2 | acom-extension`) named
`--spectrum2-[acom-]<role>-<property>`; Recast's `moves.json` maps 91
`--s2a-*` names to 77 `--spectrum2-*` targets in 223 rows. 513 test files,
53 stories, no axe, no eslint config, CircleCI, no CHANGELOG. 30.6% of CSS
declarations hold a hex or px literal.

## 2 · Good / bad / ugly

**Good.** Shared grey ramp, blue-900, spacing, borders, opacity. The contract
pipeline (25 contracts, three renderers, refusal over guessing). Real
versioned tokens. C2 blocks at 0.43 literals per `var()` against C1's 1.58.
Milo already loads our CSS nightly. Forge's Studio already models the thin
layer as an `acom-extension` tier. Recast's map has a `why` per row. Adobe
publishes both names per token.

**Bad.** Milo pinned to 0.0.21 with 82 names filtered "waiting for clarity";
14 names referenced and never defined; four primitives in its top fifteen;
30 breakpoint values in `libs/c2`; 3 of 41 C2 blocks tested; stylelint skips
`libs/c2`. Forge at 30.6% literals; `--pf-*` restates Spectrum roles; five
`--spectrum-*` names dangling. Spectrum badge radius 7 vs 8, button icon
trailing vs leading. Our gate red and unread.

**Ugly.** Three vocabularies for one decision. Two S2A→Spectrum maps built
independently. Dark mode by two incompatible mechanisms. Six atoms with no
web implementation. Milo's web-component policy against its own code. Forge's
token source outside its repo. No accessibility gate except nala. One
maintainer, twelve open decisions.

**Unknowns.** Source of Forge's token rows. Whether Recast keeps atom
boundaries. Whether Milo will set `color-scheme`. C2-only or C1 too. When
spectrum-wc leaves beta. Which Figma library holds the redesign. Who approves
a thin-layer token.

## 3 · Token audit

Scores: architecture 2, naming 1, redundancy 1, pipeline readiness 2.

Four vocabularies: `--s2a-*` (584 shipped, 404 in Milo, 270 used),
`--swc-*` (1,771), `--spectrum2-[acom-]*` (1,823 rows in Forge; 145 in its
repo), `--pf-*` (134 defined, 6,292 references).

Consumer findings: Milo pinned to 0.0.21 by sha256 in
`.github/workflows/update-s2a-styles.js`, breakpoints at 1024/1280/1440
against our 768/1024/1440; 82 names filtered; 14 dangling names
(`--s2a-color-white`, `--s2a-grid-gutter`, `--s2a-heading-font-family`, nine
iconbutton short forms…); primitives gray-25 (207), gray-1000 (114),
spacing-24 (88), transparent-black-64 (60) in heavy use. Forge: token rows
from `GET /spectrum2/api/tokens`; five dangling `--spectrum-*` names; Dials
parses the live adobe.com sheet at runtime (392 names), so any Milo rename
reaches it the same day.

**Correction.** The earlier claim that Forge references 46 `--s2a-*` names
that resolve to nothing was wrong. All 46 are in tests, stories and fixtures.
Production code holds a validation regex and a comment. Forge reads our names
off the reviewed page and was never meant to load our CSS.

The value-by-value comparison (12 categories) is in
`docs/references/s2-vs-s2a-tokens.md` and `s2-vs-s2a-typography.md`.

## 4 · Component audit

| tier | S2A | Spectrum 2 | Milo | Forge |
|---|---|---|---|---|
| atoms | 6 decorators | 5 contracted; 6 in design data only | `decorateButtons()` → `.con-button` | S2 React components |
| components | 45 specs, 18 contracts | 97 in data, 7 contracts | 9 custom elements, Lit | 226 files, 29 S2 |
| blocks | 13 rendered | none | 122 C1 · 41 C2 · 127 MEP | Studio blocks library |

Findings: six atoms with no web implementation to read from; Milo's atoms are
classes and our atom mode emits the same shape, so both can coexist but not
both own a button; Forge uses React Spectrum S2 for components, not only
icons, which answers the chapter 6 question and means a contract that serves
Forge needs a React renderer target.

## 5 · Naming and taxonomy

Same decision, four names:

| decision | S2A | Spectrum 2 | Forge (Studio / Recast) | Forge chrome |
|---|---|---|---|---|
| default text colour | `--s2a-color-content-default` | neutral content color | `--spectrum2-body-color` | `--pf-text` |
| default background | `--s2a-color-background-default` | `--swc-neutral-background-color-default` | `--spectrum2-background-layer-1-color` | `--pf-surface` |
| heading 1 size | `--s2a-typography-font-size-heading-1` | heading-size-xxxxl | `--spectrum2-acom-heading-1-font-size` | — |
| 24 px spacing | `--s2a-spacing-lg` | spacing-300 | `--spectrum2-spacing-300` | — |
| focus ring | `--s2a-color-focus-ring-default` | focus-indicator-color | `--spectrum2-focus-indicator-color` | `--pf-accent` |

Rule, from the playbook's levels: `{namespace}-{object?}-{category}-{concept}-{property}-{variant?}-{state?}-{scale?}`.
Forge's scheme already follows role → property order and marks the extension
tier (`acom`). Ours follows Figma's variable path. Either is systematic; the
decision is which prefix and who owns it, not which is better.


### Forge's naming scheme for the thin layer, as found in its code

Two prefixes. `--spectrum2-<spectrum token name>` carries Adobe's own name
unchanged (103 of the 145 names in the repo: `accent-content-color-default`,
`corner-radius-large-default`, `spacing-300`, `heading-size-xl`,
`focus-indicator-color`). `--spectrum2-acom-<role>-<property>` marks a token
Spectrum does not have (42 names): super and heading-1…6 × font-size,
line-height, letter-spacing, font-weight, font-family (35);
section-spacing 5xs…4xl (14, overlapping); `sans-serif-font-family-stack`.
Every acom name is a role S2A already has under a different name
(`--s2a-typography-font-size-heading-1` ↔ `--spectrum2-acom-heading-1-font-size`,
`--s2a-section-spacing-md` ↔ `--spectrum2-acom-section-spacing-md`). Not in
the extension: brand red, knockout and inverse surfaces, breakpoints, grid,
container, eyebrow / label / caption / legal, body sizes.

Studio's token record (`TokenRow` in `apps/forge/src/app/spectrum2/spectrum2Api.ts`):
name, s2Name, source (`s2` | `acom-extension`), provisional, category, tier,
component, emit (`core` | `components` | `none`), light, dark,
schemeDependent, aliasChain, responsive, description, deprecated, private.
The base file is built from `spectrum-design-data` at a pinned commit
(`TokensBase.s2Commit`) plus the extension; the built file lives on Forge's
server, not in the app.

Recast's `shared/spectrum2/moves.json` is a re-theming recipe, not a rename
list: a look is C2 plus a list of moves; a move's row says which S2A token's
value an acom role takes (`--spectrum2-acom-heading-1-font-size` takes
`--s2a-typography-font-size-super`, "headings a size up"), with a `why`.
30 moves on 8 axes (type, density, shape, emphasis, weight, tracking, ground,
elevation), written against the C2 snapshot `c2-milo-d6bbf9a`. The designer
picks move ids, never a name or a value. Rename our tokens without aliases
and every move breaks.

## 6 · Design-code parity

Proven: merch card (six of nine atoms), avatar, badge, button via the visual
parity matrix. Spectrum's own gaps: badge radius, button line-height, avatar
styles. Milo: the redesign Figma pages sit on S2A components and tokens; code
never used S2A components. Forge: no Figma to compare. Not run: the redesign
page inventory (step 1 of the six-step plan), waiting on the file link.

## 7 · Pipeline

Token pipeline: Figma → JSON → CSS → npm → Milo. Checks: API fetch yes,
aliases yes, modes yes, deprecation partly, units yes, versioning yes, CI yes,
consumer test half (Milo yes, a version behind; Forge no). Contract pipeline:
evidence → defs → contract → stories/CSS/Lit/Milo → gate.

## 8 · Accessibility

No axe step in our gate or evals. Forge: none. Milo: axe through nala, no C2
specs. Spectrum: react-aria under React Spectrum S2; the web components carry
their own. WCAG citations live in our in-Figma docs only.

## 9 · Governance

Ours: STATUS files, handoff, one maintainer, no ADR log. Milo: PR process,
automated token PR. Forge: engineering-led, feature-flagged, bundle committed.
Nobody owns the thin layer.

## 10 · Agent readiness

Contracts, MCP (17 tools), evidence extraction, gate, three renderers, visual
parity, and this board built by the bridge. Missing: naming adapter, ADR log,
telemetry, a11y rules as data, Forge component metadata, a redundant-token
detector.

## 11 · Roadmap, scored against the playbook's phases

| phase | state | evidence |
|---|---|---|
| 0 pilot | done | merch card, keep |
| 1 shared language and contracts | partly | glossary on the board; naming adapter not built |
| 2 token taxonomy | done, decisions open | 12-category comparison; 4 amber cards |
| 3 token pipeline | ours done; consumers behind | Milo 0.0.21; Forge API |
| 4 foundations | open | typography (5 differences), dark mode, 30 breakpoints |
| 5 atoms and components | in progress | 25 contracts; 6 atoms missing upstream |
| 6 coded sandbox | done | Storybook Spectrum/ + Generated/ |
| 7 a11y and regression gates | visual yes, a11y no | goldens; no axe |
| 8 governance | open | no owner, no ADR log |
| 9 agentic workflows | ahead | contracts, MCP; token adapter next |

## 12 · Pilot

Merch card. Keep. Criteria: hard-coded values partly; Figma→variables yes;
versioned tokens yes; state coverage yes; a11y no; visual baseline yes;
changelog partly; decision log partly.

## 13 · Decisions

Twelve, all open, written as ADR cards on the board: atoms or only tokens;
name, owner and home of the thin layer; the pages already built; Milo and web
components; avatar styles; the merch-card redesign file; the schema lock;
Forge and React Spectrum (answered by the code: components); text colour;
disabled; scrim; dark mode. The three that gate the layer: atoms or tokens,
owner of the layer, dark mode.

## 14 · Scores (0–3)

| category | S2A | Spectrum 2 | Milo | Forge |
|---|---|---|---|---|
| Token architecture | 3 | 3 | 1 | 1 |
| Token naming | 2 | 2 | 1 | 1 |
| Token redundancy | 2 | 2 | 1 | 1 |
| Figma variable usage | 3 | 3 | 0 | 0 |
| Component structure | 2 | 2 | 1 | 1 |
| Component naming | 2 | 2 | 1 | 1 |
| Variant strategy | 2 | 2 | 1 | 1 |
| Accessibility | 1 | 2 | 2 | 1 |
| Documentation | 2 | 2 | 1 | 1 |
| Code parity | 2 | 1 | 1 | 0 |
| Release process | 2 | 2 | 2 | 1 |
| Governance | 1 | 2 | 2 | 1 |
| Agent readiness | 3 | 2 | 1 | 2 |

0 missing · 1 exists but manual or inconsistent · 2 mostly structured · 3 structured, governed, machine-readable.

## Risks and open questions

Risks: the January timeline against twelve open decisions; two token maps
diverging; Spectrum colours shipping without `color-scheme`; the maintainer's
contract ending February 2027; Milo's filtered copy drifting further.

Questions: see Unknowns (the token source is now partly answered: Adobe's design data at a pinned commit plus the extension, built on Forge's server; who edits the extension is still open). Assumptions: Milo stays the platform; spectrum-wc
is the web anchor, not React Spectrum; C2 is the target, C1 is not migrated.

## Appendix · commands

Forge (from `~/Desktop/forge-web`, excluding node_modules/dist/build/.next/coverage):

```
find . -type f | grep -vE '/(node_modules|dist|build|\.next|coverage|\.git)/' > files.txt
grep -E '\.(tsx|jsx)$' files.txt | grep -vE '\.(test|spec|stories)\.' | wc -l        # 226
grep -E '\.module\.css$' files.txt | wc -l                                             # 140
grep -rhoE "from ['\"]@react-spectrum/s2[^'\"]*['\"]" --include='*.ts' --include='*.tsx' . | sort | uniq -c
grep -rhoE -- '--s2a-[A-Za-z0-9_-]+' apps/forge/src apps/forge/.storybook | sort -u | wc -l   # 46, all tests/stories/fixtures
grep -rhoE -- '--spectrum2-[A-Za-z0-9_-]+' . | sort -u | wc -l                          # 145
node -e 'JSON.parse(require("fs").readFileSync("shared/spectrum2/moves.json")).moves.length'  # 30
```

Milo (from `context/milo/libs`):

```
ls -d blocks/*/ | wc -l; ls -d c2/blocks/*/ | wc -l                                   # 122, 41
perl -ne 'while(/^\s*(--s2a-[\w-]+)\s*:/g){print "$1\n"}' c2/styles/s2a-tokens.css | sort -u | wc -l   # 404
grep -rlE 'var\(\s*--s2a-' . | grep -v '^./c2/styles/' | wc -l                        # 102
grep -nE 'DEPS_PACKAGE' ../.github/workflows/update-s2a-styles.js                      # 0.0.21
grep -rnoE "customElements\.define\(\s*['\"][^'\"]+['\"]" . | grep -vE '(dist|node_modules)/' | wc -l   # 9
grep -rhoE '@media[^{]*' c2 --include='*.css' | grep -oE '[0-9.]+px' | sort -u | wc -l  # 30
```

S2A (repo root):

```
find packages/components -name '*.contract.json' | wc -l                               # 18
find packages/spectrum2 -name '*.contract.json' -not -path '*/node_modules/*' | wc -l  # 7
cat dist/packages/tokens/css/dev/*.css | grep -o -- '--s2a-[a-z0-9-]*' | sort -u | wc -l   # 584
```

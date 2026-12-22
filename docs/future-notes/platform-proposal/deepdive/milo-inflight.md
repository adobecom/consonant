# What Milo's own teams are already building that overlaps a contract-and-checks layer

Written 2026-12-18. Milo read at `origin/main` 4f41d5b80 (2026-12-11) without moving the submodule.
GitHub reads via `gh` on public adobecom repos; code search hit the rate limit near the end, so a
few cross-repo counts are partial. Engineers are named by role only.

Tags: **[E]** evidenced (file, commit, PR), **[I]** inferred (our reading).

## TL;DR

- **Pinata is not a spec checker.** It is an AI ticket-to-PR engine ("Fiesta harness") with a
  per-repo gate contract in `.pinata/`. Its gates are lint, tests, block-has-js-and-css, an
  advisory screenshot "vision judge" and an independent AI reviewer. Nothing checks a block
  against a design contract. That is the empty slot an acom contract check could fill, as a gate. [E/I]
- **Milo's Claude skills already do Figma to block** (`build-block-from-figma`, with Playwright,
  axe and Lighthouse sub-agents). Their "spec" is a Figma screenshot and a prose rules file. A
  contract would make that skill's check precise. Feed it; do not build a rival skill. [E/I]
- **The token pipeline already runs from our own repo.** Milo's nightly bot pulls
  `adobecom-s2a-tokens-0.0.24.tgz` from `adobecom/consonant/releases` (this repo), with a
  hand-kept exclusion list. That bot PR is the ready-made route for any mapped token set. [E]
- **Forge now has code in Milo** (`libs/forge/`, Dec 2026) and Forge's stated roadmap includes
  "pair Spectrum design data with design contracts". That is the closest overlap and the one to
  align with before proposing anything. [E for code and roadmap words; I for the overlap]
- **Gaps nobody fills:** no per-block schema, zero Nala tests for C2 blocks, visual regression
  (#6192) closed unmerged, no Code Connect, no design-token lint rule. [E]

## 1. Pinata (Fiesta harness) — PR #7160

**What it is.** [E] `.pinata/README.md`: "Setup files that let Pinata (the Fiesta harness) work on
`adobecom/milo`." It takes a ticket (Jira or a Slack ask), writes the code in a worktree, runs
gates, captures previews, and opens a PR (`[pinata-code] …` titles). `manifest.yaml` declares
identity (`org: acom`, `product: milo`), owners from CODEOWNERS, and shared "mental models"
pulled from a private registry (`Adobe-acom/pinata-tool-shelf`, not visible to us).

**Gates** (`.pinata/gates.yaml`) [E]:

| Gate | What it checks | Blocks? |
|---|---|---|
| lockfiles | `package-lock.json` untouched, else human | yes |
| lint, compat-lint, stylelint | ESLint, browser-compat ESLint, Stylelint on changed files, with auto-fix repair | yes |
| unit-tests | web-test-runner on affected tests | yes |
| block-structure | each changed `libs/blocks/<name>/` has `<name>.js` and `<name>.css` | yes |
| visual | screenshots at 375 and 1200 plus a clip; an AI "vision judge" reads prose criteria ("matches the intended design") | **no, advisory** |
| adversary | independent AI review, different model class, required by the acom org floor | yes |

An **acom org floor** (`floor/gates.yaml`) sets the minimum every acom repo must meet; a repo may
tighten, never weaken, and `check-contract.mjs` enforces that in CI (`pinata-contract-check.yml`). [E]

**Does it check blocks against specs or contracts?** No. [E] The word "contract" here means the
repo's Pinata config (`check-contract.mjs` checks the YAML parses and does not weaken the floor).
The only design check is the advisory vision judge, with no design input. PR #7252 (merged
2026-12-07) added `context: designs: figma`, so the harness can now pull Figma context when it
writes code. [E] It still has no machine-readable target to check against. [I]

**Owner and status.** [E] Owned by an acom platform / automation group (the manifest says
`org: acom`; secrets use a shared M@S automation account). Timeline: setup merged 2026-11-16
(#7160, 1,085 lines); Figma context 2026-12-07 (#7252); sandbox file open (#7380, 2026-12-16).
Same setup is in `adobecom/mas`, `adobecom/da-express-milo`, `adobecom/caas`. About 12 `[pinata-code]`
PRs on Milo so far (e.g. #7327 promo-bar block, #7342 tabs fix merged); many more on M@S
(20+ open in Dec). Routing to Milo was still a to-do at merge ("Activation outside this PR"). [E]

**Overlap and action.** Pinata is the delivery engine; we have the design truth. The `gates.yaml`
model binds a gate to a template (`command | coverage | visual | adversary`). [E] A contract check
could be one more `command` gate, e.g. `node <contract-check> {changed_files}`, advisory first. [I]
→ **Integrate / feed.** Offer the contract as (a) a gate and (b) the "design context" input. Do
not
build our own ticket-to-PR agent or our own AI reviewer.

## 2. Milo's Claude skills and AI tooling

**What exists** [E] (`origin/main`, CODEOWNERS → `milo-core`):
- `CLAUDE.md` plus a `setup.sh` one-liner that installs Claude Code with Figma, Playwright and
  "Fluffyjaws" (EDS docs) MCP servers.
- `/build-block-from-figma` (#5852, 2026-04-28): Figma frames per viewport → `libs/c2/blocks/<name>`.
  Sub-agents: `visual-comparison` (Playwright element screenshot vs cached Figma PNG at 375 /
  1024 / 1360 / 1920), `accessibility-check` (axe, WCAG 2.2 AA), `performance-check` (Lighthouse,
  score ≥ 90, LCP ≤ 2.5 s). References: token rules, grid, viewport content, acceptance criteria.
- `/build-content-from-figma`: Figma → authored HTML uploaded to DA.
- `/build-scroll-animation`: CSS scroll-driven animations into `libs/c2/styles/styles.css`.
- `/build-c2-block` command (#5880, 2026-05-05) chains content then block.
- Six commits to `.claude/` in 2026; last 2026-11-16. Express (`da-express-milo`) carries copies
  of the same skills. [E]

**How the "spec" works today.** [E] Token mapping is "search `styles.css` for a `--s2a-` value that
matches the Figma value; if none, hardcode with a comment". Visual check is a model looking at two
images. No per-block field list, variant list or budget file. [I] Every run re-derives the block's
shape from pixels, so two runs can disagree, and nothing re-checks the block later.

**Other AI tooling in adobecom** [E]: `nala-mcp` (MCP that writes and fixes Nala tests; last push
2026-05-05), `adobe-accessibility` (an a11y MCP "orchestra"; last push 2026-06-22),
`da-playground/skills/page-forge` (Figma/URL → 1:1 prototype or "Stardust" redesign → DA; vendors
an `acom-c2-brand-extraction/DESIGN.json`; last push 2026-11-02), `figma-odin-poc` (boilerplate,
2025-09). **No Figma Code Connect** anywhere we could search (zero hits for `figma.config.json` or
`figma.connect`). [E, search partial]

**Overlap and action.** Closest overlap with acom's `rebuild-block` stages (evidence, build,
overlay, speed). → **Feed, do not duplicate.** Contracts become inputs to `build-block-from-figma`
(fields, variants, token map, budgets) and its sub-agents check against them. The proposal
already says this (option C). [I] Do not ship a second Figma-to-block skill into Milo.

## 3. Forge in Milo

**What it is.** [E] `libs/forge/blocks/` (six blog blocks) and `libs/forge/templates/blog-article`,
moved out of `libs/c2/` on review feedback (#7304, 2026-12-07). `utils.js` gained `FORGE_BLOCKS`
and `FORGE_TEMPLATES` lists loaded on C2 pages. Built for the Business (bacom) blog C2 redesign
(#7191, #7258, #7264 and about 15 follow-ups, Nov–Dec 2026). PR #7264 lists "C2 block rules":
logical properties, exact tokens, nesting ≤ 3, breakpoints in top-level media queries, `init(el)`.

Forge's own roadmap (our `docs/references/forge.md`, from the design team's overview) includes
**"pair Spectrum design data with design contracts: a source of truth separate from code and from
Figma"**, plus Recast (rebuild any block onto Spectrum foundations) and Studio (theme and token
governance). [E for the words; their code is not public]

**Overlap and action.** [I] This is the same idea as acom's contracts, from a group with design
leadership behind it. → **Align before anything else.** Position acom's contracts as Forge's
contract format or a working sample of it, not a parallel system. Ask which repo and schema Forge
intends to use.

## 4. C2 token pipeline (`update-s2a-styles`)

**What it does** [E] (`.github/workflows/update-s2a-styles.yaml` and `.js`):
- Nightly cron plus manual run. Downloads a pinned tarball from
  `https://github.com/adobecom/consonant/raw/main/releases` (this repo; `origin` is
  `adobecom/consonant`), checks a SHA-256, extracts `css/core`, and merges the `--s2a-*`
  declarations into `libs/c2/styles/styles.css` and `s2a-tokens.css`, by light / dark mode and by
  breakpoint (1 px tolerance). Opens `[AUTOMATED-PR] Update S2A style tokens`.
- The package version is bumped **by hand** in the script (now `0.0.24`, #7278, 2026-12-08).
- An exclusion list keeps some tokens out: grid and breakpoints, font families ("already in
  Milo"), button and icon-button colors ("waiting for some clarity"), deprecated spacing, and
  block-specific tokens ("no block-specific tokens in global scope").
- History: foundation 2026-03-30 (#5692), wave 2 2026-06-15, 0.0.21 2026-09-01, tokens-only file
  2026-10-07 (#6875), 0.0.24 2026-12-08.

**How values flow from Figma** [E/I]: Figma variables → this repo's token export
(`packages/tokens`) → release tarball → Milo bot PR. Milo never reads Figma. The exclusion list
is Milo's judgment layer, kept in a script, not a contract. Express loads
`https://www.adobe.com/libs/c2/styles/s2a-tokens.css` directly (`express/code/scripts/scripts.js`),
so it rides the same output. [E]

**Overlap and action.** → **Integrate.** This is the route for any Spectrum 2 → `--s2a-*` mapping,
as the proposal says. Two specifics worth raising: [I] (a) the "no block-specific tokens" rule
means component tokens must fold into block CSS, which matches acom's one-file blocks; (b) the
exclusion list is unwritten policy that a contract could record and check.

## 5. Checks: visual regression, Nala, speed, lint, preflight

| Tool | What it does | Status | Overlap |
|---|---|---|---|
| Nala (`nala/`, Playwright E2E) | Feature tests by area (commerce, feds, mas, personalization…) | Active; **0 files mention C2** [E] | acom block tests could become Nala specs; `nala-mcp` writes them |
| Screenshot diff, #6192 | Business team's screenshot-diff tool generalized for Milo: two URLs (page vs `?milolibs=` branch), 3 viewports, pixelmatch, internal S3 viewer, 8 sites wired | Opened 2026-06-17, **closed unmerged** 2026-06-17 ("initial phase / approach discussions"); blocked on self-hosted Mac runners [E] | Same idea as acom overlays and live parity; **feed it** (contract supplies the URL list and tolerances) rather than add a third tool |
| `helix-psi-check` | PageSpeed check on PRs, listed in `CONTRIBUTING.md` as a merge requirement | Required in policy [E]; other repos note `aem-psi-check` "fails on every PR and isn't a blocker" (`event-libs` skill) [E] | acom speed budgets are stricter and per block; report alongside, do not replace |
| Lint | ESLint airbnb + compat config; Stylelint `standard` only | No token rule, no `--s2a-*` enforcement [E] | A token lint (our `validate_css` idea) is open ground; propose as a Stylelint plugin or Pinata gate [I] |
| Preflight (`libs/blocks/preflight/`) | Author-side checks: a11y (contrast, alt, ARIA, keyboard), SEO, assets, performance (likely-LCP media), structure, merch, content diff | Active (diff highlight 2026-10-06, DA live preview 2026-11-16) [E]; `c2-tokens.js` only loads C2 token CSS into the panel | Option D's "advisory shape check" belongs here as one more check [I] |

## 6. Per-block schema, docs, kitchen sink, Library

- **No JSON schema or spec per block** in Milo. [E] Blocks are `.js` + `.css` only; the only
  structural rule enforced is "both files exist" (Pinata gate).
- **Library**: `library-config` has had a `c2-blocks` list since the foundation PR (#5692,
  2026-03-30). [E] Its content is authored in a sheet, not generated. [I] → Contracts could
  generate those Library examples (proposal option D). **Feed.**
- **Kitchen sink** docs are authored pages (`/docs/library/kitchen-sink/c2/…`), not generated
  from code. [E from memory note; not re-read today]
- No block documentation generator found. [E, search of Milo tree]

## 7. Spectrum 2 / Spectrum Web Components

- Milo bundles **Spectrum Web Components 1.x** (`@spectrum-web-components/*` ^1.7) under
  `libs/features/spectrum-web-components/`, "mainly for merch blocks". Its README warns SWC "is heavy
  … not suitable where a Consonant component is already available". [E] **No `@adobe/spectrum-wc`
  (Spectrum 2 web) in any adobecom repo we searched.** [E, search partial]
- **M@S is moving away from Spectrum on cards:** #1447 (merged 2026-10-15) "Show more … no longer
  needs Spectrum"; #1690 (closed 2026-11-19) render collections without Lit; #1393 (merged
  2026-10-07) lets consumers choose `consonant` or `spectrum="css|swc"` per card, for Brand
  Concierge. Some Studio (internal tool) PRs adopt S2 icons. [E]
- **Express**: no `.s2` opt-in class found in `da-express-milo` (search hit only `s2a-tokens`). [E,
  search partial] Express adopts C2 tokens, not Spectrum 2. If the brief's "`.s2` opt-in" came
  from somewhere, we could not confirm it. [I]
- **Overlap.** [I] acom is the only Spectrum 2 adoption work in sight for marketing blocks. The
  M@S direction (lighter, less Spectrum runtime) supports acom's "S2 values as CSS tokens, no
  SWC by default" stance.

## 8. Architecture PRs and roadmaps (2026)

- No RFC, ADR or "proposal" PRs in Milo in 2026 (search returned none); Issues and Discussions are
  off. [E] Architecture shows up as work instead: C2 foundation (#5692, Mar), grid (#5922, May),
  viewport inheritance into `utils.js` (#6961, Nov), Forge folder (#7304, Dec), OpTel gaps (#7377,
  open).
- Activity: 263 commits to `libs/c2` in 2026 by 35 authors; 44 C2 block folders. [E]
- Public roadmaps: none in the repos. Forge's roadmap is the only one we have, and it is
  secondhand. [E]

## Summary: integrate, feed, or avoid

| Thing | Owner (role) | Do |
|---|---|---|
| Pinata gates | acom platform / automation group | **Integrate**: a contract-check gate (advisory first), contract as design context |
| Pinata adversary and vision judge | same | **Avoid duplicating** our own AI reviewer |
| `build-block-from-figma` and siblings | Milo core | **Feed**: contracts as inputs; do not ship a rival skill |
| Forge (Recast, Studio, contracts on roadmap) | design leadership + GMO engineering | **Align first**; offer acom contracts as the format |
| `update-s2a-styles` bot | Milo core, fed by this repo | **Integrate**: deliver mapped tokens here |
| Screenshot diff (#6192) | Business-team engineering | **Feed** if it revives; do not add a third visual tool |
| Nala, nala-mcp | Milo QA / test engineering | **Feed**: generate C2 Nala specs from contracts |
| helix-psi-check, preflight | Milo core | **Feed**: advisory shape and budget checks in preflight |
| Library `c2-blocks` | Milo core + authoring | **Feed**: generate Library examples from contracts |
| SWC in Milo, M@S | M@S engineering | **Avoid** pushing SWC; their direction matches ours |

## Open questions to ask in interviews

1. Who owns Pinata's gate templates, and would they take a `command` gate that runs a contract check?
2. Does Forge have a contract schema yet, and where will it live?
3. Is the `update-s2a-styles` exclusion list written down anywhere besides the script?
4. Why did #6192 stall: runners only, or the approach?
5. Do Milo core reviewers want a token lint, and would it block or warn?

# Persona: engineer on a product team that builds on Milo

Researched 2026-12-18. Milo checkout read at `context/milo` (commit 8128ea41b, 2026-12-08).
Tags: **[E]** evidenced (file, PR or doc cited), **[I]** inferred from evidence.
No individual engineers are named; roles only.

## TL;DR

- Consumer engineers follow Milo's `main` live in production. They do not pin a version. Any
  change to a shared block lands on their pages the day Milo releases. **[E]**
- Their whole loop is "branch URL plus `?milolibs=<branch>`, compare before and after." Anything
  that breaks that loop, or needs a build to see a change, is a cost they will name first. **[E/I]**
- They cannot override a Milo block by giving theirs the same name. Milo's list wins. Their tools
  are a different block name, MEP `useblockcode`, or the newer `externalLibs`. **[E]**
- Some already adopt Spectrum 2 piecemeal and opt in (Express: an `.s2` namespace behind a block
  whitelist). So S2 itself is not the objection; forced, all-at-once change is. **[E/I]**
- acom's generated block reaches into Milo's internal paths and falls back to Milo's own block.
  That is clever for a POC and a coupling a consumer will flag at once. **[E]**

---

## 1. Who they are and their day-to-day loop

**Who.** Engineers on site teams that run their own EDS repo on top of Milo's shared libs:
Creative Cloud (`adobecom/cc`, now `adobecom/da-cc`), Document Cloud (`adobecom/da-dc`, code in
`acrobat/`), Business (`adobecom/bacom`, `adobecom/da-bacom`), Express (`adobecom/da-express-milo`),
plus smaller sites (`blog`, `news`, `federal`, `edu`, `genuine`) and shared libraries such as
`event-libs` and `unity`. **[E]** (`gh api repos/adobecom/<name>`; the `da-*` repos are the
active ones, pushed in the last week.)

**Repo shape** (da-cc). Their code lives under one folder (`/creativecloud/blocks`, `/features`,
`/scripts`, `/styles`, `/deps`). Each block is a `.js` and a `.css`, named by folder. Unit tests in
Web Test Runner, end-to-end in Nala (Playwright), `npm run a11y`, ESLint and Stylelint. No build
step for blocks. **[E]** (`da-cc/CLAUDE.md`, top-level listing.)

**Config.** `scripts.js` calls Milo's `setConfig` with `codeRoot: '/creativecloud'`, `contentRoot`,
locales, `geoRouting: 'on'`, `prodDomains`, `stageDomainsMap`, commerce keys, IMS client id,
`autoBlocks`, `htmlExclude`, a `decorateArea` hook for LCP, and Milo-feature switches. Then it
imports `loadArea` from Milo and runs it. **[E]** (`da-cc/creativecloud/scripts/utils.js` ~L634–740.)

**How they get Milo.** `setLibs('/libs')`. On production hosts they always load `/libs`, which is
Milo `main`. On preview, stage, `.aem.`, `.da.` and localhost they can switch with
`?milolibs=<branch>` or `?milolibs=local` (Milo on `localhost:6456`). **[E]** (`setLibs` in
`da-cc/creativecloud/scripts/utils.js` L201–224; `da-cc/README.md` "Testing Milo Changes on CC Pages".)
So there is no version pin. Milo is a live dependency. **[E]**

**Daily loop.**
1. `aem up` on `localhost:3000`; edit block JS and CSS; reload. **[E]** (`da-cc/README.md`)
2. Push a branch; review on `https://<branch>--<repo>--adobecom.aem.page/...`. **[E]**
3. When a Milo change is involved, test their pages with `?milolibs=<milo-branch>`. **[E]**
4. PRs carry "Before / After" test URLs and a Jira link (MWPW-…). This is Milo's PR template too,
   and the EDS guidance ("include a URL ... where the reviewer can see your code in action"). **[E]**
   (`context/milo/.github/pull_request_template.md`; express #782; aem.live dev good practices.)
5. Release: Milo itself ships "[Release] Stage to Main" several times a week (Dec 2, 7, 8, 9 in the
   last two weeks), with labels such as `zero-impact`, `needs-verification`, `Ready for Stage`, and
   workflows for high-impact alerts, ServiceNow change requests and Nala on `milolibs`. **[E]**
   (`gh pr list`, `.github/workflows/`.) Consumers ride that train.

**Values they inherit from EDS.** "Keep the entire project build-less." "Keep simple things simple."
"Do not submit a pull request ... that doesn't have a green Lighthouse score." **[E]**
(aem.live, Development collaboration and good practices.)

## 2. What they need from a shared block system

| Need | Why, with evidence |
|---|---|
| **Nothing breaks without warning** | They load Milo `main` in prod, no pin. A Milo change is their change the same day. **[E]** |
| **A way to test Milo changes on their own pages** | `?milolibs=` is the whole contract for this; PRs to Milo routinely list consumer test URLs (bacom, express-milo in #4833). **[E]** |
| **Clear override points** | Block load order: Milo's block list first (`C1_BLOCKS`/`C2_BLOCKS`), then `externalLibs`, then their `codeRoot`; MEP `useblockcode` swaps a block's code per experiment. **[E]** (`libs/utils/utils.js` `getBlockData` L1464–1510; `personalization.js` L168, L927) |
| **No name collisions** | Same-name blocks lose to Milo, so they rename (event-libs renamed `card-c2` → `event-card`, `slider` → `event-carousel`; Express has `ax-columns`, `comparison-table-v2`). **[E]** |
| **Opt-in adoption** | Express brought in S2 buttons behind an opt-in `.s2` class and a block whitelist, and kept blue buttons out of scope. **[E]** (da-express-milo #675, #782, #803) |
| **Plain files they can read and hot-fix** | Their blocks are hand-written JS and CSS, debugged in the browser as served. **[E/I]** |
| **Perf they can defend** | Lighthouse green is a review gate in EDS guidance. **[E]** |
| **Docs authors and devs can find** | Milo has no Storybook; docs are the Kitchen Sink pages (Express links its own kitchen-sink page as the "Before" URL). **[E]** |

## 3. Pain points today, with evidence

1. **Shared changes break consumer layouts.** A section-metadata `grid-width` change broke bacom
   pages; bacom shipped a temporary fix in its own repo (bacom #151), Milo shipped a fix (#1440),
   then reverted it (#1534). **[E]**
2. **Reverts are routine.** 12 reverts in Milo PR titles since June 2026, including the redesigned
   homepage perf batch (#6821, "issues on real devices"), eager IMS load (three reverts, #6549,
   #6564, #6568), MEP defaults (#6766), lingo perf (#6267). **[E]** Each revert means consumers saw
   the change and then saw it go away. **[I]**
3. **Shared pieces behave differently on consumer sites.** Merch-card Spectrum icons rendered
   nothing or fell back to Spectrum 1 on consumer pages, because consumer pages lack the
   `sp-theme system="spectrum-two"` context that MAS Studio has (#6021, closed). **[E]** Spectrum
   versions mixing on one page is a live risk they have already hit. **[E]**
4. **No clean way to override a Milo block.** Same-name blocks are ignored; `externalLibs` was
   added only in Oct 2025, for Events (#4833). **[E]** On a C2 page a C1 block is refused outright
   (`data-reason: "... is a C1 block and cannot be used on C2 pages"`). **[E]** (`utils.js` L1478, L1520)
5. **They carry their own copies of shared styling.** Express cleaned up "scoped button overrides"
   in three blocks once buttons were central (#782). **[E]** That is drift living in consumer repos. **[I]**
6. **Visual regressions are caught late and by each team.** BACOM built its own screenshot-diff
   tool and offered it to Milo (#6192, closed, not merged). **[E]**
7. **The redesign blocks move fast in Milo itself.** Router-marquee overhaul merged to main
   2026-12-10; a C2 tabs animation fix 2026-12-11 (MWPW-219493); bacom blog C2 needed a regression
   PR (#7280) days after the feature. **[E]** Any rebuilt copy of these blocks is chasing a moving target. **[I]**

Note: Milo has GitHub Issues and Discussions turned off, so consumer complaints live in Jira and
Slack, not in public evidence. **[E]** This section is therefore biased to what shows up in PRs.

## 4. How they would react to the acom approach

What acom is, for this reader: each block has a hand-written `src/blocks/<slug>/<slug>.js|css`, a
`contracts/acom/<slug>/<slug>.defs.json`, Figma evidence JSON and a WORKLOG; a build folds atoms in
and writes `milo/blocks/acom-<slug>/acom-<slug>.js|css` plus a shared `acom-shared.css`. Tabs: 12 KB
source JS, 8 KB source CSS, 13 KB defs, 20 KB evidence, 21 KB worklog, and the shipped pair is
10 KB + 7 KB (raw). **[E]** (`acom/README.md`, `acom/docs/build-a-block.md`, `wc -c`.)

Objections, ranked by how fast they will come up:

1. **"Do not edit" files in a build-less world.** Their whole loop is edit, reload, compare URLs.
   A generated file they may not touch, and a build they must run, is the first thing they will
   push back on. The hot-fix answer (`docs/decisions/exceptions-and-hotfixes.md`) is a proposal;
   `milo-guard.mjs` now stops a rebuild over a hand edit. **[E for acom, I for reaction]**
   *What answers it:* show the shipped file is readable plain JS (it is: no imports, no framework);
   show a two-minute hot-fix on a branch URL with `?milolibs=`; show the guard catching it; show the
   build runs in CI so a consumer never has to run it.
2. **"Extra files per block cost speed."** Already raised by an engineer in a walkthrough. **[E]**
   (project memory.) Two readings: page speed and team speed. Page speed has evidence: 60-load
   live swaps with no measurable cost, block budgets held against Milo's size. **[E]** Team speed
   has none yet. **[I]**
   *What answers it:* a timed, side-by-side "change one thing in tabs" on Milo's block and on acom's;
   say which files are required (defs, source) and which are optional records (evidence, WORKLOG).
3. **"Who owns it, and how does it reach my site?"** The doc says landing in Milo "is not
   decided" (a folder in Milo, or a consumer's own `/blocks`). **[E]** Milo's loader gives only
   three real routes: Milo adds the name to its block list, MEP `useblockcode`, or `externalLibs`.
   **[E]** The harness swaps blocks by name in a local server (`serve-milo.mjs`, `SWAPS`), which no
   consumer has in production. **[E]**
   *What answers it:* pick one route and show it working on a consumer's branch URL.
4. **Coupling to Milo internals.** The built `acom-tabs.js` imports
   `${dir}../../../martech/attributes.js` and `../../../utils/utils.js`, and falls back to
   `${dir}tabs.js` (Milo's own tabs) for looks it does not handle. **[E]** That only works if the
   file sits at a specific depth inside Milo's `libs`. Served from a consumer's `codeRoot` or
   `externalLibs`, those paths break. **[I]**
   *What answers it:* get Milo helpers from `getConfig().miloLibs` (as consumers do), and test the
   block from a consumer origin.
5. **Drift against a moving Milo.** acom rebuilt router-marquee and tabs; Milo shipped an overhaul
   and a fix to both within days. **[E]** Consumers will ask who keeps them in step.
   *What answers it:* the drift entries in each contract plus a scheduled check against Milo `main`;
   show one real case where it caught a Milo change.
6. **Two Spectrum stories on one page.** acom uses S2 tokens and shapes, no Spectrum Web Components
   at run time; Milo merch uses `sp-*` elements; Express has its own `.s2` buttons. **[E]** After
   #6021, consumers will ask if acom's `--acom-*`/`--s2-*` tokens clash with theirs or with Milo's
   styles. **[I]**
   *What answers it:* a page with acom blocks beside Express's `.s2` buttons and a merch card, no
   leaks either way; token names prefixed and scoped.
7. **A shared sheet they did not ask for.** `acom-shared.css` (4.7 KB gzip) is injected by any acom
   block if missing. **[E]** A consumer with one swapped block pays for it. The doc says "swap a whole
   page at a time" is the goal. **[E]**
   *What answers it:* the number for one swapped block on a consumer page, against Lighthouse.
8. **Authoring must not change.** acom reads the same tables (tabs read `active tab`, `id`,
   `pretext`, section-metadata `tab`, `deeplink`). **[E]** This is a strength; lead with it.
9. **Review load.** 13 KB of defs per block is more to review than the code. **[I]**
   *What answers it:* say which contract fields a consumer reviewer must read (likely drift and
   must-keep) and which are generated.
10. **Firefox, dark mode, Milo-core review are not done.** Stated openly in `build-a-block.md`. **[E]**

## 5. What a proposal must show them

1. **One acom block on their own site**, on a branch URL, through a route Milo really supports
   (block list, MEP `useblockcode`, or `externalLibs`), with Before and After URLs like any Milo PR.
2. **Their loop unchanged**: `aem up`, `?milolibs=`, Nala, Lighthouse. No new tool on their machine.
3. **The shipped file, readable, and a hot-fix path** that takes minutes and survives the next build.
4. **Version safety**: how a change to an acom block reaches them (same Milo train, `zero-impact`
   labels, Nala on `milolibs`) and how it is rolled back.
5. **A list of what they must never depend on** (class names, CSS variables) and what is stable.
6. **Opt-in, block by block**, the way Express adopted S2 buttons. No forced site-wide restyle.
7. **Perf in their terms**: Lighthouse mobile and desktop, plus the 60-load lab numbers already in hand.
8. **Files that matter**: a one-line answer per file in `contracts/acom/<slug>/` (who writes it, who
   reads it, can I ignore it).
9. **Kitchen Sink parity**: where an author or dev reads how the block is used, since Milo has no
   Storybook and they go to Kitchen Sink first.

## 6. Open questions

- Which route to production would Milo core accept: acom blocks in Milo's `libs`, a separate
  `externalLibs` library, or per-page MEP? Each changes the coupling answer in objection 4.
- Do consumer teams ever pin Milo (a tag in `/libs`)? Evidence says no for da-cc; not checked for
  da-dc, da-bacom, da-express-milo.
- Do consumer teams want to extend acom blocks (variants, their own looks), and where would their
  contract changes live?
- Who owns a contract when CC wants a tabs change that DC does not?
- Would consumers consume the contracts at all, or only the shipped JS/CSS? If only the JS/CSS, the
  extra files are invisible to them and objection 2 shrinks.
- How do acom tokens interact with Express's `.s2` button layer and Milo's merch `sp-theme`?
- Consumer pain lives in Jira and Slack (Milo issues are off). A short interview with one engineer
  each from CC, DC, bacom and Express would confirm or kill the ranking above.

## Sources

- acom: `acom/README.md`, `acom/STATUS.md`, `acom/docs/build-a-block.md`,
  `docs/future-notes/acom-architecture-plan.md`, `acom/contracts/acom/tabs/` (defs, WORKLOG),
  `acom/milo/blocks/acom-tabs/acom-tabs.js`.
- Milo: `libs/utils/utils.js` (setConfig L470–480, C2_BLOCKS L121, getBlockData L1464, loadBlock
  L1513), `libs/features/personalization/personalization.js` (`useblockcode`),
  `.github/pull_request_template.md`, `.github/workflows/`.
- Consumer repo: `adobecom/da-cc` README, CLAUDE.md, `creativecloud/scripts/utils.js`.
- PRs: milo #1440, #1534, #4833, #6021, #6192, #6821, #7280, revert list; da-express-milo #675,
  #782, #803; event-libs #243.
- aem.live: Development collaboration and good practices.

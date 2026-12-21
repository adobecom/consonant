# Pre-mortem: a design system and architecture under adobe.com

Written 2026-12-18. Research only, no repo edits.
Frame: it is late 2028. The effort to put one design layer and a sound architecture under adobe.com,
so that redesigns get cheap, failed or stalled. Why?

Tags: **[E]** evidenced (file, PR, URL). **[I]** inferred. **[R]** recalled from general knowledge,
not re-verified in this pass. Engineers are named by role only.

This note does not repeat what `docs/future-notes/platform-proposal.md` and its six notes already
cover (the token-set objection, CSS before LCP, "generated files we can't edit", the 49 open design
decisions, the `externalLibs` route, perf proof format). Where a failure mode touches those, it says
what the proposal has **not** yet seen.

## TL;DR

- The likeliest way this dies is not technical. The work has one owner on a contract that ends in
  early March 2027, no funded team behind it, and no measured "cost of a redesign" to defend it once
  the redesign pages have shipped.
- The likeliest technical failure is the invisible plumbing. Milo's personalization (MEP) targets
  blocks by DOM position and class name, and analytics labels carry block names. A rebuilt block that
  looks identical can silently break live Target tests and split reports. Our own audit already found
  this on one block.
- The recommended route (map Spectrum 2 values into the existing `--s2a-*` names) has a sharp edge:
  because product sites load Milo `main` unpinned, a value change is a same-day restyle of every C2
  page on every site.
- Localization at adobe.com scale (96 locales, 7 right-to-left, CJK type, langstore copies, vendor
  translation) has not been tested at all. Every proof so far is English, one locale.
- Case studies agree: migrations succeed with a mandate, a funded transition team, codemods plus LLMs
  plus a hard verification gate, and a written end date for the old system. They stall on review
  capacity, a never-ending two-system period, and upstream churn.

---

## 1. Ranked failure modes

Likelihood (L) and impact (I) are 1 to 5. Score = L × I. Option tags: **C** = evolve Milo (the
recommended path), **E** = re-platform (Astro + Stacki, headless CMS). Most modes hit C; the ones
that are worse under E say so.

| # | Failure mode | L | I | Score | Options |
|---|---|---|---|---|---|
| 1 | Nobody owns it after the contractors leave | 5 | 5 | 25 | C, E |
| 2 | Invisible plumbing breaks: MEP selectors, analytics labels, regional rules | 5 | 4 | 20 | C, E (worse) |
| 3 | The "no third token set" route restyles every consumer site the same day | 4 | 5 | 20 | C |
| 4 | No one can show that redesigns got cheaper, so funding ends when the pages ship | 4 | 5 | 20 | C, E |
| 5 | Milo's C2 team moves faster and absorbs the ideas; the contract layer becomes a shadow | 4 | 4 | 16 | C |
| 6 | Experimentation fights fidelity: A/B winners and monthly design passes outrun contracts | 4 | 4 | 16 | C, E |
| 7 | The old layers are never retired; C1, C2 and acom all live on | 4 | 4 | 16 | C |
| 8 | Localization breaks at scale (RTL, CJK, string growth, langstore, translation vendors) | 3 | 5 | 15 | C, E (worse) |
| 9 | Collides with the authoring migration already under way (SharePoint to Experience Workspace) | 3 | 4 | 12 | C |
| 10 | The shared pieces that matter most (gnav, footer, M@S commerce) belong to other teams | 3 | 4 | 12 | C, E |
| 11 | Verification can't keep up: review fatigue, noisy diffs, no tests for content | 3 | 4 | 12 | C, E |
| 12 | An accessibility regression during the swap meets the EAA or an ADA demand letter | 2 | 5 | 10 | C, E (worse) |
| 13 | SEO loss: rankings drop after markup or URL changes | 2 (C) / 4 (E) | 5 | 10 / 20 | E mainly |
| 14 | Security and supply-chain review blocks new deps, CI tooling or LLM use | 3 | 3 | 9 | C, E (worse) |
| 15 | Spectrum 2 moves under the thin layer; the brand-look decision is never made | 3 | 3 | 9 | C |
| 16 | Business politics: adobe.com is EDS's showcase, so platform priorities win | 2 (C) / 5 (E) | 4 | 8 / 20 | E mainly |
| 17 | Caching and mixed versions during rollout | 2 | 3 | 6 | C, E |

### 1. Nobody owns it after the contractors leave (25)

- **What happened (2028).** The contracts, the checks, the Figma emitter and the board lived in a
  design-system repo maintained mostly by one architect. The engagement ended in March 2027. Milo kept
  the blocks that had landed and stopped running the checks. Drift came back within two quarters.
- **Evidence.**
  - [E] The engagement ends 2027-03-05 (user memory note, confirmed 2026-12-08). The alternatives
    note already says "Owned by one person today" (`platform-proposal/alternatives.md`, option 5 risk).
  - [E] Most C2 blocks have no CODEOWNERS entry (`context/milo/CODEOWNERS:143-145`). Nobody is on the
    hook for them by name, let alone for contracts outside Milo.
  - [E] Prior art in this repo: S2A was put in maintenance on 2026-12-02 (`AGENTS.md`), and S2A Studio
    "never reached real authors" (`author.md`). Two earlier layers by the same team already stopped.
  - [E] Industry: understaffing is the norm; a 2026 survey summary reports about 61% of design-system
    teams understaffed, and having a dedicated team did not by itself track with adoption
    (https://www.okoone.com/spark/product-design-research/why-your-design-system-isnt-taking-off/).
    BBC retired its shared React library (Psammead) and folded it into the one app that used it,
    noting reuse across teams "has been hard" (https://raw.githubusercontent.com/bbc/psammead/HEAD/README.md).
- **Not yet foreseen.** The proposal's path has six steps and no step that names the permanent owner
  of the contract repo, the checks in CI, or the token bot after March 2027. "Ownership after the
  engagement is the risk" is noted once and then dropped.
- **Early warning.** By end of January 2027, no Adobe employee has merged a contract change or fixed a
  failing check on their own. The handoff session with engineers is still undated.
- **Mitigation.** Make ownership step 0, not step 7. Name an Adobe team (likely Milo core plus one
  design-system lead) as owner before more blocks are built. Move every check that matters into
  Milo's own CI (lint rule, unit test, Nala) so it keeps running with no outside repo. Anything that
  only runs in our repo should be assumed dead on March 6.

### 2. Invisible plumbing breaks: MEP selectors, analytics labels, regional rules (20)

- **What happened.** Rebuilt blocks matched Figma to the pixel and passed speed checks. Weeks later
  marketing found that several Target activities had stopped changing anything, click reports for
  the hero had split in two, and a free-trial button showed in a country where a rule hides it. No
  error was ever raised.
- **Evidence.**
  - [E] MEP finds what to change by DOM shape and class name. `modifySelectorTerm` turns manifest
    terms like `marquee1`, `section3`, `row2`, `col1`, `primary-cta` (`strong a`), `secondary-cta`
    (`em a`) and `any-marquee` (`[class*="marquee"]`) into CSS selectors with `:nth-child`
    (`context/milo/libs/features/personalization/personalization.js` ~L606-650). A rebuilt block with
    a different class name, row structure or CTA markup no longer matches. The manifest fails quietly.
  - [E] Analytics labels carry block names and positions: `daa-lh="b3|homepage-brick|…"` on every
    block, `daa-ll` with two levels, combined up the tree and truncated at 100/250 characters
    (`context/milo/libs/martech/attributes.md`). 369 `daa-` uses across 35 files in Milo libs.
  - [E] Our own audit of one block (router marquee) found seven missing behaviors: no "slide seen"
    event, labels not normalized across languages, tracking named `acom-rm-…` instead of `rm-…`
    ("so reports would split"), no MEP tag or preview event, the Korea free-trial rule not applied,
    federated icon paths not rewritten, labels not localized
    (`docs/future-notes/spectrum2-poc-pushback-and-answers.md` §4; `acom/STATUS.md:498` "Open: Korea
    free-trial rule and MEP preview clone event").
  - [E] Adobe's own Activity Map docs warn that region logic depends on DOM ids and classes and that a
    bad return "clears all Activity Map context data"
    (https://experienceleague.adobe.com/en/docs/analytics/implementation/vars/functions/activitymap-region).
- **Not yet foreseen.** The proposal treats "authoring unchanged" as the compatibility bar. The real
  bar is "authoring, personalization manifests, Target activities, analytics dashboards and regional
  rules unchanged". Those manifests and dashboards are owned by marketing ops, not engineering, and
  live outside any repo. Nobody has an inventory of which live MEP manifests point at which blocks.
- **Early warning.** A rebuilt block ships with any `acom-` prefix in a class or tracking label. Any
  MEP manifest row whose selector names a swapped block. A dip in a block's click count the week of a
  swap.
- **Mitigation.** Keep Milo's block name, class names, row and column structure and CTA markup
  exactly; treat them as part of the contract ("must keep" section). Generate a parity test per block
  from Milo's own block (same `daa-*` output for the same authored table, same result for a sample of
  real MEP selectors). Before each swap, export every live MEP manifest and Target activity that
  references the block and run it against the new DOM. Get marketing ops and the analytics owner to
  sign the swap, not just engineering.

### 3. The "no third token set" route restyles every consumer site the same day (20)

- **What happened.** To avoid a third token set, Spectrum 2 values were mapped into existing `--s2a-*`
  names and shipped through the token-sync bot. That PR changed the look of every C2 page on CC, DC,
  Business and Express the same afternoon. Two product teams filed regressions, the PR was reverted,
  and Milo core put token changes under a freeze.
- **Evidence.**
  - [E] Consumers load Milo `main` with no pin; `?milolibs=` exists only for preview
    (`platform-proposal/milo-consumer.md` §1, `da-cc/creativecloud/scripts/utils.js` `setLibs`).
  - [E] "Milo is a hot repo, meaning all changes on main are immediately available in production"
    (`context/milo/CONTRIBUTING.md`).
  - [E] Shared changes already broke consumer layouts: bacom #151, milo #1440 then revert #1534. BACOM
    built its own screenshot-diff tool (#6192). 71 reverts in Milo's log since 2025-01-01 (git log).
  - [E] The token bot already excludes tokens "waiting for some clarity"
    (`.github/workflows/update-s2a-styles.js:22-53`). Value changes are the sensitive part.
- **Not yet foreseen.** The proposal frames the bot PR as the low-risk path. It is low-risk for names,
  high-risk for values. A value change through shared names is a global visual change with no opt-in,
  which contradicts the proposal's own "opt in per block, per page" rule.
- **Early warning.** Any token PR whose diff changes a value, not just adds a name. A request for
  the `high-impact` label on a token PR.
- **Mitigation.** Split the token work in two: names that map with identical values go through the
  bot; any value that differs gets a new scoped name used only by opted-in blocks, or a page-level
  switch (the `foundation: c2` metadata precedent). Run consumer screenshot diffs on each product
  team's top pages via `?milolibs=` before every token PR, and publish the picture list.

### 4. No one can show that redesigns got cheaper (20)

- **What happened.** The redesign's 12 pages shipped on time with Milo's own blocks. In the 2027
  budget review, leadership asked what the design system saved. The answer was overlay pictures and
  a contract count. The work was not funded for the next year.
- **Evidence.**
  - [E] "A redesign is a token change" has no picture yet (`designer.md` §2, C2-20). No baseline
    exists for what a redesign costs today (hours per block, per page, per locale).
  - [E] Leadership measures delivery dates: Milo leadership's question is "Does this slow C2 down?"
    (`platform-proposal.md` §2). The perf standard is CWV (memory note on Adobe perf standard). Neither
    is a system metric.
  - [I] When the redesign pages are live, the urgency that funded the side work ends.
  - [E] Salesforce's guidance on Lightning: migrating with no business reason was the common failure;
    the move should be the "how", not the "why"
    (https://trailhead.salesforce.com/es/trailblazer-community/feed/0D53A00004szKzASAU).
- **Not yet foreseen.** The goal statement is "redesigns get cheap", but no step in the plan measures
  a redesign. The proof is fidelity and speed, which leadership already gets from Milo.
- **Early warning.** The final readout (March 2027) has no before/after hours or cycle-time number.
- **Mitigation.** Pick one real upcoming design change (a monthly plans-page pass, or the next
  homepage refresh) and time it both ways: Milo today vs contract route. Record designer and engineer
  hours, days from Figma change to live page, and number of locales touched. One honest number beats
  ten overlays.

### 5. Milo's C2 team moves faster and absorbs the ideas (16)

- **What happened.** Milo's own `build-block-from-figma` skill got better each month. C2 shipped 89
  commits in a single month. By mid-2027 the C2 team had its own lint for tokens and its own visual
  checks. The outside contract layer was always a few weeks behind the block it described and was
  quietly dropped.
- **Evidence.**
  - [E] 250 commits from 32 people under `libs/c2` since March 2026; peaks of 45 and 89 a month
    (`milo-history.md`). Router marquee overhauled 2026-12-10, tabs fixed 2026-12-11, days after acom
    rebuilt both (`milo-consumer.md` §3.7).
  - [E] Milo ships Claude skills for Figma to block (#5852, #5872) and a contract-check workflow,
    "Pinata" (#7160, not read in depth).
- **Not yet foreseen.** The proposal frames contracts as "inputs to Milo's skill". It doesn't say what
  happens if Milo just copies the useful checks and declines the contract files. That outcome is
  arguably a win for adobe.com, but it is a stall for this effort if success is measured as "our
  pipeline in use". Also: "Pinata" may already be a competing contract check; nobody has read it.
- **Early warning.** Pinata, or a new Milo lint, covers token use or Figma parity without any input
  from this repo. A Milo PR re-implements a check we have.
- **Mitigation.** Read #7160 now. Define success as "adobe.com has the checks", not "adobe.com runs our
  pipeline". Offer the checks as small PRs to Milo, owned by Milo. Keep only what Milo can't hold
  (Figma evidence extraction, the Figma emitter) outside.

### 6. Experimentation fights fidelity (16)

- **What happened.** The redesign pages were A/B tested constantly. Winning variants were authored as
  MEP fragments and Target offers, not as Figma changes. Designers then redrew the winner a month
  later ("Post-Test Updates"). Contracts pinned to Figma frames were wrong most of the time, and the
  1 px overlay checks failed on the live page by design.
- **Evidence.**
  - [E] Plans pages carry frames named "Post-Test Updates", "December 2026 Updates", "Updates
    11/12/26"; tabs inactive color has two specs, 48% and 64% (`designer.md` §1).
  - [E] MEP and Target change pages per audience at run time (`libs/features/personalization/`;
    pricing metadata `target on`, `author.md` §1).
  - [E] Our lab could not reproduce a phone layout shift because it depended on Target answers
    (`acom/STATUS.md:15`).
- **Not yet foreseen.** "Figma is the target" assumes one target. On adobe.com the target is a
  distribution of variants by audience, region and test arm. A contract per block has no way to say
  "variant B is allowed to differ, until the test ends".
- **Early warning.** Overlay checks marked KNOWN for reasons that are really "a test is running".
- **Mitigation.** Add a test-variant field to contracts (allowed ranges, owner, end date). Check the
  control arm against Figma; check test arms only for a11y, speed and plumbing. Ask the
  experimentation owner how often a winner changes block shape versus copy.

### 7. The old layers are never retired (16)

- **What happened.** acom blocks arrived as opt-in versions. C1 blocks (130) were never removed
  because removing them meant re-authoring pages in every locale, and the wiki says the proposer owns
  that migration. In 2028 Milo carries C1, C2 and the new layer. The page weight and review cost went
  up, the opposite of the goal.
- **Evidence.**
  - [E] 130 C1 blocks next to 44 C2; C2 is a metadata-switched fork, not a migration
    (`milo-history.md`). The wiki: breaking changes are owned by the proposer, with GWP and SEO
    sign-off; bulk SharePoint edits "can often create corrupt Word documents".
  - [E] Microsoft Fluent supports v8 and v9 side by side and ships shims "to defer the cost of updating
    many call sites"; shims cost bundle size (https://npmjs.com/package/%40fluentui%2Freact-migration-v8-v9).
    No end date for v8 was found. [R] Salesforce Classic still runs nearly a decade after Lightning
    launched; Salesforce eventually turned Lightning on for all orgs by default.
- **Not yet foreseen.** "Every proposal names what it retires" is a principle, not a plan. Nobody has
  priced retirement: pages per C1 block, per locale, and who re-authors them.
- **Early warning.** The first acom block ships and the Milo block it replaces has no removal date.
- **Mitigation.** For each block swap, write the retirement ticket at the same time with a date, an
  owner, a page count from the query index, and a codemod for the authored table where the shape
  changes (or a rule that the shape never changes, so retirement is code-only).

### 8. Localization breaks at scale (15)

- **What happened.** The English pages were perfect. German headings wrapped to four lines in the
  marquee, Japanese text used the wrong line height, Arabic and Hebrew pages mirrored the layout but
  not the carousel arrows, and a translation vendor's connector choked on a renamed table row. Each
  fix had to be repeated in dozens of langstore copies.
- **Evidence.**
  - [E] Milo knows 96 locales, 7 of them right-to-left (`libs/utils/locales.js`); `dir` is set from
    metadata or locale (`utils.js` ~L489-493). Regional variants via MEP Lingo (`libs/features/mep/README.md`)
    and federated content (`utils.js` ~L544-660). Localization tools in `tools/loc/`, Sidekick Localize,
    rollout block (`author.md` §1).
  - [E] Adobe told Summit 2024 that adobe.com standardized on EDS across "30,000 pages globally and over
    75 regions" (https://business.adobe.com/summit/2024/sessions/mastering-the-cms-maze-how-adobecom-standardizes-f-s411.html).
  - [E] Every acom overlay and speed proof is on en-US pages. `check-atoms-browser.mjs` checks ltr and
    rtl for atoms only (`acom/STATUS.md:75`). CJK type sizes are an open note (`acom/STATUS.md:511`).
  - [I] Any change to a table's shape repeats in every locale copy (`author.md` §3, "none found
    publicly").
- **Not yet foreseen.** The 1 px standard is a single-locale standard. Translation vendors and
  translation memory work on the authored document; a renamed row or a new required field is a
  re-translation cost billed per word per locale.
- **Early warning.** A swapped block has not been rendered in German, Japanese and Arabic before it
  ships. Nobody can say how many locale copies the homepage fragments have.
- **Mitigation.** Add three locales to every overlay and speed run: a long-string language (de), a CJK
  language (ja) and an RTL language (ar or he). Set a pass rule for 35% string growth. Ask the
  localization lead how the vendor connector treats table rows, and freeze table shapes as part of the
  contract.

### 9. Collides with the authoring migration already under way (12)

- **What happened.** In 2027 adobe.com moved more content from SharePoint Word to Experience
  Workspace. That team changed how blocks are stored and previewed. Block shape checks written for
  Word tables had to be rewritten; Library examples for `.docx` stopped mattering.
- **Evidence.**
  - [E] DA was renamed Experience Workspace; "works only with the document-based EDS repository"
    (https://www.aem.live/docs/ew/da-is-ew). The active consumer repos are the `da-*` ones
    (`milo-consumer.md` §1). The Sidekick Library only includes `.docx` (`author.md` §3).
  - [E] Tools in this space die: Netlify Visual Editor (ex-Stackbit) deprecated 2026-11-10, end of
    life 2027-02-08 (`alternatives.md` 3a).
- **Not yet foreseen.** Two migrations at once (design layer and authoring tool) on the same pages,
  owned by different teams, with no shared schedule.
- **Early warning.** A Milo PR changes how DA/EW stores block tables or adds a block model format.
- **Mitigation.** Ask the EW owner for their 2027 plan before designing option D. Emit block field
  definitions in whatever format EW uses rather than inventing one.

### 10. The shared pieces that matter most belong to other teams (12)

- **What happened.** The global nav, footer and merch cards appear on nearly every page and define the
  brand more than any marketing block. They belong to the federal-nav team and the commerce (M@S)
  team, who had their own roadmaps. The redesign stayed "cheap" only for the blocks in between.
- **Evidence.**
  - [E] CODEOWNERS gives gnav and footer to a federal-nav team, commerce and merch to a commerce team,
    personalization to a MEP squad (`milo-platform.md` §1). `global-navigation.js` is 2,181 lines.
  - [E] Merch cards are Lit and Spectrum Web Components, built in M@S Studio, and already showed
    Spectrum-version clashes on consumer pages (#6021).
  - [E] The likeliest cause of the 206 ms desktop INP is the global nav's mega menu (`acom/STATUS.md:15`).
  - [I] Pricing display carries legal text (tax-inclusive labels, regional rules, the Korea free-trial
    rule) that the commerce team owns.
- **Mitigation.** Get the federal-nav and M@S owners into the first interviews. Agree that they consume
  the same tokens, even if they never use contracts.

### 11. Verification can't keep up (12)

- **What happened.** LLM tooling made blocks and content changes fast. Review did not scale. Visual
  diffs on live pages were noisy (carousels, video, personalization), reviewers started approving
  diffs without looking, and a real regression went out with the noise.
- **Evidence.**
  - [E] Google's report on LLM migrations: "LLMs alone through simple prompting is not sufficient for
    anything but the simplest of migrations"; review capacity was the bottleneck, so they capped
    changes per week; 80% of landed code fully AI-authored in one migration; 87% committed unchanged in
    another (https://arxiv.org/html/2501.06972v1).
  - [E] Slack's Enzyme migration: AST codemod alone about 45%, LLM alone 40-60%, hybrid about 80% on
    selected files; all code human-reviewed
    (https://slack.engineering/balancing-old-tricks-with-new-feats-ai-powered-conversion-from-enzyme-to-react-testing-library-at-slack/).
  - [E] Practitioners report that noisy visual tests train reviewers to approve without looking
    (https://dev.to/mihail_147bfaf4bbb8ec9949/stop-trusting-screenshots-why-visual-regression-monitoring-cries-wolf-and-how-to-fix-it-25j1).
  - [E] Authored content has no build or unit test to catch a bad bulk edit (Milo wiki, Breaking changes).
- **Mitigation.** See section 3 (patterns). In short: deterministic generators first, LLM only for the
  remainder, a validator the LLM output must pass, frozen fixtures, and a fixed human sampling rate.

### 12. An accessibility regression meets the law (10)

- **What happened.** A rebuilt tab and carousel lost keyboard focus order on phone. An EU consumer group
  filed under national EAA law; a US demand letter followed. Legal put a hold on all block swaps.
- **Evidence.**
  - [E] The EAA applies from 28 June 2025. Enforcement so far is mostly warnings, with the first public
    fines in Czechia and German warning letters to e-commerce sites; fine ceilings vary by country
    (https://www.deque.com/blog/early-signs-of-eaa-enforcement-across-europe/,
    https://www.taylorwessing.com/en/insights-and-events/insights/2026/03/the-eaa-takes-shape).
  - [E] Milo itself reverted a carousel accessibility rework from stage and prod (`30de9f59d`).
- **Not yet foreseen.** A swap is a legal change of state for each locale's site, and the
  accessibility statement may need to change too. Who signs that?
- **Mitigation.** Zero-regression a11y is already in the contract rules. Add: screen-reader runs on real
  devices for each swap, the a11y owner in the sign-off, and a check that the accessibility statement
  still holds.

### 13. SEO loss (10 for C, 20 for E)

- **What happened (E).** The Astro or headless move changed URLs and internal links in some locales,
  hreflang clusters broke, and redirects lagged. Organic traffic fell and took months to come back.
- **What happened (C).** Smaller: a rebuilt block changed heading levels, hid tab content from the
  initial HTML, or dropped structured data from `seotech`.
- **Evidence.**
  - [E] Migration "hangover" drops of 50%+ are documented; one case delayed redirects by 8 weeks and
    was still down 50% seven months later
    (https://www.searchenginejournal.com/what-is-a-migration-hangover-traffic-drop-how-do-you-avoid-it/).
  - [E] Milo has `seotech` (structured data from a service), `jsonld-graph-manager`, canonical handling
    (`utils.js:1344`) and duplicate-H1 warnings (`decorate.js`, `author.md` §3).
  - [E] Milo's own ranking: visitors > SEO > authors > developers (wiki).
- **Mitigation.** For C: add heading outline, crawlable text and JSON-LD equality to the parity test.
  For E: this alone should rule it out unless URLs, hreflang and canonicals are generated from today's
  query index and diffed before cutover.

### 14. Security and supply-chain review blocks new pieces (9)

- **What happened.** Adding Spectrum 2 packages, contract tooling in CI and LLM-assisted generation
  needed security review. npm worms in 2025 made reviewers stricter. The pipeline waited months.
- **Evidence.**
  - [E] Milo vendors deps as committed minified files, updated by hand (`libs/deps/`, Dependabot fix
    #7169). The token bot pins a tarball by SHA-256 (`update-s2a-styles.js`).
  - [E] The "Shai-Hulud" npm worm compromised hundreds of packages in 2025, flagged on socket.dev even
    for a Fluent UI migration package listing
    (https://socket.dev/npm/package/@fluentui/react-migration-v8-v9/overview/0.0.0-nightly-20251126-0406.1).
  - [I] Adobe has rules about sending internal code to outside LLM services.
- **Mitigation.** Ship only committed, pinned, SHA-checked files into Milo, as the token bot does.
  Ask security now which LLM services and CI tools are approved for Adobe code.

### 15. Spectrum 2 moves; the brand-look decision never comes (9)

- **Evidence.** [E] 6 leadership questions on Spectrum 2's look, 0 answered in 15 days (`designer.md`).
  [E] Shopify deprecated Polaris React in favor of web components; consumers were told it "won't be
  updated" (https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react). A thin layer
  over someone else's system inherits their breaking changes.
- **Mitigation.** Pin S2 (already done in `acom/source/s2/`), track its releases, and settle the brand
  questions once as a batch with a deadline.

### 16. Business politics (8 for C, 20 for E)

- **Evidence.** [E] adobe.com is a named showcase for EDS ("one of the most highly visited sites in
  the world", Summit 2024 S411). [I] Any non-Adobe stack (Astro, Stacki, a third-party CMS) for
  adobe.com reads as a product statement against AEM. For C, the risk is the reverse: the platform team
  must showcase new EDS features (EW, AI assistants), and those win priority over a design layer.
- **Mitigation.** Frame the work as what makes adobe.com a better EDS reference (contracts feed EW
  field models), not as a design-system project.

### 17. Caching and mixed versions (6)

- **Evidence.** [E] EDS push invalidation purges the production CDN on `main` changes, by URL and cache
  tag; it works only for bring-your-own CDN setups
  (https://www.aem.live/docs/setup-byo-cdn-push-invalidation). [I] During a rollout, cached HTML,
  cached fragments (gnav, federal) and new block JS can disagree for a window.
- **Mitigation.** Blocks must render correctly against both old and new authored HTML, and roll back by
  code alone.

---

## 2. Case-study lessons

| Case | What worked | What failed or stalled | Lesson for adobe.com |
|---|---|---|---|
| GOV.UK transition, 300 sites to 1 in 15 months (2013-14) | Central mandate and a dedicated transition team; exemplars first | The publishing-platform rebuild after it ran years; in June 2016 14 of 21 formats were still to go; the most-used formats took up to 60 hours each to republish | A mandate plus a funded team moves sites. The content republish is the long tail; price it up front. [E] https://insidegovuk.blog.gov.uk/2014/12/19/300-websites-to-just-1-in-15-months, https://insidegovuk.blog.gov.uk/2016/06/30/migration-update-june-2016/ |
| GOV.UK Whitehall to the Design System (2022-24) | Users kept working during the change; 10+ small releases | Took 1.5 years for one tool | Small, reversible releases beat a big switch. [E] https://insidegovuk.blog.gov.uk/2024/02/08/moving-our-most-used-publishing-tool-to-the-gov-uk-design-system |
| BBC (Psammead to Simorgh) | Co-owned design system inside the app that uses it; simple components first | Shared package library retired; cross-team reuse "has been hard" | Put the system where the code lives (Milo), owned by the people who ship. [E] Psammead README; https://medium.com/bbc-product-technology/new-world-service-front-pages-lessons-from-our-first-steps-d54d02b2079d |
| IBM Carbon v10 to v11 | `@carbon/upgrade` CLI with named codemods, dry run by default; token renames kept values and roles | Figma kit migration manual; not everything automated | Rename without changing values first; change values separately. Ship codemods with every breaking change. [E] https://carbondesignsystem.com/migrating/guide/develop |
| Atlassian tokens | Codemod suggests tokens by context; ESLint and Stylelint rules enforce tokens; a rule blocks new fallbacks after migration | Codemod only suggests; manual review required | The lint rule, not the codemod, is what keeps a migration done. [E] https://atlassian.design/foundations/tokens/migrate-to-tokens |
| Shopify Polaris | Incremental: React and web components side by side; AI toolkit for upgrading extensions | React library deprecated, consumers complained of missing features | Upstream systems change under you; a thin layer must budget for it. [E] shopify.dev migration guide; community thread |
| Microsoft Fluent v8 to v9 | Side-by-side support and shims | Shims cost bundle size; no clear end date for v8 | Coexistence without a date becomes permanent. [E] npm `@fluentui/react-migration-v8-v9` |
| Salesforce Lightning | Rollout guidance, champions, per-user switching | Years of dual running; "migrating with no why" was common | Tie the move to a business outcome, not to the new system. [E] Trailhead community; [R] default-on later |
| Airbnb Enzyme to RTL (3.5K files) | Step pipeline, each step validated, retries with error context, rich prompts; 6 weeks vs 1.5-year estimate | About 3% left for humans | LLMs work when every step has a machine check. [E] https://www.infoq.com/news/2025/03/airbnb-llm-test-migration/ |
| Slack Enzyme to RTL | Hybrid AST plus LLM about 80% on selected files | AST alone 45%; LLM alone 40-60%; counted only passing tests | Deterministic first, LLM for the rest; feed the LLM the AST output. [E] Slack engineering blog |
| Google internal migrations | LLM plus AST plus build and test validation; human review by code owners | Review capacity bottleneck; changes throttled per week; quality long-term unknown | Plan for reviewers, not for generation speed. [E] https://arxiv.org/html/2501.06972v1 |
| Milo itself | Opt-in via `foundation: c2` metadata; fast reverts; stage-to-main gates | Add-beside, never remove: C1 and C2 both live; 71 reverts since 2025 | The cheapest proven switch on adobe.com is page metadata. Retirement needs its own owner. [E] `milo-history.md` |

### Patterns for getting repeatable, verifiable results from LLMs at scale

These come from the Google, Airbnb and Slack reports and from this repo's own method. Each is a
rule the pipeline can enforce, not a hope.

1. **Deterministic first.** Use codemods, AST transforms or plain generators for everything a rule can
   express (token renames, class names, table-to-field mapping). Give the LLM only the remainder.
   Slack: 45% by AST, then 80% with the LLM on top.
2. **A schema the output must fit.** The block contract (fields, variants, tokens, must-keep DOM) is
   the schema. Reject output that doesn't validate before any human sees it.
3. **Machine checks at every step.** Build, unit test, lint (no primitives, no literals), a11y (axe),
   size budget, and the parity test from failure mode 2 (same `daa-*`, same MEP selector matches, same
   heading outline). Airbnb's pipeline would not move a file to the next step until it passed.
4. **Golden fixtures.** Freeze real authored tables from live pages (several locales) and their
   expected DOM. Regenerate and diff on every change. This repo already does this for some blocks
   (`acom/contracts/acom/pricing/fixtures/live-page.plain.html`).
5. **Stable visual diffs.** Freeze time, video, carousel position and personalization (`?martech=off`)
   before screenshots. Diff the control arm only. Track the false-positive rate; if reviewers approve
   more than a set share of diffs with no change, the threshold is wrong.
6. **Fixed human sampling.** Review 100% of the first batch, then a fixed random sample (for example
   10%) plus 100% of anything a check flagged, plus every page in the top traffic tier. Log the sample
   and the defects found; raise the rate if defects appear.
7. **Throttle to review capacity.** Google capped changes per week. Do the same: batch size set by
   how many swaps Milo reviewers and marketing ops can sign, not by how fast blocks generate.
8. **Same input, same output.** Pin the model version and prompt, store them with each generated file,
   and prefer generators that don't call a model at build time. A rerun must give the same file.
9. **Reversible by code alone.** Every swap must roll back without touching content.

---

## 3. Questions nobody has asked yet

1. Who owns the contract repo, the checks and the token bot on 2027-03-06? Is there an Adobe headcount
   line for it?
2. How many pages and locale copies use each block? (Summit 2024 said 30,000 pages and 75+ regions;
   the brief says hundreds of thousands to millions. Which is it, counting langstore and every site?)
3. Which live MEP manifests and Target activities reference the blocks we plan to swap? Who owns them?
4. Which Adobe Analytics or CJA reports and dashboards key on block names, `daa-lh` values or class
   names? Who would notice if they split?
5. What does a redesign cost today, in hours and days, from Figma change to live page in all locales?
6. How do translation vendors and translation memory treat table rows and block names? Does a renamed
   row cost a re-translation?
7. What is the 2027 plan for Experience Workspace at adobe.com, and will block storage change?
8. What is "Pinata" (#7160), and does it already do part of what our contracts do?
9. Who signs off a block swap for legal: accessibility statement, regional rules (Korea free trial),
   pricing text?
10. Would Milo core accept a token value change through shared names, or only new names?
11. Do the federal-nav and M@S teams plan to adopt the same tokens, and on what schedule?
12. How often does an A/B winner change a block's shape, not just its copy?
13. Which LLM services and CI tools has Adobe security approved for adobe.com code?
14. When a C1 block is retired, who re-authors its pages in every locale, and who pays?
15. If Milo adopts our checks but not our contracts, is that success? Who decides?

## Sources (outside this repo)

- Google, "How is Google using AI for internal code migrations?" https://arxiv.org/html/2501.06972v1
- Airbnb test migration (InfoQ): https://www.infoq.com/news/2025/03/airbnb-llm-test-migration/
- Slack Enzyme to RTL: https://slack.engineering/balancing-old-tricks-with-new-feats-ai-powered-conversion-from-enzyme-to-react-testing-library-at-slack/
- Carbon migration guide: https://carbondesignsystem.com/migrating/guide/develop ; `@carbon/upgrade` https://npmjs.com/package/@carbon/upgrade
- Atlassian migrate to tokens: https://atlassian.design/foundations/tokens/migrate-to-tokens
- Shopify Polaris migration: https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react
- Fluent v8 to v9 shims: https://npmjs.com/package/%40fluentui%2Freact-migration-v8-v9
- GOV.UK: https://insidegovuk.blog.gov.uk/2014/12/19/300-websites-to-just-1-in-15-months ; https://insidegovuk.blog.gov.uk/2016/06/30/migration-update-june-2016/ ; https://insidegovuk.blog.gov.uk/2024/02/08/moving-our-most-used-publishing-tool-to-the-gov-uk-design-system
- BBC Psammead: https://raw.githubusercontent.com/bbc/psammead/HEAD/README.md
- Salesforce Lightning community post: https://trailhead.salesforce.com/es/trailblazer-community/feed/0D53A00004szKzASAU
- EAA enforcement: https://www.deque.com/blog/early-signs-of-eaa-enforcement-across-europe/ ; https://www.taylorwessing.com/en/insights-and-events/insights/2026/03/the-eaa-takes-shape
- SEO migration hangover: https://www.searchenginejournal.com/what-is-a-migration-hangover-traffic-drop-how-do-you-avoid-it/
- Activity Map region: https://experienceleague.adobe.com/en/docs/analytics/implementation/vars/functions/activitymap-region
- EDS push invalidation: https://www.aem.live/docs/setup-byo-cdn-push-invalidation
- adobe.com on EDS (Summit 2024 S411): https://business.adobe.com/summit/2024/sessions/mastering-the-cms-maze-how-adobecom-standardizes-f-s411.html
- Design-system adoption (survey summary): https://www.okoone.com/spark/product-design-research/why-your-design-system-isnt-taking-off/
- Visual-test review fatigue: https://dev.to/mihail_147bfaf4bbb8ec9949/stop-trusting-screenshots-why-visual-regression-monitoring-cries-wolf-and-how-to-fix-it-25j1

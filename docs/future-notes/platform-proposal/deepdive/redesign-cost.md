# What an adobe.com redesign costs, and what gets a design system funded

Written 2026-12-18. Labels: **[E]** evidenced (a command, file, PR or URL you can re-run), **[I]** inferred
(my reading or an assumption, stated). Engineers and approvers are counted, never named.
Data scripts and raw pulls are in the same scratchpad folder (`c2prs.json`, `fnd.json`, `sr.json`, `f5692.tsv`).

## TL;DR

- **C2 so far cost about 100 engineer-months of Milo engineering (range 75 to 130), roughly 8 engineer-years,
  over 12 months.** With design, PM, QA and authoring on top, the whole program is likely 150 to 250
  person-months. [E] for the activity counts, [I] for the conversion.
- **It reached very few pages.** About a dozen page templates per locale are on C2. The sitemaps list about
  5,700 US pages and about 127,000 localized URLs, so C2 covers well under 1% of pages. [E] sample + sitemaps
- **The next redesign, done the same way, costs about 300 person-months for 1,000 pages (base case).
  With one token and contract layer underneath, about 170, falling to about 120 if 70% of the change is
  expressible as tokens. A re-platform costs about 1,000.** [I] model below
- **Why C2 won't make the next one cheaper:** about half of the visual values in C2 block CSS are literals
  (1,321 px values and 103 hex colors against 1,484 token references), so a token change alone can't
  restyle a C2 page. And 42 of 44 C2 blocks have no code owner. [E]
- **What gets it funded elsewhere:** a platform event already under way, one executive sponsor, a central
  funded team, and metrics leadership already tracks (speed, cost, NPS). The top cited reason systems fail
  is "no executive champion" (Sparkbox 2018). [E] sources in section 4

---

## 1. Cost of C2 so far

### 1.1 What the git and PR history shows

All from `context/milo` (full history, not shallow; last commit 2026-12-08) and `gh` on adobecom/milo.

| Measure | Value | Source |
|---|---|---|
| Foundation branch opened | 2025-12-03 (first commit on PR #5692) | [E] `gh api .../pulls/5692/commits` |
| Foundation PR #5692 | 206 commits (188 non-merge), 13 authors, +15,457 / −2,197 lines, 72 files; merged 2026-03-30 | [E] |
| Where the foundation work actually happened | 175 of 188 commits in March 2026, 12 in February, 1 in December. Sub-PRs into the branch: 137 merged by 13 authors, 2026-02-18 to 03-30 (7 weeks) | [E] `fnd.json` |
| Foundation person-weeks (commit activity) | 46 person-weeks over 8 calendar weeks | [E] |
| After launch (2026-03-30 to 12-07), PRs touching `libs/c2` | 250 PRs, 32 authors, 33 active weeks of 36 | [E] `git log -- libs/c2` + GraphQL |
| By month (main) | Apr 7 · May 10 · Jun 18 · Jul 16 · Aug 22 · Sep 45 · Oct 89 · Nov 34 · Dec 9 | [E] |
| "Site Redesign" label | 407 merged PRs, 19 authors, 2026-04-28 to 12-10 (label not used before launch) | [E] `sr.json` |
| All C2 PRs combined (foundation sub-PRs + label + `libs/c2`), deduplicated | **698 PRs, 36 distinct authors, 438 person-active-weeks** | [E] |
| Lines changed in `libs/c2` on main | +69,522 / −29,454 (blocks +64,592 / −28,546; styles +4,307 / −841) | [E] `git log --numstat -- libs/c2` |
| Lines in the same commits outside `libs/c2` | +85,629 / −10,137, inflated by personalization test files, the lockfile and tests | [E] |
| What exists today in `libs/c2` | 44 blocks, 37,587 lines of JS and CSS (CSS 20,161; JS 17,426), plus ~7,000 lines of C2 tests | [E] |
| Tokens | 430 `--s2a-*` tokens in `s2a-tokens.css`; 560 custom properties in C2 `styles.css` | [E] |
| Share of Milo's work | 250 of 887 PRs merged to stage since 2026-03-30, about 28% | [E] GitHub search |
| PR cycle time | median 3 days open to merge, 75th percentile 6 | [E] |
| Review load | 837 approvals on 251 C2 PRs on main; 57 distinct approvers; every PR had at least 2; the top 5 approvers gave 51% | [E] |
| Reverts | 3 of 251 C2 PRs on main (1.2%), including the homepage speed batch (#6821) | [E] |

What the history does not show [I]: design, product and QA time; authoring; work in the consumer repos
(homepage, cc, dc, bacom) that ship C2 pages; the S2A token pipeline built in this repo; and any work before
2026-02-18 that never reached a PR (December to February was mostly invisible in git, likely design and spikes).

### 1.2 Turning it into engineer-months

Three methods, so no single assumption carries the answer. 1 engineer-month = 4.33 weeks = 21.7 working days.

| Method | Calculation | Engineer-months |
|---|---|---|
| A. Activity | 438 person-active-weeks (a person counts for a week if they had a C2 PR open or merged). Credit each active week at 0.6 to 1.0 of a full week → 61 to 101. Add review (about 1,100 approvals at 1 to 2 hours → 7 to 14) and pre-PR foundation work (Dec to mid-Feb, 3 to 6 people part-time → 8 to 15). | **76 to 130** |
| B. Staffing | 13 people were active 15 or more weeks (a core team); 23 more were active 1 to 12 weeks (114 person-weeks in total). Core: 13 × about 9 months × 0.6 to 0.8 → 70 to 94. Long tail: 114 weeks → about 26. Pre-PR foundation: 8 to 15. | **104 to 135** |
| C. Output | About 44,600 lines of finished JS, CSS and tests in C2 today. At 15 to 30 finished lines per engineer-day (production web code, including rework, review and QA fixes) → 1,490 to 2,970 days. | **69 to 137** |

**Estimate: about 100 engineer-months (range 75 to 130), about 8 engineer-years.** The three methods agree
within about 30%. [I]

Whole program [I]: marketing-site programs usually carry one design, PM or QA person for every two to three
engineers. That puts the total at **150 to 250 person-months**. At an assumed blended, loaded cost of $15,000
to $20,000 per person-month (a mix of US and lower-cost locations), that's about **$1.5M to $2M for the Milo
engineering alone** and **$2.3M to $5M for the whole program**. The dollar rate is an assumption, not
evidence; swap in Adobe's own rate.

### 1.3 Content side: how many pages are C2

**Sample** (plain `curl`, default user agent, 2026-12-18; `<meta name="foundation" content="c2">`) [E]:

| On C2 | Not on C2 |
|---|---|
| /products/photoshop, /products/premiere, /products/firefly, /acrobat, /acrobat/pricing, /creativecloud/all-apps, /uk/, /de/, /jp/, /fr/products/photoshop, /de/products/photoshop, /jp/acrobat, /in/products/premiere | /products/illustrator, /products/indesign, /products/aftereffects, /products/photoshop-express, /products/substance3d, /products/photoshop/ai, /products/illustrator/plans, /products/photoshop/plans, /creativecloud, /creativecloud/plans, /creativecloud/photography, /creativecloud/business, /creativecloud/buy/students, /products/catalog, /acrobat/acrobat-pro, /ai/overview, /express/, /fonts, /education, /about-adobe |

- 13 of 33 sampled pages are C2. The sample was picked from flagship pages, so it overstates the real share. [E]
- The US homepage refused a plain fetch ("OK Bot."); I didn't work around it. Its UK, German and Japanese
  versions are C2, so the US one very likely is too. [E] / [I]
- Localized copies of C2 pages are C2 too (de, jp, fr, in). So a C2 page is one template times about 90 locales. [E]

**How many pages exist** (sitemaps listed in robots.txt) [E]:

| Sitemap | Localized URLs | US English |
|---|---|---|
| Creative Cloud | 89,754 (91 locale files) | 3,257 |
| Acrobat (DC) | 17,379 (89 locale files) | 1,285 |
| Express | 16,250 | 1,114 |
| Education | 3,281 | 48 |
| Home, plans catalog | 63 + 147 | — |
| **Total** | **about 127,000** | **about 5,700** |

So C2 covers about a dozen US page templates (matching the "about 12 pages live" count from the program),
which is about **0.2% of US pages**; even if I've missed many, it's well under 1%. [E] for counts, [I] for the share.
Business.adobe.com and Express use separate stacks; Express wasn't in the C2 sample.

**Re-authoring cost** [I]: C1 blocks are refused on C2 pages (`utils.js`: "is a C1 block and cannot be used on
C2 pages"), so every C2 page is rebuilt by hand in Word or SharePoint, then localized. At 2 to 5 producer days
per US template plus locale QA, the dozen live pages cost only a few person-months. The cost to worry about is
scale: the same rate across 1,000 pages is 90 to 230 person-months, which is why only a dozen pages have moved.

---

## 2. Redesign cadence

The Wayback Machine pass didn't finish in time, so this table comes from Milo's history and public Adobe
articles. Dates before 2022 still need checking against yearly homepage snapshots.

| Generation | Approx. years | Evidence | Transition | Old system retired? |
|---|---|---|---|---|
| Spectrum (Adobe's product design system) | 2017 to 2018 | [E] blog.adobe.com, 2018-05-15 | Product apps over years | n/a for adobe.com |
| Consonant (marketing layer over Spectrum), on AEM | about 2018 to 2022 | [E] adobe.design Consonant story; [I] start date | Not known | [I] Consonant blocks were ported into Milo in 2022, so the design carried over and the platform changed |
| Milo on Franklin / Edge Delivery | 2022 to now | [E] Milo git from 2022-03-20; Consonant blocks ported Aug 2022 to Mar 2023 | About a year for the block port | [I] The AEM-era pages were migrated, but the Consonant-era blocks are still in Milo (130 C1 blocks) |
| Spectrum 2 brand touches in Milo | Nov 2024 | [E] PR #3221 ("A.com CTA color to Spectrum 2 Blue") | Small | n/a |
| C2 redesign | Dec 2025 to now | [E] PR #5692, `foundation: c2` | 12 months so far, about a dozen templates live | [E] No: C1 runs beside it, no retirement plan found |

Reading it [I]: a visual generation about every 3 to 4 years (Consonant about 2018, Milo port 2022, C2 2026),
which matches the design leader's "again in about two years" once you count the lighter refreshes in between.
Platform changes are rarer (AEM to Edge Delivery once, in 2022). No generation has been retired; each one was
added beside the last.

---

## 3. The next redesign under three setups

### 3.1 What scales with what

| Cost | Scales with | (a) As today | (b) One token and contract layer | (c) Re-platform |
|---|---|---|---|---|
| New foundation (loader switch, base styles, tokens) | Fixed | Paid again (C2 was about 15 to 25 EM) | Paid once, already mostly built; then a token edit | Paid again, plus a platform build |
| Visual restyle of an existing block | Blocks | Rebuild the block (about 2 EM each in C2) | Token remap plus re-check against the contract (about 0.4 EM) | Rebuild |
| New block for a new pattern | Blocks | about 2 EM | about 2 EM (same) | about 2.4 EM (new stack) |
| Pages moved to the new look | Pages | Re-author every page (new blocks, new tables) | Only pages whose block *shape* changed | Re-author or migrate every page |
| Locales | Pages × locales | Each re-authored page goes back through translation | Unchanged where the authored table is unchanged | Every locale migrated |
| Running two tracks | Time | C1 + C2 + C3, no retirement | One track; old block versions retired as pages move | Two platforms until cut-over |
| Tokens | Tokens | Barely helps: about half of C2's values are literals | Most of the restyle | Rebuilt |

Why tokens barely help today [E]: C2 block CSS (17,808 lines across 45 files) has 1,484 `var(--s2a-*)`
references (185 distinct tokens), 1,368 other custom-property references, 1,321 px literals and 103 hex
colors. Changing the token file restyles maybe half of what you'd want to change.

### 3.2 Model

Assumptions [I], all adjustable:
- B = 60 blocks in the next redesign (44 C2 blocks plus 16 new); cb = 2.0 EM per block (C2's ~100 EM over 44
  blocks, less the foundation).
- P = 1,000 US page templates moved to the new look (C2 moved about 12; a full redesign would move far more).
- d = 3 producer days per page re-authored, including locale hand-off.
- k = share of the change that is expressible as tokens and leaves block shape alone (base 0.5).
- (a) = 20 (foundation) + B × cb + P × d / 21.7 + 22 (dual-running tax: 15% of a 12-person team for a year).
- (b) = 20 (one-time prep: tokenize C2's literals, contracts for 44 blocks) + 8 (token remap) +
  B × (k × 0.4 + (1 − k) × cb) + P × (1 − k) × d / 21.7.
- (c) = 90 (platform) + B × cb × 1.2 + max(P, 5,700) × d / 21.7 (a re-platform moves every page).

**Base case (person-months):** (a) **300** · (b) **170** · (c) **1,020**

### 3.3 Sensitivity

Change one input at a time from the base case (person-months, (a) / (b) / (c)):

| Input | Low | Base | High |
|---|---|---|---|
| k, share expressible as tokens (0.3 / 0.5 / 0.7) | 300 / 216 / 1,022 | 300 / 169 / 1,022 | 300 / 122 / 1,022 |
| P, pages moved (200 / 1,000 / 5,700) | 190 / 114 / 1,022 | 300 / 169 / 1,022 | 950 / 494 / 1,022 |
| cb, EM per block (1.5 / 2.0 / 3.0) | 270 / 154 / 986 | 300 / 169 / 1,022 | 360 / 199 / 1,094 |
| B, blocks (40 / 60 / 90) | 260 / 145 / 974 | 300 / 169 / 1,022 | 360 / 205 / 1,094 |
| d, days per page (1 / 3 / 5) | 208 / 123 / 497 | 300 / 169 / 1,022 | 392 / 215 / 1,547 |

Reading it [I]:
- (b) is cheaper than (a) in every row, by 30% to 60%. The gap grows with pages moved and with k.
- **Pages, not blocks, drive the bill.** Going from 200 to 5,700 pages adds 760 person-months to (a); going
  from 40 to 90 blocks adds 100. A system that lets pages restyle without re-authoring is where the money is.
- (b) includes its one-time prep (20 EM). The redesign after that doesn't pay it again; (a) pays its
  foundation and dual-running tax every time.
- (c) is only competitive if per-page migration is nearly free (automated), and there's no evidence of that
  for Word and SharePoint content.

**Headline:** "The next redesign costs about 300 person-months as today and about 170 with a system
underneath (120 if we design it to be token-driven), for the same 1,000 pages." [I]

---

## 4. What gets a platform design system funded

Full table and patterns from public sources (research pass 2026-12-18). Commonly quoted numbers I couldn't
trace to a primary source are marked unverified.

| System | Sponsor and team | Trigger | ROI shown | How adoption happened | Source |
|---|---|---|---|---|---|
| Salesforce Lightning (SLDS) | Grew from designers and engineers; executive sponsor unverified | Salesforce1 mobile platform (2013); platform about 5x in 3 years | No public numbers | Central team plus outside contributors; built into core code 2016, whole platform 2018 | [trailhead.salesforce.com](https://trailhead.salesforce.com/content/learn/modules/lightning-design-system-basics/learn-how-and-why-we-developed-slds) |
| IBM Carbon (IBM Cloud) | VP of Design, IBM Cloud; dedicated cross-functional team | Carbon 10 re-platform across hundreds of services | About 2,000 hours saved per pattern; NPS +57%; support tickets −18%; 116 of 155 services moved by Jan 2021 | Mandate: opting out needed executive sign-off; a review rubric could block releases | [carbondesignsystem.com case study](https://v10.carbondesignsystem.com/case-studies/consistency-in-the-cloud) |
| Shopify Polaris | Team formed Jan 2017; sponsor unverified | Growth; informal system with no owner | No public ROI | Central team as "facilitator, not gatekeeper" | [smashingmagazine.com](https://www.smashingmagazine.com/2018/03/building-design-systems-to-improve-work/) |
| GOV.UK Design System | Government Digital Service, dedicated team (later a community manager and analyst) | Patterns spread across six sources, none owned | Pages about 2x faster with about half the code; code reused 3,300+ times; one service built in under 4 days (est. £10.4M saved) | Earned, not mandated; contribution model; the government's own service assessments | [gds.blog.gov.uk](https://gds.blog.gov.uk/2022/03/31/the-gov-uk-design-system-is-now-live/) |
| Atlassian | Head of Design, later chief experience officer | A new design push; about 13 designers to 300 engineers | None public | One product at a time | [uxpin.com](https://www.uxpin.com/studio/blog/atlassian-design-system-creating-design-harmony-scale/) |
| Microsoft Fluent | Sponsor unverified | One design language across Windows and web (UI Fabric became Fluent UI, 2020) | None public | Shared mandate for web and mobile libraries | [devblogs.microsoft.com](https://devblogs.microsoft.com/microsoft365dev/ui-fabric-is-evolving-into-fluent-ui/) |
| Spotify Encore | No central sponsor after the earlier system's (GLUE) team disbanded | 22 competing in-house systems | None public | "System of systems": parts owned by different teams | [spotify.design](https://spotify.design/article/5-things-i-wish-id-known-before-starting-a-design-system-at-spotify) |
| Airbnb DLS | VP of Design; dedicated offsite build | Pile-up of one-off design and code | None public | Tooling linking design to code | [airbnb.design](https://airbnb.design/the-way-we-build) |
| US Web Design System | Federal law (21st Century IDEA Act; OMB M-23-22) | Law | No public count | Law plus a maturity model | [designsystem.digital.gov](https://designsystem.digital.gov/website-standards/) |
| Adobe Spectrum / Spectrum 2 | Sponsor not named publicly; S2 core team of 13 (8 design, 2 engineering, 3 operations) | 100+ apps on many platforms; the Creative Cloud shift | Tracked on a "Spectrum Scorecard"; no outcomes published | Trust, outside contributions, the scorecard | [blog.adobe.com](https://blog.adobe.com/en/publish/2018/05/15/introducing-spectrum-adobe-building-design-system-scale), [adobe.design](https://adobe.design/stories/design-for-scale/introducing-spectrum-2) |
| Consonant (adobe.com) | 4-person cross-functional team | Spectrum's product patterns too quiet for marketing; marketing needs SEO, speed, authoring | None; only scale (400M+ monthly visitors) | Each Figma template maps one-to-one to a content block | [adobe.design](https://adobe.design/stories/design-for-scale/designing-design-systems-adapting-product-design-systems-for-marketing-interfaces) |

**Numbers people quote, and how strong they are:**
- Sparkbox: 47% faster development with a design system. Eight developers built one form with and without
  Carbon. Use as support, not as the headline. [source](https://sparkbox.com/foundry/design_system_roi_impact_of_design_systems_business_value_carbon_design_system)
- Figma: designers 34% faster on one task; sample size not published, and Figma calls it a likely maximum.
  [source](https://www.figma.com/blog/measuring-the-value-of-design-systems/)
- Figma and a design-executive council (Jan 2026): one company's support costs down 28%; another's engineering
  team offered to give up headcount to fund the system; at SAP the design system is a board-level KPI.
  [source](https://www.figma.com/blog/the-new-business-case-for-design-systems/)
- zeroheight 2025: 79% of respondents have a dedicated team. [source](https://othr.zeroheight.com/hubfs/zeroheight%20-%20Design%20System%20Report%202025%20-%20release%20version.pdf)
- No Forrester-style study of design systems themselves was found.

### Patterns that apply to Adobe

1. **Money follows a platform event already under way, not a wish for consistency.** Salesforce1, Carbon 10,
   Spectrum's 100+ apps. For Adobe the event is the next redesign (about two years out) and the C2 rollout
   still in progress. Ask for funding as part of that, not as a separate project. [E] sources above, [I] application
2. **No executive champion is the top cited failure.** Sparkbox 2018: among teams rating their system average
   or unsuccessful, 55% cited no executive champion, 50% adoption, 50% staffing, 32% funding. About 80% of
   successful systems had a partly or fully dedicated team. [source](https://designsystemssurvey.seesparkbox.com/2018/)
3. **A mandate with a costly way out moves fastest.** IBM Cloud: 116 of 155 services, because opting out needed
   executive sign-off and failing review blocked a release. Milo's equivalent is a review rule (for example, "C2
   CSS uses tokens, literals need a reason"), which the 2-approval stage gate could enforce. [E] / [I]
4. **No owner means fragmentation.** Spotify's 22 systems after GLUE's team disbanded; GOV.UK's six kits.
   Milo's own signal: 42 of 44 C2 blocks have no CODEOWNERS entry. [E]
5. **Ship-and-disband kills systems.** Teams dissolved after version 1 leave a stale system. C2 risks this: its
   activity peaked in October (89 PRs) and fell to 34 in November and 9 in early December. [E] [source](https://sparkbox.com/foundry/design_system_action_plan_case_study_building_a_design_system_foundation)
6. **Tie metrics to what leaders already track.** NPS, support tickets, page speed, money; not component counts.
   For adobe.com that's Core Web Vitals, conversion on the redesign pages, and the cost of the next redesign. [E] / [I]
7. **A central team with outside contributors beats a "federated" system with no owner.** [source](https://nathanacurtis.substack.com/p/the-fallacy-of-federated-design-systems-23b9a9a05542)
8. **Adobe-specific: adobe.com is the reference customer for Adobe's own web platform (Edge Delivery / AEM).**
   "Our own site redesigns on our own platform at 40% of the cost, every two years" is a sales story, not just
   an internal saving. That gives a second sponsor who isn't in design. [I]

What kills efforts like this (combined): the sponsor leaves; the team is funded for version 1 only; the system
is optional and nothing in review enforces it; metrics are component counts nobody upstairs reads; a new
system is added beside the old one instead of replacing it (Milo's own pattern, `milo-history.md`). [E] / [I]

---

## 5. Who has to say yes at Adobe (roles only)

From Milo's CODEOWNERS, its merge workflows, PR data and this repo's notes.

**What the repo shows** [E]:
- CODEOWNERS lists 141 paths. Five GitHub teams own 92 of them: a Milo core team (65 paths), a commerce team (14),
  a navigation team (10), a personalization team (2) and one other (1); individuals own the rest. **Only 2 of 44 C2 blocks have an owner
  entry** (aside-c2, figure-c2), and `libs/utils/`, `libs/styles/` and `libs/c2/styles/` have none. The C2 code
  is reviewed by convention, not by declared ownership.
- Every PR to stage needs 2 approvals and a "Ready for Stage" label (`merge-to-stage.js`, `REQUIRED_APPROVALS = 2`).
  Stage to main is automatic except inside a release change process (RCP) freeze window (`helpers.js`), with
  high-impact alerts and ServiceNow change records (`servicenow.yaml`).
- On C2 PRs, 57 people approved; the top 5 gave 51% of 837 approvals. A small group of reviewers is the
  real gate. Team membership is private, so I can't map them to teams.
- PRs need a Jira ticket, test URLs and QA "verified" sign-off (PR template; `verified` label on 87 C2 PRs).
- Breaking content changes need sign-off from the global web platform (GWP) team and SEO (Milo wiki,
  "Breaking changes").

**The yes-chain** (evidenced role, [I] where the role is inferred):

| Order | Role | What they decide | Why they'd say yes |
|---|---|---|---|
| 1 | Executive sponsor over adobe.com (marketing or digital VP) [I] | Funding a standing team instead of a redesign project | Next redesign at about 60% of the cost; a reference story for the platform |
| 2 | Design-system / Spectrum leadership [E, repo notes] | One shared system, Spectrum 2 values first | Already asked for this: one system, only what's needed, no repeats |
| 3 | Milo engineering lead (the core team) [E, CODEOWNERS] | The route into Milo, ownership of C2 code | Fewer layers to maintain; C2 blocks get owners |
| 4 | CSS / styles owner [E, repo notes] | Tokens and CSS that reach every page | Smaller CSS, one token set, bot-delivered |
| 5 | The design lead for the redesign [E, repo notes] | Grid and layout sign-off, decisions queue | Decisions decided once, not per block |
| 6 | Manager of this program [E, repo notes] | Priority, scope, the leadership questions | Clear deliverable |
| 7 | GWP and SEO [E, Milo wiki] | Any change to authored content | Zero re-authoring is the pitch |
| 8 | Product-site engineering leads (CC, DC, Express, Business) [E, consumer repos] | Whether their pages opt in | Fewer breakages from shared changes |
| 9 | Two stage approvers per PR, release change process [E] | Each merge | Small, reversible PRs |

The ones who can stop it outright: 1 (no money), 3 (no route in), 7 (any content change). [I]

---

## 6. The argument that gets this funded

adobe.com spent about 100 engineer-months (8 engineer-years, likely $2M to $5M with design and content) building
the C2 redesign, and after a year it covers about a dozen page templates, well under 1% of about 5,700 US
pages. It was built as a second track beside the old one, with half its styling hard-coded and most of its
blocks unowned, so the next redesign, expected in about two years, starts from zero again: about 300
person-months for 1,000 pages. Put one token and contract layer underneath, inside Milo's existing rules (no
build step, no re-authoring, opt in per block), and the same redesign costs about 170, or about 120 if it's
designed to be token-driven, because pages restyle without being rebuilt. That's a 40% to 60% saving on
every future redesign, for a one-time cost of about 20 engineer-months and a small standing team. Fund it
the way it got funded at IBM and GOV.UK: attach it to the redesign already planned, give it one executive
sponsor and named owners, enforce it in Milo's existing two-approval review, and report it in numbers
leadership already reads (Core Web Vitals, time and cost per redesigned page). And because adobe.com is the
reference customer for Adobe's own web platform, "we redesign adobe.com on our own platform at half the cost"
is a story the platform business can use too.

---

## Method notes and limits

- PR counts come from squash commits on `main` (each names its PR) plus the GitHub API. The foundation work was
  squashed into one PR; its 137 sub-PRs were counted separately from `--base site-redesign-foundation`. That
  branch stayed in use after launch (255 more merges), and those are counted in the post-launch numbers.
- "Person-active-week" credits each author for every week between a PR's opening and merge (capped at 3 weeks)
  and the merge week. It undercounts review, design QA and meetings, and overcounts part-time weeks; method A's
  0.6 to 1.0 factor covers that.
- Line counts include CSS duplication across breakpoints and test fixtures; method C uses current file size,
  not churn.
- The page sample used a plain fetch with the default user agent; one page (US homepage) refused it and I didn't
  work around that.
- The cost model is a planning model, not a quote. Every coefficient is in section 3.2 so anyone can replace it
  with Adobe's own numbers.

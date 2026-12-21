# Milo: a short history, and the "never looked back" hypothesis

Written 2026-12-18. Sources: full git history of `context/milo` (5,153 commits, 2022-03-20 to 2026-12-08), public PRs on adobecom/milo via `gh`, the Milo wiki, aem.live docs, adobe.design. Engineers are not named; roles only.

Labels: **[E]** evidenced (link or commit), **[I]** inferred (my reading of the evidence).

## TL;DR

- The hypothesis is **half right**. Milo's *delivery model* was fixed in 2022 and has not been revisited: no build step, plain JS and CSS, blocks decorated from authored markup, one live runtime that every site loads. That part was a deliberate choice, and its reasons still hold.
- Milo's *design layer* has not stood still. It went Consonant blocks (2022) → Lit web components for commerce (2023–24) → Spectrum Web Components on demand (2024) → a whole second foundation, C2, with `--s2a-*` tokens (2026).
- But Milo changes by **adding beside, never replacing**. C2 is a fork inside the same runtime (`foundation: c2` metadata), not a rewrite of C1. 130 C1 blocks still sit next to 44 C2 blocks. That is what "never looked back" really looks like from outside.
- So the honest version: "Milo solved *delivery* early and protects it hard. It solves *design* by stacking new layers on top, because removing old ones breaks authored content."

---

## 1. Timeline of key decisions

| Date | Decision | Stated reason | Evidence |
|---|---|---|---|
| 2022-03-20 | Repo starts. First commits are a different app (a voting tool, `wp4`) that becomes Milo within weeks. | None stated. | [E] `0a7762443` Initial commit; `dc16b63aa` "Merge branch 'main' of github.com:adobecom/wp4" |
| 2022-04 | Franklin (Helix) as platform: `fstab.yaml`, `htm-preact` for tooling UI only, PSI check, "Remove LCP blocks" / "Add marquee to lcp blocks". Performance is in the loader from week three. | Lighthouse/PSI. | [E] `fdad15e72` "PSI check" 2022-04-10; `f7d78dbf3` htm-preact 2022-04-18; `1974e0b4c` 2022-05-18 |
| 2022-05-02 | Everything moves into `libs/`: `scripts.js`, `utils.js`, `styles.css`. Milo becomes a library other sites load at runtime. | Shared foundation. | [E] `605193d35` "MWPW-109273 - Move into libs". Wiki: "Milo is a *runtime* dependency." |
| 2022-05 | `libs/scripts/scripts.js` reaches roughly its current form. It is 105 lines today and has not changed since 2022-05-04. | — | [E] `git log -- libs/scripts/scripts.js` (last change `f6b55af49`). The real loader logic moved into `utils.js` (576 commits since). |
| 2022-08 to 2023-03 | Consonant blocks ported into Milo: Media, Z-Pattern, Aside, Icon, Marquee V6, Text, Tabs, Card, Accordion. | Consonant was Adobe's marketing layer over Spectrum ("reinterpreted Spectrum's guidelines for Adobe.com"). | [E] `9195e2e41`, `487f0e21a`, `9393fc06c` "Consonant Marquee V6", `f23cc187d` "Consonant Accordion"; [adobe.design article](https://adobe.design/stories/design-for-scale/designing-design-systems-adapting-product-design-systems-for-marketing-interfaces) |
| 2022 (CONTRIBUTING) | "Milo is a hot repo, meaning all changes on main are immediately available in production." PRs need `helix-psi-check` and 100% patch coverage. | Many sites consume `main` live. | [E] `CONTRIBUTING.md`, first version 2022-03-20 |
| 2022–2026 | No bundler for site code. A few vendored deps are prebuilt with `microbundle` or `esbuild` (htm-preact, SWC, three.js) and committed as files. | aem.live: minification "does not add any measurable performance benefit"; build steps add complexity. | [E] `package.json` scripts; [aem.live Keeping it 100](https://www.aem.live/developer/keeping-it-100) |
| 2023-11-10 | Lit-based merch card lands, is reverted the **same day**, and returns six days later as "Commerce v3 Merch Card". Lit (`lit-all.min.js`) stays. | "Faster performance in Merch Card", new authoring. Revert reason not written. | [E] PR #1504, revert #1521, `906d8c060` #1541 (2023-11-16) |
| 2024-01-11 | Spectrum Web Components delivered **on demand**, only for commerce SPA-like apps. README warns: "SWC is heavy, impacts page performance and is not suitable for cases where a Consonant component is already available." | Let catalog/plans apps use Spectrum without loading it everywhere. | [E] PR #1663; `libs/features/spectrum-web-components/README.md` |
| 2024-05 to 2024-10 | Release discipline added: stage→main auto-merge, high-impact alerts, RCP (release change process) reminders. | One bad merge hits every site. | [E] `merge-to-stage.js` #2224, `merge-to-main.js` #2290, `high-impact-alert.yml` #2346, `rcp-notifier.yml` #3070 |
| 2024-07-30 | M@S (Merch at Scale) web components and commerce moved from the separate `mas` repo into Milo. | Consolidation. | [E] PR #2606 |
| 2024-11 | Helix 5 (`aem.page`/`aem.live`) support; "Update A.com CTA color to Spectrum 2 Blue." First S2 visual change in Milo. | Platform upgrade; brand consistency. | [E] PR #3140; PR #3221 |
| 2025 | Peak activity (1,409 commits) but no structural change found. Reverts peak 2024–25 (78, 69), many on performance or accessibility changes. | — | [E] `git log` counts; e.g. `e24a6ec82` revert "Improve lcp performance…", `30de9f59d` revert carousel a11y |
| 2025-12-03 → 2026-03-30 | **Site redesign foundation (C2).** New `libs/c2/` folder, chosen per page by `foundation: c2` metadata. New `--s2a-*` tokens "also used in Figma, to ensure consistency," with a token pipeline. New concepts: block kits, page skins, per-breakpoint section metadata, CSS scroll-driven parallax, CSS nesting. Lenis (inertial scroll) loaded post-LCP. "Most Milo Core logic remains where it has always been." | Site redesign. Backward compatibility with C1 "has been tested." | [E] PR #5692 body; `utils.js` lines ~1467–1521 (C1 blocks refused on C2 pages: "is a C1 block and cannot be used on C2 pages") |
| 2026-03 → 2026-12 | C2 grows to 44 blocks; 250 commits from 32 people (peaks Sep 45, Oct 89). Homepage live early June 2026. | — | [E] `git log -- libs/c2`; memory note on C2 build history |
| 2026-04-28/30 | Claude Code skills and `CLAUDE.md` added to Milo: `/build-block-from-figma`, `/build-content-from-figma`, `/build-scroll-animation`. | Speed up Figma → block. | [E] #5852, #5872 |
| 2026-09 | `three.js` added as a dep (globe blocks). "Redesigned Homepage – performance improvements batch" (#6802) reverted the next day: "seems to cause some issues on real devices." | — | [E] #6836, #6821 |
| 2026-09 → 10 | S2A token sync automated: an action pulls a pinned `adobecom-s2a-tokens-0.0.21.tgz` from adobecom/consonant releases (with SHA check) and opens `[AUTOMATED-PR] Update S2A style tokens`. Tokens-only file split out. | Keep Milo and Figma in step. | [E] `.github/workflows/update-s2a-styles.js`; #6439, #6875 |
| 2026-11-16 | "Pinata" contract-check workflow added. | Not read in depth. | [E] #7160 |

## 2. Constraints: deliberate and still valid, vs inertia

### Deliberate and still valid

1. **No build step for site code.** [E] aem.live gives the reason (no measurable win from minifying; complexity; big blocking bundles). [I] Still valid: Milo is a hot runtime loaded by many repos. A build step would add a release artifact between `main` and production that nobody owns.
2. **Three-phase loading (eager / lazy / delayed), LCP budget ~100 kB, martech after LCP.** [E] aem.live; Milo's `lcp blocks` list from 2022; C2 still loads Lenis post-LCP. [I] Still valid. Adobe's own perf standard (CWV LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1) is measured on this model.
3. **Blocks decorate authored markup; content shape is the contract.** [E] Wiki "Breaking changes": "should be avoided to the largest degree possible"; whoever proposes a change owns the content migration; SharePoint/Word bulk edits "can often create corrupt Word documents." [I] This is the single biggest reason old things are never removed. It is a real cost, not laziness.
4. **Hierarchy of importance: visitors > SEO > authors > developers.** [E] Wiki. Developer convenience loses unless something is "architecturally impossible or unmaintainable." [I] Still the operating rule.
5. **One shared runtime, released through stage → main with impact alerts.** [E] Workflows 2024. [I] Valid; also why reviewers are cautious.

### Inertia (or at least, unrevisited)

1. **Two parallel foundations (C1 and C2) with no retirement plan found.** [E] 130 C1 blocks vs 44 C2; utils.js now branches on `foundation` in many places. [I] Inertia driven by the breaking-change cost, not a design choice.
2. **Several design layers living side by side.** [E] C1 `--spacing-*`/`--type-heading-*` vars (~365 lines in `libs/styles/styles.css`), Consonant-era blocks, Lit merch cards (M@S), on-demand SWC, and `--s2a-*` (230 color, 212 font tokens) in C2. [I] Each was added for a good local reason; none replaced the one before.
3. **Spectrum treated as "heavy, use only when no Consonant component exists."** [E] SWC README, 2024. [I] That was true of SWC then. It has not been re-tested against Spectrum 2's current web packages. This is the most clearly stale belief.
4. **Vendoring deps as committed minified files** (jQuery 3.6.0 for forms, lit-all, three.js). [E] `libs/deps/`. [I] Works with no-build, but updates are manual (Dependabot fix #7169 shows the cost).
5. **No public design rationale.** [E] Discussions are off on the repo; the one linked org discussion (#1618) is not public. [I] Decisions live in Jira and Slack, so the "why" fades and looks like inertia even when it was not.

## 3. Tried and dropped (or tried and walked back)

| What | When | What happened | Evidence |
|---|---|---|---|
| Lit merch card | 2023-11-10 | Reverted same day, back in 6 days. Not dropped. | [E] #1504, #1521, #1541 |
| Removing the LCP-blocks concept | 2022-04-28 | "Remove LCP blocks", then re-added a list ("Add marquee to lcp blocks", 2022-05-18). | [E] `aeb2acce4`, `1974e0b4c` |
| Consonant Tabs | 2022-09-21 | Merged, reverted, re-reverted the same day. | [E] `24141460f`, `99cf045ad`, `d3df7a0fa` |
| Target/MEP performance improvements | 2024-02 | Reverted twice. | [E] `c39a93df3`, `9733f9009` |
| LCP improvements for favicon/breadcrumb | 2025-05 | Reverted. | [E] `e24a6ec82` |
| Carousel accessibility rework | 2025-05 | Reverted from stage and prod. | [E] `30de9f59d`, `025a1e989` |
| Lingo performance batch | 2026-07 | Reverted. | [E] `371edf2cc` |
| C2 "transform spacing classes to C2 spacing" | 2026 (in foundation branch) | Reverted inside the foundation PR. C1 spacing kept separate. | [E] #5692 commit list |
| C2 homepage perf batch | 2026-09-28 | Reverted next day: "issues on real devices." | [E] #6821 |
| Lenis inertial scroll | 2026 | Kept, but flagged: "we decide to switch to an in-house solution" may follow. | [E] #5692 body |

[I] Pattern: what gets dropped is rarely an *architecture*. It is a *change to something live* that broke a consumer. Milo has 439 revert commits overall. The system punishes regressions fast, which teaches people to add rather than replace.

[I] Not found: any PR that proposed a bundler, a framework (React/Vue), or a component-library switch and was rejected. The "no build" rule is inherited from Franklin/EDS, not argued inside Milo. Absence of debate is consistent with "never looked back," but it is also consistent with "never needed to."

## 4. Verdict

**Partly true, mostly mis-aimed.**

- **True for delivery.** Milo picked the EDS model in spring 2022 and has not reopened it. `scripts.js` has not changed since May 2022. No bundler, no framework, the same loading phases, the same "decorate authored markup" contract. [E]
- **False for design.** Milo has changed its design layer at least four times: Consonant blocks, Lit/M@S web components, on-demand SWC, then C2 with S2A tokens and a Figma-to-CSS token pipeline. In 2026 it also added Claude Code skills for Figma → block. That is not a team that stopped looking. [E]
- **The real pattern is "add beside, never remove."** C2 was built as a second foundation switched by metadata, not as a migration of C1. Old layers stay because content authored against them cannot cheaply be changed (Word/SharePoint, no bulk tooling, the proposer owns the migration). [E] wiki + utils.js. [I] This makes Milo look frozen from outside while it is actually accreting.
- **Where the hypothesis is fair:** the belief "Spectrum is too heavy for marketing pages" was formed around 2023–24 SWC and Consonant's own framing, and nothing shows it was re-tested against Spectrum 2. C2 built its own `--s2a-*` token set instead. [I]

## 5. What this means for anyone proposing a change

### Arguments that will land

1. **Numbers on visitors first.** LCP, INP, CLS, Lighthouse on mobile, bytes before LCP. Milo's own hierarchy puts visitors and SEO above developers. Show the same page, same content, measured both ways.
2. **Zero re-authoring.** Show that existing authored content keeps working, or that the change is opt-in per page (the `foundation` metadata switch is the precedent; C2 itself used it).
3. **No build step, or a build that produces committed plain files.** Precedent: `microbundle`/`esbuild` outputs in `libs/deps/` and SWC's `dist/`. A change that needs a bundler in the hot path will not land.
4. **Post-LCP loading for anything heavy.** Lenis, three.js and Lit all got in by loading late or on demand.
5. **Fewer layers, not one more.** Milo already carries C1 vars, Consonant blocks, Lit, SWC and S2A. A proposal that retires something (with a migration owner and a plan agreed with GWP/SEO) answers a real pain. A proposal that adds a sixth layer repeats the pattern.
6. **Token parity with Figma.** C2 already accepted this argument ("used in Figma, to ensure consistency") and automated it.

### History that must be respected

- **Breaking changes are owned by the proposer.** If content must change, you own the migration, with GWP and SEO sign-off. Budget for it.
- **Main is production for many sites.** Expect stage → main gating, impact labels, and fast reverts. Plan small, reversible steps.
- **"Performance" changes get reverted too.** Two perf batches (2024, 2026) were reverted for breaking real devices. Real-device evidence beats lab scores.
- **The "Spectrum is heavy" memory is real and documented.** Answer it directly with Spectrum 2 weights and lab runs, not with design arguments.
- **Do not frame Milo as stuck.** The C2 team shipped a new foundation, a token pipeline, scroll-driven animation and AI skills in nine months. Framing them as frozen will lose the room. Frame the ask as "finish what C2 started: one design layer, tied to Figma, without a second fork."

## Sources

- Local: `context/milo` git history; `libs/utils/utils.js`; `libs/features/spectrum-web-components/README.md`; `CONTRIBUTING.md`; `.github/workflows/update-s2a-styles.js`; `package.json`.
- PRs: adobecom/milo #1504, #1521, #1541, #1663, #2606, #3140, #3221, #5692, #6802, #6821, #6836, #6875.
- [Milo wiki home](https://github.com/adobecom/milo/wiki), [Hierarchy of importance](https://github.com/adobecom/milo/wiki/Hierarchy-of-importance), [Breaking changes](https://github.com/adobecom/milo/wiki/Breaking-changes)
- [aem.live: Keeping it 100](https://www.aem.live/developer/keeping-it-100)
- [adobe.design: Designing design systems for marketing (Consonant)](https://adobe.design/stories/design-for-scale/designing-design-systems-adapting-product-design-systems-for-marketing-interfaces)
- Not reachable: adobecom org discussions (e.g. #1618, linked from the SWC PR); repo discussions are disabled.

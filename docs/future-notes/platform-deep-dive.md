# Making the next adobe.com redesign cheap: what the numbers say

Draft, 2026-12-18. Follows `platform-proposal.md` (who objects to what). This one asks a different
question: what would actually let adobe.com change its look without another year-long rebuild?
Evidence: `platform-proposal/deepdive/` (13 notes, every claim marked evidenced or inferred) and two
prototypes in `experiments/` (`content-convert/`, `astro-stacki/`). Lab numbers only; nothing here
is field data. Nobody has been interviewed yet.

## TL;DR

- **adobe.com redesigns about every 2.6 years and changes platform about every 3.75–5 years** (2008
  to 2026). No old system was ever retired on schedule; deep pages trail the homepage by 3–20 months.
- **C2 has cost about 100 engineer-months of Milo engineering** (range 75–130; 150–250
  person-months for the whole program) and after a year covers about a dozen templates, under 1% of
  pages. About half of C2's visual values are typed in directly, so the next redesign can't be a
  token change either.
- **The look lives in the content.** 84% of authored blocks carry size, spacing, alignment or
  theme words. Every redesign has to re-read every document. That is what makes redesigns expensive,
  not the block code.
- **The content is smaller and more regular than "millions of pages".** About 127,000 Milo URLs
  come from 14,573 source pages; locale copies are structural clones. 34 block types cover 95% of
  blocks; the 362 look words reduce to 14 shared decisions plus about 70 per-block calls.
- **Converting it is feasible and safe.** A contract-driven converter changed nothing it shouldn't
  (schema check, write-then-read-back, identical render on 34 of 34). Coverage is small today only
  because 8 contracts exist; about 30 would cover 94% of blocks.
- **Modeled at 1,000 pages, the next redesign costs about 300 person-months done like C2, about 170
  (120 if mostly tokens) with a content-and-contract layer, about 1,000 as a re-platform.**
- **Astro + Stacki** shipped 86% less JavaScript and showed the phone hero at 872 ms against Milo's
  1,544 ms in the lab, but without personalization, analytics, localization or commerce, and its
  build broke at 100,000 pages. It's a useful yardstick, not a destination.
- **What moves it:** separate look from content (typed content read through contracts), prove it
  with one redesign drill on real pages, ride the pipes that already exist (Milo's token bot pulls
  from this repo; Milo's AI PR tool has an empty "matches the design" gate), and get a named Adobe
  owner and sponsor before March 5, 2027.

## 1. Why redesigns are expensive today

| Cause | Evidence | Note |
|---|---|---|
| Look written into documents | 84% of blocks carry look words; 362 distinct words, a third used once; 30 fields spelled 2–5 ways | `convert.md`, `scale.md`, `decisions.md` |
| Words that silently do nothing | spacing words only work on blocks that add `con-block`; C1 ignores C2-order size words; 5 editorial-card words (56–252 uses each) have no rule | `decisions.md` (Milo file:line) |
| Values typed into code | C2 CSS: 1,321 px values and 103 hex colors against 1,484 token references | `redesign-cost.md` |
| New track beside the old | 130 C1 blocks next to 44 C2; every past platform left old pages behind for months | `milo-history.md`, `cadence.md` |
| No owners | 2 of 44 C2 blocks have a code owner; shared style folders have none | `redesign-cost.md` |
| Changing a block means re-authoring by hand | Milo's rule: whoever proposes a breaking change re-authors the content | `milo-history.md` |

## 2. The size of the job

| | Count | Source |
|---|---|---|
| Sitemap URLs (90 locales) | 156,323 | `scale.md` |
| …not Milo (`/learn`, a Next.js app) | 29,665 | |
| Milo URLs | about 127,000 (about 150,000 with pages the sitemaps miss) | |
| Distinct source pages | 14,573 (8.7 URLs per source) | |
| Express (mostly `/express/print`) | about 45,000 more | |
| Block instances | about 1.8 million, 14.2 per page | |
| Block types covering 95% | 34 (19 without Express) | |
| Page shapes covering 95%, look words set aside | about 154 (108 without Express) | |
| Pages using fragments | 57%; one hub fragment reaches about 9,000 pages | |
| Pages with M@S cards | 14% | |
| Pages on C2 | about 1% (estimate) | |

Locale copies: 88.7% of non-US URLs mirror a US page, and 22 of 25 compared had identical block
structure. Translation already flows through a per-language copy (`langstore`) and a rollout that
keeps regional edits, so converting a source page lets its copies follow mechanically
(`content-flow.md`).

## 3. Two target systems, measured

Same homepage content, same block CSS, lab settings from the acom scorecard, 20 loads per arm.

| | Milo | Milo + acom blocks | Astro static |
|---|---|---|---|
| Phone hero (LCP, 390, 4x CPU) | 1,544 ms | 1,444 ms | 872 ms |
| Desktop LCP | 56 ms | 52 ms | 52 ms |
| Layout shift / blocking | 0 / 0 | 0 / 0 | 0 / 0 |
| JavaScript (gzip) | 113.9 KB, 26 files | 109.6 KB, 25 files | 15.5 KB, 4 files |
| CSS (gzip) | 33.8 KB | 34.8 KB | 23.1 KB |
| Requests (code files) | 74 (42) | 73 (41) | 38 (6) |

Read honestly:
- The Astro page does less: no personalization, analytics, RUM, placeholders (an unresolved
  `{{premiere}}` showed) or motion. Some of Milo's 98 KB extra is that work, not waste.
- Our blocks barely change the page's weight (109.6 vs 113.9 KB): Milo's own runtime is most of it.
  If page weight is a goal, it's Milo's loader and helpers to look at, not the blocks.

**Redesign drill** (one design change on both):

| Change | Milo + acom | Astro |
|---|---|---|
| Card radius and button color (tokens) | 1 file, built in 0.24 s, live on next view, no content touched | 1 file, 1.6 s, every page rewritten and redeployed |
| Product grid 3-up to 4-up | one word in the authored section style: a content change | the same: a content change |

Both systems are equally fast to change when the change is a token. Both need content edits
when the look is written into the content. The architecture matters less than where the look lives.

**Scale:** Astro built 10,000 pages in 13 s, but changing one entry rebuilt all of them; 50,000
through its content layer took 100 s and 29 GB of memory; 100,000 failed. Stacki installed (754 MB),
needed two workarounds, and edits only flat fields: nested block data doesn't appear in its forms.
Missing for adobe.com: localization, personalization, commerce, per-page preview and publish,
incremental builds (`astro-stacki.md`).

## 4. Converting the content

Prototype: `experiments/content-convert/` (`convert.md`).
- **Safe:** every converted block passes a schema check and a write-then-read-back; 34 of 34
  rendered identically; planted errors were caught.
- **Coverage today:** 33% of contracted blocks on the redesign pages (48% counting M@S); 0.8% of
  blocks site-wide, because only 8 contracts exist.
- **Coverage with about 30 contracts:** 94% of block instances (`text` alone is 43%; 98.8% of
  `text` instances fit two shapes).
- **The rest is decisions, not parsing:** 14 shared maps (spacing, alignment, type size, theme...)
  plus about 70 per-block calls; about 2–3 designer days for the shared maps, 2–4 days of design
  calls, 1–2 engineering weeks for shapes and behaviors (`decisions.md`, `decisions.json`).
- **Where AI fits:** drafting contract additions a person approves once (about 40 on the redesign
  pages), and the residue pass under a schema and a read-back check. It may not decide a look word.
  Estimated $2.20 per 1,000 pages on Haiku 5.5, $43 on Sonnet 5.5, before batch discount. Not run
  live (no API key in this environment).
- **Write-back without risk** uses tools Milo already has: version first, write into a floodgate or
  graybox copy, preview and check there, publish only what passed, roll back by restoring versions.
  Reading the whole source needs named grants (DA source API, the Admin API page list, Microsoft
  Graph for SharePoint, M@S separately), not crawling (`content-flow.md`).

## 5. What has to keep working (the hidden wiring)

About 30 places in Milo find blocks by first class name, position or table shape, and fail
silently (`wiring.md`). The ones that matter most:
- Personalization selectors (`marquee1`, `row2`, `primary-cta`) run on the authored table before
  block code.
- Analytics labels take the block's position and first 15 characters of its name.
- Links are localized, flagged and labeled while still authored `<a>` tags.
- Loader name lists decide folder, preloads and fragment splicing; merch special-cases other blocks.
- Korea free-trial rule: blocks must opt in. None of ours do (backlog C2-65).
- Target tests can bring back full old copies of a block (27 experiment folders).

Rule for any new system: keep block names and the authored rows and CTA links in the page even when
the block reads typed data; each contract carries a "Milo wiring" section; a parity test on real
pages in en-US, another locale and `/kr`.

## 6. Correction to the first proposal

`platform-proposal.md` option C mapped Spectrum 2 values into Milo's `--s2a-*` names. Product sites
load Milo's `main` unpinned, so changed values would restyle every C2 page on every site the same
day, breaking "opt in per block". Names can travel through the token bot; changed values need new
scoped names or a per-page switch (`premortem.md`). Also: the earlier claim that Express shipped
Spectrum 2 buttons behind an `.s2` opt-in could not be confirmed (`milo-inflight.md`).

## 7. What already exists to build on

| | What it is | Use it for |
|---|---|---|
| Token sync bot | nightly PR pulling `adobecom/consonant` releases (this repo), pinned by hand | the route for any token layer |
| Pinata (#7160) | AI ticket-to-PR tool with blocking gates; nothing checks the design | add a contract check as one more gate, advisory first |
| `build-block-from-figma` | Milo's Claude skill, spec = screenshot + prose | feed it contracts |
| Forge | code now in Milo (`libs/forge/`); roadmap mentions design contracts | align before proposing |
| Floodgate / graybox | staged copies of a site | dual-run during conversion |
| Missing everywhere | block schemas, C2 end-to-end tests, screenshot diffs, token lint, Code Connect | what contracts can supply |

## 8. Ways this fails (top of `premortem.md`)

1. No owner after March 5, 2027. Name an Adobe owner and move the checks into Milo's CI first.
2. Hidden wiring breaks invisibly (section 5).
3. A token change lands on every site at once (section 6).
4. No measured saving, so funding ends when the redesign pages ship.
5. Milo's C2 team moves faster and absorbs the ideas. Make it theirs.
6. A/B winners and monthly post-test updates mean no single design target.
7. Old layers never retired. Every proposal names what it removes.
Also: 96 locales, 7 right-to-left; everything proven so far is English.

## 9. What would move it

1. **Make the look leave the content.** Typed content read through contracts; look words become a
   small, decided vocabulary that maps to tokens. This is what makes the next redesign a code
   change.
2. **Price it with a drill, not a slide.** Take 50 real source pages, convert them on a graybox copy,
   apply one realistic redesign (tokens plus one layout change), and time it both ways.
3. **Attach to the pipes that exist.** Token bot, Pinata's gates, Milo's Figma skill, Forge.
4. **Owner and sponsor first.** Funding elsewhere followed a platform change already underway; the
   most-cited failure is no executive champion. adobe.com is also the showcase customer for Adobe's
   own web platform: a possible second sponsor.
5. **Retire as you go.** C1 has to have an end date.

## 10. Plan

| When | What | Measure |
|---|---|---|
| Jan, week 1–2 | Named owner and sponsor; fix C2-64 and C2-65; wiring parity test | parity test green on en-US, a locale, `/kr` |
| Jan, week 2–3 | Decision sprint: 14 shared maps, per-block calls (design lead + owner) | decisions closed |
| Jan–Feb | Contracts for Milo's top 19 blocks, `text` first; converter read-only over the full source with granted access | coverage % on all 14,573 sources |
| Feb | Redesign drill on 50 pages in a graybox copy, both ways | person-hours, defects |
| Mar 5 | Handover: owner, checks in Milo CI, drill results, plan for C1 retirement | |

## 11. Asks

- Read access to the sources (DA, Admin API, SharePoint, M@S) for an approved account.
- An Anthropic API key for a 30-call AI residue trial.
- A design lead's time for the decision sprint.
- 30 minutes each with: a CC, DC, Business and Express engineer; the CSS owner; two authors; Forge.

## Evidence

`platform-proposal/` (round one, six points of view) and `platform-proposal/deepdive/`:
`scale.md`, `convert.md`, `decisions.md` (+ `decisions.json`), `astro-stacki.md` (+ lab JSON),
`redesign-cost.md`, `cadence.md`, `content-flow.md`, `wiring.md`, `milo-inflight.md`, `premortem.md`.

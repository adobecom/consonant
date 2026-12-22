# The long tail as a decision list

Date: 2026-12-18. Companion data: `/private/tmp/claude-503/s/912550176384/scratchpad/deepdive/decisions.json` (every block, every word, every proposal).
Inputs: the 393-page sample in `/private/tmp/claude-503/s/912550176384/scratchpad/deepdive/corpus/pages/`, the converter corpus and residue in
`/private/tmp/claude-503/s/912550176384/scratchpad/deepdive/convert-corpus/`, and Milo's source in `context/milo/libs/`. Nothing was fetched.

Marks: **[E]** evidenced (counted in the sample, or read in Milo's code at the file:line given).
**[I]** inferred (a proposal, a reading of intent, or an extrapolation).

## TL;DR


- "362 variant words" is really **14 shared decisions plus about 70 per-block calls**. The rest is mechanical. [E] counts, [I] grouping
- The 34 blocks that carry 95% of instances hold **516 block+word pairs in Milo-owned blocks** and 59 in product-owned blocks (Express, Firefly, Unity: those teams decide). [E]
- Of the 516 Milo pairs: **132 can be dropped mechanically** (they do nothing in Milo today, or are tags), **65 rename mechanically now**, **249 become mechanical once 12 scale maps are decided**, **42 need a design call**, **15 are shapes to build or refuse** and **13 are behaviors to port** (engineering). [E] counts, [I] the proposals
- Words cluster in 11 families. Type size (30% of word uses) and spacing (22%) dominate. Spacing collapses to one scale map; type size to five role maps plus a size-preset table for each of 7 blocks. 30 fields are written two to five ways (`center`/`centered`/`centre`/`align-center`; `no-spacing-bottom`/`spacing-none-bottom`/`nospacing-bottom`), and section styles add 32 more (`static links`/`static-links`). [E]
- `text` (43% of instances): 822 of 832 sampled instances (98.8%) fit a two-shape typed model; 762 fit the strict "lead" shape. Its words are the harder part: 60.3% of text instances (weighted) carry only words that are decided once the shared maps exist; 19.6% need no decision at all. [E] on the samples, [I] the model
- Effort, estimated: about 2–3 designer days for the shared maps, 2–4 days of design calls for the per-block words, and 1–2 engineering weeks for the shapes and behaviors on the Milo blocks, before product-owned blocks. [I]

## 1. The blocks that carry 95% of instances

Ranked by weighted share of all block instances (1.80M estimated). The 19 marked "yes" are the 95% set once Express pages are set aside.
"Bare" is how many sampled instances carry no variant word. [E]

| # | Block | Owner | % of instances | % without Express | In the 19 | Sampled instances | Bare | Distinct words |
|---|---|---|---|---|---|---|---|---|
| 1 | text | Milo | 43.16% | 46.41% | yes | 2298 | 144 | 124 |
| 2 | editorial-card | Milo | 10.03% | 10.81% | yes | 524 | 0 | 51 |
| 3 | media | Milo | 6.72% | 7.24% | yes | 332 | 9 | 49 |
| 4 | icon-block | Milo | 5.15% | 5.55% | yes | 276 | 0 | 21 |
| 5 | breadcrumbs | Milo | 4.91% | 5.16% | yes | 260 | 250 | 5 |
| 6 | aside | Milo | 2.9% | 3.12% | yes | 147 | 1 | 35 |
| 7 | accordion | Milo | 2.57% | 2.77% | yes | 130 | 7 | 22 |
| 8 | marquee | Milo | 2.07% | 2.21% | yes | 116 | 6 | 19 |
| 9 | notification | Milo | 1.48% | 1.6% | yes | 73 | 0 | 29 |
| 10 | hero-marquee | Milo | 1.42% | 1.53% | yes | 73 | 0 | 65 |
| 11 | unity | product: Unity (CC/DC product repo) | 1.18% | 1.27% | yes | 57 | 0 | 18 |
| 12 | firefly-share | product: Firefly SEO pages (CC repo) | 1.03% | 1.11% | yes | 50 | 0 | 9 |
| 13 | firefly-howto | product: Firefly SEO pages (CC repo) | 1.01% | 1.09% | yes | 49 | 0 | 8 |
| 14 | share | Milo | 0.98% | 1.05% | yes | 49 | 43 | 6 |
| 15 | card | Milo | 0.95% | 1.02% | yes | 46 | 16 | 3 |
| 16 | upload-marquee | product: Firefly/Unity (CC repo) | 0.87% | 0.94% | yes | 42 | 0 | 2 |
| 17 | action-item | Milo | 0.82% | 0.89% | yes | 40 | 0 | 12 |
| 18 | how-to | Milo | 0.8% | 0.87% | yes | 39 | 1 | 15 |
| 19 | template-x | product: Express | 0.73% | — |  | 35 | 35 | 0 |
| 20 | columns | Milo | 0.71% | 0.28% |  | 35 | 18 | 10 |
| 21 | brick | Milo | 0.64% | 0.69% | yes | 31 | 0 | 17 |
| 22 | aside-carousel | product: CC repo | 0.6% | 0.65% |  | 29 | 0 | 4 |
| 23 | table | Milo | 0.55% | 0.59% |  | 46 | 9 | 15 |
| 24 | template-x-promo | product: Express | 0.48% | — |  | 23 | 23 | 0 |
| 25 | long-text | product: Express | 0.48% | — |  | 23 | 17 | 2 |
| 26 | search-marquee | product: Express | 0.42% | — |  | 20 | 0 | 2 |
| 27 | seo-nav | product: Express | 0.4% | — |  | 19 | 16 | 1 |
| 28 | browse-by-category | product: Express | 0.38% | — |  | 18 | 1 | 2 |
| 29 | collapsible-rows | product: Express | 0.35% | — |  | 17 | 0 | 2 |
| 30 | tabs | Milo | 0.28% | 0.3% |  | 15 | 0 | 14 |
| 31 | link-list | product: Express | 0.27% | — |  | 13 | 8 | 4 |
| 32 | figure | Milo | 0.27% | 0.29% |  | 16 | 6 | 4 |
| 33 | blog-posts-v2 | product: Express | 0.23% | — |  | 11 | 3 | 3 |
| 34 | faqv2 | product: Express | 0.23% | — |  | 11 | 0 | 2 |

**Who owns them.** 19 of the 34 are Milo blocks with code in `context/milo/libs/blocks/` (breadcrumbs is Milo's gnav feature). The other 15 live in product repos: Express (template-x, search-marquee, browse-by-category and others) and the Firefly/Unity pages (unity, firefly-share, firefly-howto, upload-marquee). Their words are read by code that is not in this repo, so this list proposes "keep as is" for them and hands them to the owning team. [E] that the code is absent; [I] who owns each

**How to read the per-block tables.** "Milo" is where the word takes effect: the block's own CSS/JS, or a shared rule.
Two shared rules matter most:
- Spacing words (`xl-spacing-bottom`) and width words (`max-width-8-desktop`) only work on blocks that add the class `con-block` (`libs/styles/styles.css:625-677`). Marquee, share, card, action-item, columns, brick, table, figure never add it, so spacing and width words on them do nothing today. [E]
- Size words (`xl-heading`, `l-body`) only work on blocks that call `decorateTextOverrides` (`libs/utils/decorate.js:286-298`), and C1 reads only the size-first order. `heading-6`, `body-l`, `*-title` (except text's `l-title`) do nothing on a C1 page. [E]

"Proposed" is the typed field (acom defs style) or "drop". "Decision" says who has to decide. Rows are words seen 2+ times; singletons follow each table.

### text (43.16% of instances; 2298 sampled, 144 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `center` | 1007 | centers text, actions, icons | libs/blocks/text/text.css:125, :172 | align: "center" | mechanical | [E] |
| `long-form` | 668 | standard size table + adds max-width-8-desktop | libs/blocks/text/text.js:117-121 | variant: "long-form" (article measure) | engineering + design (a shape the new block must build, or refuse) | [E] |
| `l-body` | 594 | swaps the block's body size class | libs/utils/decorate.js:286-298 via text.js:140 | type.body: "l" | design (one scale map) then mechanical | [E] |
| `large` | 402 | size preset: sets heading/body/detail together | libs/blocks/text/text.js:6-26, :116 | size: "l" | design (one preset map per block) then mechanical | [E] |
| `xl-spacing-bottom` | 371 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.bottom: "xl" | mechanical after the scale decision | [E] |
| `m-spacing-bottom` | 317 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.bottom: "md" | mechanical after the scale decision | [E] |
| `l-title` | 292 | adds title-l to every detail (eyebrow) line | libs/blocks/text/text.js:158-160 | eyebrow.style: "title-l" | design (one scale map) then mechanical | [E] |
| `left-mobile` | 291 | left-aligns below 600px | libs/blocks/text/text.css:320-357 | align.mobile: "start" | mechanical | [E] |
| `left-tablet` | 284 | left-aligns at tablet | libs/blocks/text/text.css:610 | align.tablet: "start" | mechanical | [E] |
| `xxl-spacing-top` | 282 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.top: "2xl" | mechanical after the scale decision | [E] |
| `xxxl-heading` | 238 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via text.js:140 | type.heading: "3xl" | design (one scale map) then mechanical | [E] |
| `xl-spacing` | 198 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.{top,bottom}: "xl" | mechanical after the scale decision | [E] |
| `xl-heading` | 194 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via text.js:140 | type.heading: "xl" | design (one scale map) then mechanical | [E] |
| `xl-button` | 192 | button size (descendant rule, any block) | libs/styles/styles.css:389-408 | button.size: "xl" | design (one scale map) then mechanical | [E] |
| `m-spacing` | 165 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.{top,bottom}: "md" | mechanical after the scale decision | [E] |
| `static-links` | 156 | links not underlined/blue | libs/styles/styles.css:967 | links: "static" | mechanical | [E] |
| `xl-spacing-top` | 151 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.top: "xl" | mechanical after the scale decision | [E] |
| `l-spacing-top` | 148 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.top: "lg" | mechanical after the scale decision | [E] |
| `m-heading` | 146 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via text.js:140 | type.heading: "m" | design (one scale map) then mechanical | [E] |
| `no-spacing-top` | 140 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.top: "none" | mechanical after the scale decision | [E] |
| `l-spacing-bottom` | 135 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.bottom: "lg" | mechanical after the scale decision | [E] |
| `no-spacing-bottom` | 121 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.bottom: "none" | mechanical after the scale decision | [E] |
| `max-width-8-desktop` | 116 | caps foreground width | libs/styles/styles.css:673-677, :1112-1115, :1166 (needs .con-block) | width.desktop: "8col" | design (one width map) then mechanical | [E] |
| `s-body` | 106 | swaps the block's body size class | libs/utils/decorate.js:286-298 via text.js:140 | type.body: "s" | design (one scale map) then mechanical | [E] |
| `l-heading` | 104 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via text.js:140 | type.heading: "l" | design (one scale map) then mechanical | [E] |
| `m-body` | 91 | swaps the block's body size class | libs/utils/decorate.js:286-298 via text.js:140 | type.body: "m" | design (one scale map) then mechanical | [E] |
| `inset` | 90 | inset size table, left rule, max-width-8 | libs/blocks/text/text.js:117-121; text.css:189-213 | variant: "inset" | engineering + design (a shape the new block must build, or refuse) | [E] |
| `xxl-spacing-bottom` | 81 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.bottom: "2xl" | mechanical after the scale decision | [E] |
| `s-heading` | 81 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via text.js:140 | type.heading: "s" | design (one scale map) then mechanical | [E] |
| `no-spacing` | 79 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.{top,bottom}: "none" | mechanical after the scale decision | [E] |
| `l-spacing` | 73 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.{top,bottom}: "lg" | mechanical after the scale decision | [E] |
| `max-width-10-desktop` | 70 | caps foreground width | libs/styles/styles.css:673-677, :1112-1115, :1166 (needs .con-block) | width.desktop: "10col" | design (one width map) then mechanical | [E] |
| `xxl-heading` | 64 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via text.js:140 | type.heading: "2xl" | design (one scale map) then mechanical | [E] |
| `s-spacing-bottom` | 64 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.bottom: "sm" | mechanical after the scale decision | [E] |
| `s-spacing-top` | 60 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.top: "sm" | mechanical after the scale decision | [E] |
| `s-spacing` | 54 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.{top,bottom}: "sm" | mechanical after the scale decision | [E] |
| `s-spacing-bottom-desktop` | 51 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.desktop.bottom: "sm" | mechanical after the scale decision | [E] |
| `grid-cta` | 49 | adds "opens in new window" labels, only when page theme is doodlebug | libs/blocks/text/text.js:172 | drop outside doodlebug pages (engineering confirms) | design (drop?) | [E] |
| `full-width` | 48 | shortcut: max-width-8 + center + xxl-spacing | libs/blocks/text/text.js:132 | expand to width + align + spacing, then drop | design | [E] |
| `xs-spacing-bottom` | 45 | block-specific rule as well as the global one | libs/blocks/text/text.css:616 | spacing.bottom: "xs" | mechanical after the scale decision | [E] |
| `xxl-spacing` | 43 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.{top,bottom}: "2xl" | mechanical after the scale decision | [E] |
| `left` | 37 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | design (inert in Milo, but authored 37 times: find the CSS or drop) | [I] |
| `medium` | 33 | size preset: sets heading/body/detail together | libs/blocks/text/text.js:6-26, :116 | size: "m" | design (one preset map per block) then mechanical | [E] |
| `xs-body` | 32 | swaps the block's body size class | libs/utils/decorate.js:286-298 via text.js:140 | type.body: "xs" | design (one scale map) then mechanical | [E] |
| `vertical` | 32 | action area gets body-s; vertical layout | libs/blocks/text/text.js:134-137; text.css:184 | orientation: "vertical" | design | [E] |
| `m-spacing-top` | 28 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.top: "md" | mechanical after the scale decision | [E] |
| `max-width-12-desktop` | 27 | caps foreground width | libs/styles/styles.css:673-677, :1112-1115, :1166 (needs .con-block) | width.desktop: "12col" | design (one width map) then mechanical | [E] |
| `dark` | 26 | dark text colors | libs/blocks/text/text.css:7-8 | theme: "dark" (variable mode) | mechanical (theme = variable mode) | [E] |
| `s-gap` | 19 | nothing in Milo for this block (gap words are section styles: libs/blocks/section-metadata/section-metadata.css:124 (section only)) | — | drop (inert today) | mechanical (drop) | [E] |
| `l-button` | 18 | button size (descendant rule, any block) | libs/styles/styles.css:389-408 | button.size: "l" | design (one scale map) then mechanical | [E] |
| `l-lockup` | 15 | lockup icon size | libs/styles/iconography.css:65-108 loaded by text.js:156 | lockup.size: "l" | design (one scale map) then mechanical | [E] |
| `xxxl-spacing-top` | 15 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.top: "3xl" | mechanical after the scale decision | [E] |
| `small` | 14 | size preset: sets heading/body/detail together | libs/blocks/text/text.js:6-26, :116 | size: "s" | design (one preset map per block) then mechanical | [E] |
| `m-title` | 13 | nothing: only l-title is read | libs/blocks/text/text.js:158 | drop (inert) or ask design if m-title was meant | mechanical (drop) | [E] |
| `max-width-9-desktop` | 12 | nothing in Milo for this block (styles.css defines max-width 6, 8, 10, 12 only) | — | drop (inert today) | mechanical (drop) | [E] |
| `xs-spacing` | 11 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.{top,bottom}: "xs" | mechanical after the scale decision | [E] |
| `accent-bar` | 11 | treats row 1 as background even with one row; bar style | libs/blocks/text/text.js:108; text.css:115 | accent: "bar" | design | [E] |
| `xxs-spacing-bottom` | 10 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.bottom: "2xs" | mechanical after the scale decision | [E] |
| `xxxl-spacing-bottom` | 10 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.bottom: "3xl" | mechanical after the scale decision | [E] |
| `roc-172602` | 9 | nothing (tag) | — | drop | mechanical (drop) | [E] |
| `xl-body` | 8 | swaps the block's body size class | libs/utils/decorate.js:286-298 via text.js:140 | type.body: "xl" | design (one scale map) then mechanical | [E] |
| `s-lockup` | 8 | lockup icon size | libs/styles/iconography.css:65-108 loaded by text.js:156 | lockup.size: "s" | design (one scale map) then mechanical | [E] |
| `m-button` | 7 | button size (descendant rule, any block) | libs/styles/styles.css:389-408 | button.size: "m" | design (one scale map) then mechanical | [E] |
| `xs-heading` | 7 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via text.js:140 | type.heading: "xs" | design (one scale map) then mechanical | [E] |
| `xxxl-spacing` | 7 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.{top,bottom}: "3xl" | mechanical after the scale decision | [E] |
| `intro` | 7 | shortcut: max-width-8 + xxl-spacing-top + xl-spacing-bottom | libs/blocks/text/text.js:133 | expand to width + spacing fields, then drop | engineering + design (a shape the new block must build, or refuse) | [E] |
| `trustcenter-nda-sign` | 7 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `trustcenter-error` | 7 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `trustcenter-nda-document` | 7 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `l-detail` | 6 | swaps the block's detail size class | libs/utils/decorate.js:286-298 via text.js:140 | type.detail: "l" | design (one scale map) then mechanical | [E] |
| `l-spacing-top-desktop` | 6 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.desktop.top: "lg" | mechanical after the scale decision | [E] |
| `xs-spacing-top` | 6 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.top: "xs" | mechanical after the scale decision | [E] |
| `ax-eyebrow` | 5 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `l-rounded-corner` | 4 | corner radius | libs/styles/rounded-corners.css:1-39 loaded by text.js:155 | corners: "l" | design (one radius map) then mechanical | [E] |
| `roc-185720` | 3 | nothing (tag) | — | drop | mechanical (drop) | [E] |
| `no-space-bottom` | 2 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.bottom: "none" | mechanical (typo fix) | [E] |
| `xxs-spacing-top` | 2 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via text.js:106 | spacing.top: "2xs" | mechanical after the scale decision | [E] |
| `link-farm` | 2 | link-farm layout, own CSS | libs/blocks/text/text.js:123, :138; link-farms.css | variant: "link-farm" | engineering | [E] |
| `light` | 2 | button colors only | libs/styles/styles.css:422-439 (buttons) + block CSS | theme: "light" | mechanical (theme = variable mode) | [E] |
| `legal` | 2 | xxsmall size table (xxs heading and body) | libs/blocks/text/text.js:116; text.css:215 | variant: "legal" | engineering + design (a shape the new block must build, or refuse) | [E] |

Seen once: `s-title` → drop (inert); `heading-l` → drop on non-link-farm (inert); `no-border` → drop (inert today); `max-width-6-desktop` → width.desktop: "6col"; `xxs-spacing` → spacing.{top,bottom}: "2xs"; `nospacing-bottom` → spacing.bottom: "none"; `x-xl-spacing-bottom` → spacing.bottom: "xl"; `right` → align: "end"; `grid-width-8` → drop (inert today); `ma-width-8-desktop` → width.desktop: "8col"; `s-button` → button.size: "s"; `xl-padding-bottom` → spacing.bottom: "xl"; `m-gap` → drop (inert today); `bo-spacing-bottom` → spacing.bottom: "none"; `max-desktop-width-10` → width.desktop: "10col"; `ll-spacing-top` → spacing.top: "lg"; `id-45cb0530` → drop; `id-c18f1e05` → drop; `id-87b20000` → drop; `id-b93bc708` → drop; `id-5b9d0af1` → drop; `id-e3203501` → drop; `id-647491ed` → drop; `id-ead1270c` → drop; `id-7133c9bb` → drop; `id-f15cf6bb` → drop; `id-f736e773` → drop; `body-l` → type.body: "l"; `faqs` → drop (inert today); `xxl-bottom` → spacing.bottom: "2xl"; `xxl-top` → spacing.top: "2xl"; `unstyled-list` → list.style: "none"; `contained` → drop (inert today); `xxs-body` → type.body: "2xs"; `id-e866ce74` → drop; `id-db838d48` → drop; `id-36858b4d` → drop; `id-98e68159` → drop; `id-d2de4bdf` → drop; `id-b18e9133` → drop; `id-07284fe5` → drop; `l-rounded-corners-image` → media.corners: "l"; `trustcenter-signed-out` → drop (inert today); `trustcenter-public-domain` → drop (inert today).

### editorial-card (10.03% of instances; 524 sampled, 0 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `l-rounded-corners` | 342 | corner radius | libs/styles/rounded-corners.css:1-39 loaded by editorial-card.js:186 | corners: "l" | design (one radius map) then mechanical | [E] |
| `no-border` | 316 | removes card border | libs/blocks/editorial-card/editorial-card.css:36 | border: false | design | [E] |
| `s-padding-media` | 252 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | design (inert in Milo, but authored 252 times: find the CSS or drop) | [I] |
| `m-rounded-corners-image` | 252 | corner radius | libs/styles/rounded-corners.css:1-39 loaded by editorial-card.js:186 | media.corners: "m" | design (one radius map) then mechanical | [E] |
| `xl-heading` | 204 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via editorial-card.js:233 | type.heading: "xl" | design (one scale map) then mechanical | [E] |
| `s-spacing-bottom` | 202 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via editorial-card.js:182 | spacing.bottom: "sm" | mechanical after the scale decision | [E] |
| `l-body` | 196 | swaps the block's body size class | libs/utils/decorate.js:286-298 via editorial-card.js:233 | type.body: "l" | design (one scale map) then mechanical | [E] |
| `l-shadow` | 196 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | design (inert in Milo, but authored 196 times: find the CSS or drop) | [I] |
| `s-lockup` | 119 | lockup icon size | libs/styles/iconography.css:65-108 loaded by editorial-card.js:8 | lockup.size: "s" | design (one scale map) then mechanical | [E] |
| `open` | 108 | whole card is one link; adds l-rounded-corners-image + static-links-copy | libs/blocks/editorial-card/editorial-card.js:159-183 | link: "whole-card" | engineering | [E] |
| `static-links-copy` | 89 | body links not underlined-blue | libs/blocks/editorial-card/editorial-card.css:58; js:165 | links.body: "static" | mechanical | [E] |
| `click` | 74 | whole card clickable | libs/blocks/editorial-card/editorial-card.css:38 | link: "whole-card" | engineering | [E] |
| `media-square` | 72 | block CSS/JS rule (see ref) | libs/blocks/editorial-card/editorial-card.css:246 | media.aspect: "square" | design (one aspect list) then mechanical | [E] |
| `hover-scale` | 69 | media scales on hover (with click) | libs/blocks/editorial-card/editorial-card.css:42-46 | hover: "scale" | design | [E] |
| `s-body` | 69 | swaps the block's body size class | libs/utils/decorate.js:286-298 via editorial-card.js:233 | type.body: "s" | design (one scale map) then mechanical | [E] |
| `l-heading` | 68 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via editorial-card.js:233 | type.heading: "l" | design (one scale map) then mechanical | [E] |
| `desktop-border` | 56 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | design (inert in Milo, but authored 56 times: find the CSS or drop) | [I] |
| `h-shadow` | 56 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | design (inert in Milo, but authored 56 times: find the CSS or drop) | [I] |
| `footer-align-bottom` | 56 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | design (inert in Milo, but authored 56 times: find the CSS or drop) | [I] |
| `center` | 48 | centers card text and actions | libs/blocks/editorial-card/editorial-card.css:213, :284 | align: "center" | mechanical | [E] |
| `footer-align-left` | 44 | footer text start-aligned | libs/blocks/editorial-card/editorial-card.css:166, :289 | footer.align: "start" | mechanical | [E] |
| `static-links` | 36 | links not underlined/blue | libs/styles/styles.css:967 | links: "static" | mechanical | [E] |
| `s-heading` | 22 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via editorial-card.js:233 | type.heading: "s" | design (one scale map) then mechanical | [E] |
| `m-body` | 21 | swaps the block's body size class | libs/utils/decorate.js:286-298 via editorial-card.js:233 | type.body: "m" | design (one scale map) then mechanical | [E] |
| `xs-body` | 14 | swaps the block's body size class | libs/utils/decorate.js:286-298 via editorial-card.js:233 | type.body: "xs" | design (one scale map) then mechanical | [E] |
| `l-button` | 12 | button size (descendant rule, any block) | libs/styles/styles.css:389-408 | button.size: "l" | design (one scale map) then mechanical | [E] |
| `s-rounded-corners` | 11 | corner radius | libs/styles/rounded-corners.css:1-39 loaded by editorial-card.js:186 | corners: "s" | design (one radius map) then mechanical | [E] |
| `xl-lockup` | 10 | lockup icon size | libs/styles/iconography.css:65-108 loaded by editorial-card.js:8 | lockup.size: "xl" | design (one scale map) then mechanical | [E] |
| `m-heading` | 9 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via editorial-card.js:233 | type.heading: "m" | design (one scale map) then mechanical | [E] |
| `xs-lockup` | 8 | lockup icon size | libs/styles/iconography.css:65-108 loaded by editorial-card.js:8 | lockup.size: "xs" | design (one scale map) then mechanical | [E] |
| `grid-8` | 7 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `no-spacing` | 6 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via editorial-card.js:182 | spacing.{top,bottom}: "none" | mechanical after the scale decision | [E] |
| `media-wide` | 6 | block CSS/JS rule (see ref) | libs/blocks/editorial-card/editorial-card.css:246 | media.aspect: "wide" | design (one aspect list) then mechanical | [E] |
| `media-standard` | 6 | block CSS/JS rule (see ref) | libs/blocks/editorial-card/editorial-card.css:246 | media.aspect: "standard" | design (one aspect list) then mechanical | [E] |
| `xxs-heading` | 5 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via editorial-card.js:233 | type.heading: "2xs" | design (one scale map) then mechanical | [E] |
| `dark` | 4 | dark card | libs/blocks/editorial-card/editorial-card.css:22-23 | theme: "dark" | mechanical (theme = variable mode) | [E] |
| `grid-6` | 4 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `no-spacing-top` | 3 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via editorial-card.js:182 | spacing.top: "none" | mechanical after the scale decision | [E] |
| `no-spacing-bottom` | 3 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via editorial-card.js:182 | spacing.bottom: "none" | mechanical after the scale decision | [E] |
| `m-lockup` | 3 | default lockup size when none given | libs/blocks/editorial-card/editorial-card.js:187 | lockup.size: "m" (default; drop when equal) | design (one scale map) then mechanical | [E] |
| `xs-heading` | 3 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via editorial-card.js:233 | type.heading: "xs" | design (one scale map) then mechanical | [E] |
| `media-tall` | 3 | block CSS/JS rule (see ref) | libs/blocks/editorial-card/editorial-card.css:246 | media.aspect: "tall" | design (one aspect list) then mechanical | [E] |
| `m-spacing-top` | 3 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via editorial-card.js:182 | spacing.top: "md" | mechanical after the scale decision | [E] |
| `xl-spacing-bottom` | 3 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via editorial-card.js:182 | spacing.bottom: "xl" | mechanical after the scale decision | [E] |

Seen once: `id-cb6842dc` → drop; `id-a0bae07b` → drop; `id-93104827` → drop; `id-a902c392` → drop; `id-1ccc7e06` → drop; `id-29aaec31` → drop; `id-dd5f390f` → drop.

### media (6.72% of instances; 332 sampled, 9 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `m-body` | 94 | swaps the block's body size class | libs/utils/decorate.js:286-298 via media.js:122 | type.body: "m" | design (one scale map) then mechanical | [E] |
| `s-heading` | 88 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via media.js:122 | type.heading: "s" | design (one scale map) then mechanical | [E] |
| `small` | 65 | size preset: sets heading/body/detail together | libs/blocks/media/media.js:13-18, :69 | size: "s" | design (one preset map per block) then mechanical | [E] |
| `l-heading` | 59 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via media.js:122 | type.heading: "l" | design (one scale map) then mechanical | [E] |
| `l-body` | 57 | swaps the block's body size class | libs/utils/decorate.js:286-298 via media.js:122 | type.body: "l" | design (one scale map) then mechanical | [E] |
| `l-spacing-bottom` | 53 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.bottom: "lg" | mechanical after the scale decision | [E] |
| `medium-compact` | 46 | size table m-compact (xl heading, m body) | libs/blocks/media/media.js:16; media.css:331 | size: "m-compact" | design (one preset map per block) then mechanical | [E] |
| `l-spacing` | 40 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.{top,bottom}: "lg" | mechanical after the scale decision | [E] |
| `max-width-10-desktop` | 38 | caps foreground width | libs/styles/styles.css:673-677, :1112-1115, :1166 (needs .con-block) | width.desktop: "10col" | design (one width map) then mechanical | [E] |
| `s-body` | 36 | swaps the block's body size class | libs/utils/decorate.js:286-298 via media.js:122 | type.body: "s" | design (one scale map) then mechanical | [E] |
| `s-spacing-top` | 29 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.top: "sm" | mechanical after the scale decision | [E] |
| `no-spacing` | 28 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.{top,bottom}: "none" | mechanical after the scale decision | [E] |
| `no-spacing-bottom` | 28 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.bottom: "none" | mechanical after the scale decision | [E] |
| `xl-spacing-bottom` | 23 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.bottom: "xl" | mechanical after the scale decision | [E] |
| `l-spacing-top` | 19 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.top: "lg" | mechanical after the scale decision | [E] |
| `center` | 18 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `media-compact` | 17 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `m-spacing-bottom` | 17 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.bottom: "md" | mechanical after the scale decision | [E] |
| `large` | 15 | size preset: sets heading/body/detail together | libs/blocks/media/media.js:13-18, :69 | size: "l" | design (one preset map per block) then mechanical | [E] |
| `m-heading` | 14 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via media.js:122 | type.heading: "m" | design (one scale map) then mechanical | [E] |
| `no-spacing-top` | 13 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.top: "none" | mechanical after the scale decision | [E] |
| `checklist` | 11 | checklist list style | libs/blocks/media/media.js:64; media.css:134 | variant: "checklist" | engineering + design (a shape the new block must build, or refuse) | [E] |
| `xl-spacing` | 11 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.{top,bottom}: "xl" | mechanical after the scale decision | [E] |
| `medium` | 10 | size preset: sets heading/body/detail together | libs/blocks/media/media.js:13-18, :69 | size: "m" | design (one preset map per block) then mechanical | [E] |
| `static-links` | 9 | links not underlined/blue | libs/styles/styles.css:967; libs/blocks/media/media.css:263 | links: "static" | mechanical | [E] |
| `media-reverse-mobile` | 8 | image after text on mobile | libs/blocks/media/media.css:61 | media.order.mobile: "reverse" | design | [E] |
| `s-spacing-bottom` | 6 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.bottom: "sm" | mechanical after the scale decision | [E] |
| `xxl-detail` | 5 | swaps the block's detail size class | libs/utils/decorate.js:286-298 via media.js:122 | type.detail: "2xl" | design (one scale map) then mechanical | [E] |
| `dark` | 4 | block CSS/JS rule (see ref) | libs/blocks/media/media.css:8 | theme: "dark" | mechanical (theme = variable mode) | [E] |
| `m-rounded-corners-image` | 3 | corner radius | libs/styles/rounded-corners.css:1-39 loaded by media.js:50-53 | media.corners: "m" | design (one radius map) then mechanical | [E] |
| `xl-heading` | 3 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via media.js:122 | type.heading: "xl" | design (one scale map) then mechanical | [E] |
| `l-rounded-corners` | 2 | corner radius | libs/styles/rounded-corners.css:1-39 loaded by media.js:50-53 | corners: "l" | design (one radius map) then mechanical | [E] |
| `l-rounded-corners-image` | 2 | corner radius | libs/styles/rounded-corners.css:1-39 loaded by media.js:50-53 | media.corners: "l" | design (one radius map) then mechanical | [E] |
| `m-spacing` | 2 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.{top,bottom}: "md" | mechanical after the scale decision | [E] |
| `xxxl-spacing-bottom` | 2 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via media.js:55 | spacing.bottom: "3xl" | mechanical after the scale decision | [E] |
| `xl-button` | 2 | button size (descendant rule, any block) | libs/styles/styles.css:389-408 | button.size: "xl" | design (one scale map) then mechanical | [E] |
| `merch` | 2 | merch variant | libs/blocks/media/media.js:64; media.css:306 | variant: "merch" | engineering + design (a shape the new block must build, or refuse) | [E] |
| `l-lockup` | 2 | nothing in Milo for this block (iconography.css not loaded by this block) | — | drop (inert today) | mechanical (drop) | [E] |

Seen once: `xxl-spacing-bottom` → spacing.bottom: "2xl"; `m-button` → button.size: "m"; `m-spacing-top` → spacing.top: "md"; `media-compact-heading-l-spacing-top` → drop (inert today); `small-compact` → size: "s-compact"; `bio` → variant: "bio"; `id-00295a36` → drop; `id-11a03fa1` → drop; `links` → drop (inert today); `id-e329c6c7` → drop; `id-afef31ed` → drop.

### icon-block (5.15% of instances; 276 sampled, 0 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `vertical` | 215 | icon above text | libs/blocks/icon-block/icon-block.css:131 | orientation: "vertical" | design | [E] |
| `small` | 173 | size preset: sets heading/body/detail together | libs/blocks/icon-block/icon-block.js:22-34, :82 | size: "s" | design (one preset map per block) then mechanical | [E] |
| `xs-spacing` | 123 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via icon-block.js:116 | spacing.{top,bottom}: "xs" | mechanical after the scale decision | [E] |
| `center` | 105 | block CSS/JS rule (see ref) | libs/blocks/icon-block/icon-block.css:166 | align: "center" | mechanical | [E] |
| `medium` | 97 | size preset: sets heading/body/detail together | libs/blocks/icon-block/icon-block.js:22-34, :82 | size: "m" | design (one preset map per block) then mechanical | [E] |
| `s-spacing-bottom` | 46 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via icon-block.js:116 | spacing.bottom: "sm" | mechanical after the scale decision | [E] |
| `inline` | 33 | icon beside text | libs/blocks/icon-block/icon-block.css:88 | orientation: "inline" | design | [E] |
| `l-icon` | 27 | icon size | libs/blocks/icon-block/icon-block.css:160 | icon.size: "l" | design (one scale map) then mechanical | [E] |
| `m-spacing` | 22 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via icon-block.js:116 | spacing.{top,bottom}: "md" | mechanical after the scale decision | [E] |
| `s-body` | 15 | nothing in Milo for this block (block does not call decorateTextOverrides) | — | drop (inert today) | mechanical (drop) | [E] |
| `xs-heading` | 9 | nothing in Milo for this block (block does not call decorateTextOverrides) | — | drop (inert today) | mechanical (drop) | [E] |
| `fullwidth` | 7 | rewritten to full-width by the block | libs/blocks/icon-block/icon-block.js:118 | width: "full" | design | [E] |
| `xl-spacing` | 6 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via icon-block.js:116 | spacing.{top,bottom}: "xl" | mechanical after the scale decision | [E] |
| `large` | 5 | size preset: sets heading/body/detail together | libs/blocks/icon-block/icon-block.js:22-34, :82 | size: "l" | design (one preset map per block) then mechanical | [E] |
| `s-heading` | 4 | nothing in Milo for this block (block does not call decorateTextOverrides) | — | drop (inert today) | mechanical (drop) | [E] |
| `m-header` | 4 | nothing in Milo for this block (block does not call decorateTextOverrides) | — | drop (inert today) | mechanical (drop) | [E] |
| `no-spacing-top` | 4 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via icon-block.js:116 | spacing.top: "none" | mechanical after the scale decision | [E] |
| `no-spacing` | 2 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via icon-block.js:116 | spacing.{top,bottom}: "none" | mechanical after the scale decision | [E] |
| `l-spacing` | 2 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via icon-block.js:116 | spacing.{top,bottom}: "lg" | mechanical after the scale decision | [E] |

Seen once: `light` → theme: "light"; `l-heading` → drop (inert today).

### breadcrumbs (4.91% of instances; 260 sampled, 250 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `no-transform` | 6 | keeps authored letter case | libs/blocks/global-navigation/features/breadcrumbs/breadcrumbs.js:67; global-navigation.css:540 | textTransform: "none" | engineering | [E] |

Seen once: `id-604b89f3` → drop; `id-2d9bd741` → drop; `id-b14761a6` → drop; `id-689759b7` → drop.

### aside (2.9% of instances; 147 sampled, 1 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `l-body` | 88 | swaps the block's body size class | libs/utils/decorate.js:286-298 via aside.js:304 | type.body: "l" | design (one scale map) then mechanical | [E] |
| `large` | 76 | size preset: sets heading/body/detail together | libs/blocks/aside/aside.js:22-32, :52 | size: "l" | design (one preset map per block) then mechanical | [E] |
| `static-links` | 54 | links not underlined/blue | libs/styles/styles.css:967; libs/blocks/aside/aside.css:412 | links: "static" | mechanical | [E] |
| `small` | 41 | size preset: sets heading/body/detail together | libs/blocks/aside/aside.js:22-32, :52 | size: "s" | design (one preset map per block) then mechanical | [E] |
| `media-bottom-mobile` | 26 | block CSS/JS rule (see ref) | libs/blocks/aside/aside.css:115 | media.position.mobile: "bottom" | mechanical | [E] |
| `media-bottom-tablet` | 22 | block CSS/JS rule (see ref) | libs/blocks/aside/aside.css:1016 | media.position.tablet: "bottom" | mechanical | [E] |
| `dark` | 18 | block CSS/JS rule (see ref) | libs/blocks/aside/aside.css:21 | theme: "dark" | mechanical (theme = variable mode) | [E] |
| `xl-heading` | 15 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via aside.js:304 | type.heading: "xl" | design (one scale map) then mechanical | [E] |
| `medium` | 12 | size preset: sets heading/body/detail together | libs/blocks/aside/aside.js:22-32, :52 | size: "m" | design (one preset map per block) then mechanical | [E] |
| `m-body` | 11 | swaps the block's body size class | libs/utils/decorate.js:286-298 via aside.js:304 | type.body: "m" | design (one scale map) then mechanical | [E] |
| `l-button` | 10 | button size (descendant rule, any block) | libs/styles/styles.css:389-408 | button.size: "l" | design (one scale map) then mechanical | [E] |
| `no-spacing` | 10 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via aside.js:297 | spacing.{top,bottom}: "none" | mechanical after the scale decision | [E] |
| `center` | 10 | block CSS/JS rule (see ref) | libs/blocks/aside/aside.css:208 | align: "center" | mechanical | [E] |
| `notification` | 8 | block CSS/JS rule (see ref) | libs/blocks/aside/aside.css:35 | variant: "notification" | engineering + design (a shape the new block must build, or refuse) | [E] |
| `split` | 6 | block CSS/JS rule (see ref) | libs/blocks/aside/aside.css:73 | layout: "split" | design | [E] |
| `container-mobile` | 6 | block CSS/JS rule (see ref) | libs/blocks/aside/aside.css:56 | width.mobile: "container" | design | [E] |
| `m-heading` | 5 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via aside.js:304 | type.heading: "m" | design (one scale map) then mechanical | [E] |
| `half` | 5 | block CSS/JS rule (see ref) | libs/blocks/aside/aside.css:815 | split.ratio: "1:1" | design | [E] |
| `long-form` | 4 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `promobar` | 4 | block CSS/JS rule (see ref) | libs/blocks/aside/aside.css:5 | variant: "promobar" | engineering + design (a shape the new block must build, or refuse) | [E] |
| `s-spacing` | 4 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via aside.js:297 | spacing.{top,bottom}: "sm" | mechanical after the scale decision | [E] |
| `s-padding-bottom` | 3 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `s-body` | 3 | swaps the block's body size class | libs/utils/decorate.js:286-298 via aside.js:304 | type.body: "s" | design (one scale map) then mechanical | [E] |
| `light` | 3 | button colors only | libs/styles/styles.css:422-439 (buttons) + block CSS | theme: "light" | mechanical (theme = variable mode) | [E] |
| `inline` | 2 | block CSS/JS rule (see ref) | libs/blocks/aside/aside.css:339 | orientation: "inline" | design | [E] |
| `l-heading` | 2 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via aside.js:304 | type.heading: "l" | design (one scale map) then mechanical | [E] |
| `l-spacing` | 2 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via aside.js:297 | spacing.{top,bottom}: "lg" | mechanical after the scale decision | [E] |
| `s-lockup` | 2 | lockup icon size | libs/styles/iconography.css:65-108 loaded by aside.js:213 | lockup.size: "s" | design (one scale map) then mechanical | [E] |
| `xxl-heading` | 2 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via aside.js:304 | type.heading: "2xl" | design (one scale map) then mechanical | [E] |
| `rounded-corners` | 2 | corner radius | libs/blocks/aside/aside.css:319 | corners: "m" | design (one radius map) then mechanical | [E] |

Seen once: `extra-small` → size: "xs"; `xxl-body` → type.body: "2xl"; `promo-text-center` → align: "center"; `max-width-8-desktop` → width.desktop: "8col"; `roc-190042` → drop.

### accordion (2.57% of instances; 130 sampled, 7 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `seo` | 98 | emits FAQPage structured data | libs/blocks/accordion/accordion.js:244, :267 | schema: "faq" | engineering | [E] |
| `static-links` | 68 | links not underlined/blue | libs/styles/styles.css:967 | links: "static" | mechanical | [E] |
| `max-width-12-desktop` | 54 | overrides the default max-width-10-desktop | libs/blocks/accordion/accordion.js:272 | width.desktop: "12col" | design (one width map) then mechanical | [E] |
| `quiet` | 26 | quiet item styling | libs/blocks/accordion/accordion.css:154 | emphasis: "quiet" | design | [E] |
| `max-width-12-desktop-large` | 18 | caps foreground width | libs/styles/styles.css:673-677, :1112-1115, :1166 (needs .con-block) | width.desktop: "12col" (large screens) | design (one width map) then mechanical | [E] |
| `xl-spacing-bottom` | 9 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via accordion.js:272 | spacing.bottom: "xl" | mechanical after the scale decision | [E] |
| `verb-subfooter-moblie` | 6 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `no-spacing-top` | 2 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via accordion.js:272 | spacing.top: "none" | mechanical after the scale decision | [E] |
| `small` | 2 | nothing in Milo for this block (block has no size table) | — | drop (inert today) | mechanical (drop) | [E] |

Seen once: `s-spacing-top` → spacing.top: "sm"; `id-255070f7` → drop; `xxl-spacing-bottom` → spacing.bottom: "2xl"; `l-header` → drop (inert today); `container` → drop (inert today); `roc-185720` → drop; `m-spacing-top` → spacing.top: "md"; `xxxl-spacing-bottom` → spacing.bottom: "3xl"; `xs-heading` → drop (inert today); `m-body` → drop (inert today); `editorial` → variant: "editorial"; `l-spacing` → spacing.{top,bottom}: "lg"; `expand-all-button` → expandAll: true.

### marquee (2.07% of instances; 116 sampled, 6 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `dark` | 49 | redundant: marquee adds dark itself unless light or quiet | libs/blocks/marquee/marquee.js:200-201 | drop (default) — mechanical | mechanical (drop) | [E] |
| `split` | 39 | split media layout | libs/blocks/marquee/marquee.css:242 | layout: "split" | design | [E] |
| `light` | 35 | opts out of the default dark | libs/blocks/marquee/marquee.js:200; marquee.css:23 | theme: "light" | mechanical (theme = variable mode) | [E] |
| `one-third` | 25 | split at 1:2 | libs/blocks/marquee/marquee.css:671 | split.ratio: "1:2" | design | [E] |
| `quiet` | 21 | quiet marquee (no default dark) | libs/blocks/marquee/marquee.css:12-25; marquee.js:200 | emphasis: "quiet" | design | [E] |
| `small` | 18 | size preset: sets heading/body/detail together | libs/blocks/marquee/marquee.js:13-18, :229 | size: "s" | design (one preset map per block) then mechanical | [E] |
| `large` | 17 | size preset: sets heading/body/detail together | libs/blocks/marquee/marquee.js:13-18, :229 | size: "l" | design (one preset map per block) then mechanical | [E] |
| `medium` | 16 | size preset: sets heading/body/detail together | libs/blocks/marquee/marquee.js:13-18, :229 | size: "m" | design (one preset map per block) then mechanical | [E] |
| `center` | 16 | block CSS/JS rule (see ref) | libs/blocks/marquee/marquee.css:184 | align: "center" | mechanical | [E] |
| `static-links` | 13 | links not underlined/blue | libs/styles/styles.css:967; libs/blocks/marquee/marquee.css:718 | links: "static" | mechanical | [E] |
| `xl-button` | 11 | nothing on top of the size: large already gives button-xl, others button-l | libs/blocks/marquee/marquee.js:231; styles.css:398 | button.size: "xl" | design (one scale map) then mechanical | [E] |
| `xxl-heading` | 2 | nothing in Milo for this block (block does not call decorateTextOverrides) | — | drop (inert today) | mechanical (drop) | [E] |
| `l-body` | 2 | nothing in Milo for this block (block does not call decorateTextOverrides) | — | drop (inert today) | mechanical (drop) | [E] |
| `s-spacing` | 2 | nothing in Milo for this block (block never gets .con-block, the global spacing rules need it) | — | drop (inert today) | mechanical (drop) | [E] |

Seen once: `s-lockup` → drop (inert today); `id-c13794d4` → drop; `right-to-left` → drop (inert today); `roc-172602` → drop; `xl-spacing` → drop (inert today).

### notification (1.48% of instances; 73 sampled, 0 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `dark` | 64 | block CSS/JS rule (see ref) | libs/blocks/notification/notification.css:47 | theme: "dark" | mechanical (theme = variable mode) | [E] |
| `ribbon` | 58 | ribbon layout | libs/blocks/notification/notification.css:42 | variant: "ribbon" | engineering + design (a shape the new block must build, or refuse) | [E] |
| `no-closure` | 57 | no close button | libs/blocks/notification/notification.js:378, :391 | dismissible: false | engineering | [E] |
| `l-heading` | 57 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via notification.js:419 | type.heading: "l" | design (one scale map) then mechanical | [E] |
| `space-between` | 56 | heading and text spread apart | libs/blocks/notification/notification.css:71, :213 | align: "space-between" | mechanical | [E] |
| `center` | 15 | block CSS/JS rule (see ref) | libs/blocks/notification/notification.css:94 | align: "center" | mechanical | [E] |
| `xl-heading` | 8 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via notification.js:419 | type.heading: "xl" | design (one scale map) then mechanical | [E] |
| `small` | 5 | size preset: sets heading/body/detail together | libs/blocks/notification/notification.js:23 | size: "s" | design (one preset map per block) then mechanical | [E] |
| `m-button` | 2 | button size (descendant rule, any block) | libs/styles/styles.css:389-408 | button.size: "m" | design (one scale map) then mechanical | [E] |
| `pill` | 2 | pill layout | libs/blocks/notification/notification.css:101-108 | variant: "pill" | engineering + design (a shape the new block must build, or refuse) | [E] |
| `xl-icon` | 2 | icon size | libs/blocks/notification/notification.css:289 | icon.size: "xl" | design (one scale map) then mechanical | [E] |
| `roc-161285` | 2 | nothing (tag) | — | drop | mechanical (drop) | [E] |

Seen once: `medium` → size: "m"; `m-body` → type.body: "m"; `xxs-spacing` → spacing.{top,bottom}: "2xs"; `l-button` → button.size: "l"; `no-spacing` → spacing.{top,bottom}: "none"; `l-gap` → drop (inert today); `s-button` → button.size: "s"; `l-spacing` → spacing.{top,bottom}: "lg"; `xl-spacing-top` → spacing.top: "xl"; `split` → layout: "split"; `focus` → focusOnOpen: true; `no-delay` → delay: 0; `flexible` → variant: "flexible"; `xs-heading` → type.heading: "xs"; `no-shadow` → shadow: false; `l-spacing-bottom` → spacing.bottom: "lg"; `quiet` → drop (inert today).

### hero-marquee (1.42% of instances; 73 sampled, 0 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `dark` | 37 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:26 | theme: "dark" | mechanical (theme = variable mode) | [E] |
| `static-links` | 33 | links not underlined/blue | libs/styles/styles.css:967 | links: "static" | mechanical | [E] |
| `center` | 27 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:106 | align: "center" | mechanical | [E] |
| `media-cover` | 25 | media fills the block | libs/blocks/hero-marquee/hero-marquee.css:60, :261 | media.fit: "cover" | design | [E] |
| `xl-heading` | 25 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via hero-marquee.js:142 + distillClasses :33 (also -button) | type.heading: "xl" | design (one scale map) then mechanical | [E] |
| `media-hidden-mobile` | 23 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:317 | media.hidden: ["mobile"] | mechanical | [E] |
| `s-min-height` | 23 | min-height token s | libs/blocks/hero-marquee/hero-marquee.css:23 | minHeight: "s" | design (one height map) then mechanical | [E] |
| `bg-bottom-tablet` | 18 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:390 | background.position.tablet: "bottom" | mechanical | [E] |
| `xxl-heading` | 18 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via hero-marquee.js:142 + distillClasses :33 (also -button) | type.heading: "2xl" | design (one scale map) then mechanical | [E] |
| `bg-bottom-mobile` | 18 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:316 | background.position.mobile: "bottom" | mechanical | [E] |
| `media-hidden-tablet` | 17 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:390 | media.hidden: ["tablet"] | mechanical | [E] |
| `s-lockup` | 14 | lockup icon size | libs/styles/iconography.css:65-108 loaded by hero-marquee.js:79 | lockup.size: "s" | design (one scale map) then mechanical | [E] |
| `xl-button` | 11 | button size (descendant rule, any block) | libs/styles/styles.css:389-408 | button.size: "xl" | design (one scale map) then mechanical | [E] |
| `l-spacing` | 10 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via hero-marquee.js:277 | spacing.{top,bottom}: "lg" | mechanical after the scale decision | [E] |
| `no-min-height` | 10 | unsets min-height | libs/blocks/hero-marquee/hero-marquee.css:22 | minHeight: "none" | design (one height map) then mechanical | [E] |
| `m-body` | 9 | swaps the block's body size class | libs/utils/decorate.js:286-298 via hero-marquee.js:142 + distillClasses :33 (also -button) | type.body: "m" | design (one scale map) then mechanical | [E] |
| `l-lockup` | 9 | default lockup when none given | libs/blocks/hero-marquee/hero-marquee.js:342 | lockup.size: "l" (default; drop when equal) | design (one scale map) then mechanical | [E] |
| `max-width-8-desktop` | 9 | caps foreground width | libs/styles/styles.css:673-677, :1112-1115, :1166 (needs .con-block) | width.desktop: "8col" | design (one width map) then mechanical | [E] |
| `l-body` | 7 | swaps the block's body size class | libs/utils/decorate.js:286-298 via hero-marquee.js:142 + distillClasses :33 (also -button) | type.body: "l" | design (one scale map) then mechanical | [E] |
| `xl-body` | 7 | swaps the block's body size class | libs/utils/decorate.js:286-298 via hero-marquee.js:142 + distillClasses :33 (also -button) | type.body: "xl" | design (one scale map) then mechanical | [E] |
| `m-lockup` | 5 | lockup icon size | libs/styles/iconography.css:65-108 loaded by hero-marquee.js:79 | lockup.size: "m" | design (one scale map) then mechanical | [E] |
| `l-min-height-desktop` | 5 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:587 | minHeight.desktop: "l" | design (one height map) then mechanical | [E] |
| `xxxl-heading` | 5 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via hero-marquee.js:142 + distillClasses :33 (also -button) | type.heading: "3xl" | design (one scale map) then mechanical | [E] |
| `bg-top-mobile` | 4 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:322 | background.position.mobile: "top" | mechanical | [E] |
| `bg-top-tablet` | 4 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:396 | background.position.tablet: "top" | mechanical | [E] |
| `s-min-height-desktop` | 4 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:586 | minHeight.desktop: "s" | design (one height map) then mechanical | [E] |
| `s-body` | 4 | swaps the block's body size class | libs/utils/decorate.js:286-298 via hero-marquee.js:142 + distillClasses :33 (also -button) | type.body: "s" | design (one scale map) then mechanical | [E] |
| `m-min-height-desktop` | 3 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `xs-lockup` | 3 | lockup icon size | libs/styles/iconography.css:65-108 loaded by hero-marquee.js:79 | lockup.size: "xs" | design (one scale map) then mechanical | [E] |
| `m-icon` | 3 | nothing in Milo for this block (no -icon rule in this block) | — | drop (inert today) | mechanical (drop) | [E] |
| `light` | 3 | button colors only | libs/styles/styles.css:422-439 (buttons) + block CSS | theme: "light" | mechanical (theme = variable mode) | [E] |
| `xxl-spacing-top` | 3 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via hero-marquee.js:277 | spacing.top: "2xl" | mechanical after the scale decision | [E] |
| `no-spacing-bottom` | 3 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via hero-marquee.js:277 | spacing.bottom: "none" | mechanical after the scale decision | [E] |
| `l-heading` | 3 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via hero-marquee.js:142 + distillClasses :33 (also -button) | type.heading: "l" | design (one scale map) then mechanical | [E] |
| `xs-spacing-bottom` | 3 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via hero-marquee.js:277 | spacing.bottom: "xs" | mechanical after the scale decision | [E] |
| `l-min-height` | 3 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:24 | minHeight: "l" | design (one height map) then mechanical | [E] |
| `s-button` | 2 | button size (descendant rule, any block) | libs/styles/styles.css:389-408 | button.size: "s" | design (one scale map) then mechanical | [E] |
| `m-button` | 2 | button size (descendant rule, any block) | libs/styles/styles.css:389-408 | button.size: "m" | design (one scale map) then mechanical | [E] |
| `xxl-spacing` | 2 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via hero-marquee.js:277 | spacing.{top,bottom}: "2xl" | mechanical after the scale decision | [E] |
| `media-top-mobile` | 2 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:308 | media.position.mobile: "top" | mechanical | [E] |
| `media-top-tablet` | 2 | block CSS/JS rule (see ref) | libs/blocks/hero-marquee/hero-marquee.css:380 | media.position.tablet: "top" | mechanical | [E] |
| `m-detail` | 2 | swaps the block's detail size class | libs/utils/decorate.js:286-298 via hero-marquee.js:142 + distillClasses :33 (also -button) | type.detail: "m" | design (one scale map) then mechanical | [E] |
| `xxxl-spacing-top` | 2 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via hero-marquee.js:277 | spacing.top: "3xl" | mechanical after the scale decision | [E] |
| `xl-spacing-bottom` | 2 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via hero-marquee.js:277 | spacing.bottom: "xl" | mechanical after the scale decision | [E] |
| `max-width-6-desktop` | 2 | caps foreground width | libs/styles/styles.css:673-677, :1112-1115, :1166 (needs .con-block) | width.desktop: "6col" | design (one width map) then mechanical | [E] |
| `s-icon` | 2 | nothing in Milo for this block (no -icon rule in this block) | — | drop (inert today) | mechanical (drop) | [E] |

Seen once: `xl-lockup` → lockup.size: "xl"; `m-min-height` → minHeight: "m"; `long-form` → drop (inert today); `l-icon` → drop (inert today); `xl-spacing` → spacing.{top,bottom}: "xl"; `s-spacing-bottom` → spacing.bottom: "sm"; `l-spacing-top` → spacing.top: "lg"; `split` → layout: "split"; `no-spacing-top` → spacing.top: "none"; `media-bottom-mobile` → drop (inert today); `media-bottom-tablet` → drop (inert today); `m-spacing` → spacing.{top,bottom}: "md"; `s-spacing` → spacing.{top,bottom}: "sm"; `xxl-body` → type.body: "2xl"; `id-69e2ce67` → drop; `xxxxl-heading` → type.heading: "4xl"; `xl-spacing-top` → spacing.top: "xl"; `l-detail` → type.detail: "l"; `l-button` → button.size: "l" (default; drop when equal).

### share (0.98% of instances; 49 sampled, 43 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `no-spacing` | 2 | nothing in Milo for this block (block never gets .con-block, the global spacing rules need it) | — | drop (inert today) | mechanical (drop) | [E] |
| `no-spacing-top` | 2 | nothing in Milo for this block (block never gets .con-block, the global spacing rules need it) | — | drop (inert today) | mechanical (drop) | [E] |

Seen once: `xxl-spacing-top` → drop (inert today); `l-spacing-bottom` → drop (inert today); `xl-heading` → drop (inert today); `id-e3694849` → drop.

### card (0.95% of instances; 46 sampled, 16 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `border` | 30 | keeps the card border (absent = noBorders) | libs/blocks/card/card.js:96 | border: true | design | [E] |
| `half-height-card` | 12 | card type HALF_HEIGHT | libs/blocks/card/card.js:19 | card.size: "half-height" | design | [E] |
| `half-card` | 8 | card type HALF | libs/blocks/card/card.js:18 | card.size: "half" | design | [E] |


### action-item (0.82% of instances; 40 sampled, 0 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `center` | 34 | block CSS/JS rule (see ref) | libs/blocks/action-item/action-item.css:51 | align: "center" | mechanical | [E] |
| `small` | 18 | block CSS size rule | libs/blocks/action-item/action-item.css:60 | size: "s" | design (one preset map per block) then mechanical | [E] |
| `medium` | 16 | block CSS size rule | libs/blocks/action-item/action-item.css:68 | size: "m" | design (one preset map per block) then mechanical | [E] |
| `rounded-l` | 12 | corner radius | libs/blocks/action-item/action-item.css:36 | media.corners: "l" | design (one radius map) then mechanical | [E] |
| `align-bottom` | 12 | block CSS/JS rule (see ref) | libs/blocks/action-item/action-item.css:43 | align.vertical: "bottom" | mechanical | [E] |
| `zoom` | 12 | block CSS/JS rule (see ref) | libs/blocks/action-item/action-item.css:107 | media.hover: "zoom" | design | [E] |
| `align-center` | 6 | block CSS/JS rule (see ref) | libs/blocks/action-item/action-item.css:47 | align: "center" | mechanical (typo fix) | [E] |
| `xl-spacing-bottom` | 6 | nothing in Milo for this block (block never gets .con-block, the global spacing rules need it) | — | drop (inert today) | mechanical (drop) | [E] |

Seen once: `id-9381dedb` → drop; `id-633f28fd` → drop; `id-6f36d3cd` → drop; `id-d34c13e8` → drop.

### how-to (0.8% of instances; 39 sampled, 1 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `seo` | 37 | emits HowTo structured data | libs/blocks/how-to/how-to.js:121, :140 | schema: "howto" | engineering | [E] |
| `l-spacing` | 7 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via how-to.js:120 | spacing.{top,bottom}: "lg" | mechanical after the scale decision | [E] |
| `l-heading` | 7 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via how-to.js:144 | type.heading: "l" | design (one scale map) then mechanical | [E] |
| `container` | 6 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `xl-heading` | 5 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via how-to.js:144 | type.heading: "xl" | design (one scale map) then mechanical | [E] |
| `no-spacing` | 4 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via how-to.js:120 | spacing.{top,bottom}: "none" | mechanical after the scale decision | [E] |
| `static-links` | 4 | links not underlined/blue | libs/styles/styles.css:967 | links: "static" | mechanical | [E] |
| `large-image` | 4 | large media; same as large-media | libs/blocks/how-to/how-to.js:122; how-to.css:171 | media.size: "large" | design | [E] |
| `center` | 3 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `no-spacing-bottom` | 3 | block padding | libs/styles/styles.css:625-657 (needs .con-block; -tablet :1033+, -desktop :1125+) via how-to.js:120 | spacing.bottom: "none" | mechanical after the scale decision | [E] |
| `l-body` | 3 | swaps the block's body size class | libs/utils/decorate.js:286-298 via how-to.js:144 | type.body: "l" | design (one scale map) then mechanical | [E] |
| `large-media` | 3 | same as large-image | libs/blocks/how-to/how-to.js:122 | media.size: "large" (duplicate) | design | [E] |

Seen once: `s-spacing` → spacing.{top,bottom}: "sm"; `xxl-heading` → type.heading: "2xl"; `media-second` → drop (inert today).

### columns (0.71% of instances; 35 sampled, 18 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `verb-subfooter` | 6 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `container` | 6 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `centered` | 4 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `contained` | 3 | block CSS/JS rule (see ref) | libs/blocks/columns/columns.css:8 | width: "contained" | design | [E] |
| `fullsize` | 3 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |

Seen once: `center` → drop (inert today); `static-links` → links: "static"; `unstyled-list` → drop (inert today); `large` → drop (inert today); `middle` → align.vertical: "center".

### brick (0.64% of instances; 31 sampled, 0 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `rounded-corners` | 25 | corner radius | libs/blocks/brick/brick.css:55 | corners: "m" | design (one radius map) then mechanical | [E] |
| `l-heading` | 24 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via brick.js:156 | type.heading: "l" | design (one scale map) then mechanical | [E] |
| `stack` | 19 | block CSS/JS rule (see ref) | libs/blocks/brick/brick.css:282 | layout: "stack" | design | [E] |
| `light` | 18 | block CSS/JS rule (see ref) | libs/blocks/brick/brick.css:13 | theme: "light" | mechanical (theme = variable mode) | [E] |
| `click` | 16 | block CSS/JS rule (see ref) | libs/blocks/brick/brick.css:9 | link: "whole-card" | engineering | [E] |
| `l-button` | 8 | button size (descendant rule, any block) | libs/styles/styles.css:389-408 | button.size: "l" | design (one scale map) then mechanical | [E] |
| `l-rounded-corners` | 6 | corner radius | libs/styles/rounded-corners.css:1-39 loaded by brick.js:150-153 | corners: "l" | design (one radius map) then mechanical | [E] |
| `media-contain` | 6 | block CSS/JS rule (see ref) | libs/blocks/brick/brick.css:51 | media.fit: "contain" | design | [E] |
| `s-heading` | 4 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via brick.js:156 | type.heading: "s" | design (one scale map) then mechanical | [E] |
| `m-heading` | 3 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via brick.js:156 | type.heading: "m" | design (one scale map) then mechanical | [E] |
| `l-body` | 3 | swaps the block's body size class | libs/utils/decorate.js:286-298 via brick.js:156 | type.body: "l" | design (one scale map) then mechanical | [E] |
| `m-body` | 3 | swaps the block's body size class | libs/utils/decorate.js:286-298 via brick.js:156 | type.body: "m" | design (one scale map) then mechanical | [E] |
| `split` | 3 | block CSS/JS rule (see ref) | libs/blocks/brick/brick.css:51 | layout: "split" | design | [E] |
| `static-links` | 2 | links not underlined/blue | libs/styles/styles.css:967; libs/blocks/brick/brick.css:208 | links: "static" | mechanical | [E] |
| `xl-heading` | 2 | swaps the block's heading size class | libs/utils/decorate.js:286-298 via brick.js:156 | type.heading: "xl" | design (one scale map) then mechanical | [E] |

Seen once: `dark` → theme: "dark"; `m-button` → button.size: "m".

### table (0.55% of instances; 46 sampled, 9 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `header-left` | 25 | block CSS/JS rule (see ref) | libs/blocks/table/table.css:46 | align.header: "start" | mechanical | [E] |
| `left` | 21 | block CSS/JS rule (see ref) | libs/blocks/table/table.css:46 | align: "start" | mechanical | [E] |
| `top` | 21 | block CSS/JS rule (see ref) | libs/blocks/table/table.css:50 | align.vertical: "top" | mechanical | [E] |
| `content-left` | 6 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `center` | 4 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `m-body` | 2 | nothing in Milo for this block (block does not call decorateTextOverrides) | — | drop (inert today) | mechanical (drop) | [E] |
| `m-spacing-bottom` | 2 | nothing in Milo for this block (block never gets .con-block, the global spacing rules need it) | — | drop (inert today) | mechanical (drop) | [E] |
| `static-links` | 2 | links not underlined/blue | libs/styles/styles.css:967 | links: "static" | mechanical | [E] |

Seen once: `xs-icon` → drop (inert today); `xl-spacing-bottom` → drop (inert today); `id-a1f9dad6` → drop; `id-b22868c9` → drop; `id-4ec05c74` → drop; `id-6b4ce6ba` → drop; `merch` → variant: "merch".

### tabs (0.28% of instances; 15 sampled, 0 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `center` | 15 | block CSS/JS rule (see ref) | libs/blocks/tabs/tabs.css:139 | align: "center" | mechanical | [E] |
| `quiet` | 10 | block CSS/JS rule (see ref) | libs/blocks/tabs/tabs.css:266 | emphasis: "quiet" | design | [E] |
| `xl-spacing` | 7 | own padding rule | libs/blocks/tabs/tabs.css:70-90 | spacing.{top,bottom}: "xl" | mechanical after the scale decision | [E] |
| `staggered-intro-merch-cards` | 4 | nothing in Milo C1 tabs; C2 tabs or page code | libs/blocks/tabs/— | engineering: find the reader | engineering + design (a shape the new block must build, or refuse) | [E] |
| `spacing-none-bottom` | 4 | nothing in Milo for this block (block never gets .con-block, the global spacing rules need it) | — | drop (inert today) | mechanical (drop) | [E] |
| `spacing-2xs-static-top` | 3 | C2-only padding; inert on a C1 page | libs/c2/styles/styles.css:792-829 (C2 pages only) | spacing.top: "2xs" | mechanical after the scale decision | [E] |
| `radio` | 3 | block CSS/JS rule (see ref) | libs/blocks/tabs/tabs.css:270 | control: "radio" | engineering | [E] |
| `no-spacing-bottom` | 2 | nothing in Milo for this block (block never gets .con-block, the global spacing rules need it) | — | drop (inert today) | mechanical (drop) | [E] |
| `no-bottom-border` | 2 | block CSS/JS rule (see ref) | libs/blocks/tabs/tabs.css:310 | border.bottom: false | design | [E] |

Seen once: `xl-spacing-top` → drop (inert today); `no-spacing-top` → drop (inert today); `l-spacing` → spacing.{top,bottom}: "lg"; `no-border-bottom` → border.bottom: false; `dark` → theme: "dark".

### figure (0.27% of instances; 16 sampled, 6 bare)

| Word | Uses | What it does in Milo | Milo | Proposed | Decision | |
|---|---|---|---|---|---|---|
| `full-height` | 4 | block CSS/JS rule (see ref) | libs/blocks/figure/figure.css:27 | height: "full" | design | [E] |
| `center` | 4 | nothing in Milo for this block (no selector or class check found) | — | drop (inert today) | mechanical (drop) | [E] |
| `no-spacing-top` | 2 | nothing in Milo for this block (block never gets .con-block, the global spacing rules need it) | — | drop (inert today) | mechanical (drop) | [E] |
| `no-spacing-bottom` | 2 | nothing in Milo for this block (block never gets .con-block, the global spacing rules need it) | — | drop (inert today) | mechanical (drop) | [E] |


### Product-owned blocks in the 34

Not in Milo, so no Milo file:line. Proposal for every word: keep as is, and the owning team confirms. [E] absent from `context/milo`; [I] owner

| Block | Owner | % of instances | Words (uses) |
|---|---|---|---|
| unity | Unity (CC/DC product repo) | 1.18% | `dark` 49, `workflow-firefly` 28, `product-firefly` 25, `feature-upload-image` 21, `workflow-upload` 18, `workflow-acrobat` 6, `workflow-inline-action` 3, `widget-inline-action` 3, `widget-prompt-bar-audio` 3, `feature-generate-image` 2, `workflow-face-swap` 1, `feature-quick-actions` 1, `widget-face-swap` 1, `workflow-prompt-bar-upload` 1, `widget-prompt-bar-upload` 1, `product-photoshop` 1, `feature-tbd` 1, `psw-enabled` 1 |
| firefly-share | Firefly SEO pages (CC repo) | 1.03% | `left-mobile` 50, `left-tablet` 50, `xxl-heading` 49, `no-spacing-top` 8, `xxxl-spacing` 4, `xl-spacing-top` 2, `xl-heading` 1, `xxl-spacing-top` 1, `xxxl-spacing-bottom` 1 |
| firefly-howto | Firefly SEO pages (CC repo) | 1.01% | `container` 49, `xl-spacing-bottom` 49, `xl-spacing-tablet` 49, `xl-spacing-desktop` 49, `static-links` 49, `seo` 49, `s-spacing-top` 47, `xxl-spacing-top` 2 |
| upload-marquee | Firefly/Unity (CC repo) | 0.87% | `static-links` 42, `unity-prompt` 26 |
| template-x | Express | 0.73% | (none) |
| aside-carousel | CC repo | 0.6% | `large` 29, `m-body` 29, `media-bottom-mobile` 29, `static-links` 29 |
| template-x-promo | Express | 0.48% | (none) |
| long-text | Express | 0.48% | `no-background` 6, `v2` 6 |
| search-marquee | Express | 0.42% | `spreadsheet-powered` 20, `v2` 3 |
| seo-nav | Express | 0.4% | `v2` 3 |
| browse-by-category | Express | 0.38% | `card` 17, `fullwidth` 17 |
| collapsible-rows | Express | 0.35% | `ax-heading-xs` 17, `ax-body-s` 17 |
| link-list | Express | 0.27% | `square` 4, `inline` 4, `noarrows` 1, `smart` 1 |
| blog-posts-v2 | Express | 0.23% | `include-heading` 8, `spreadsheet-powered` 3, `v2` 3 |
| faqv2 | Express | 0.23% | `expandable` 11, `no-background` 6 |

## 2. Every variant word, grouped into families

All 362 distinct words from the 393-page sample (329 without Express). "Uses" counts sampled block instances; "% of word uses" is weighted. [E] counts; the family of each word is a rule in `classify.mjs` beside this file [I where noted].
Two families beyond the eight asked for were needed: **surface** (radius, border, shadow) and **product-owned** (words read only by product code).

| Family | Distinct words | Sampled uses | % of word uses | Biggest | One decision covers it? |
|---|---|---|---|---|---|
| type size | 52 | 5069 | 30% | `l-body`, `large`, `xl-heading`, `small` | mostly: one map per role, plus a size-preset table per block |
| spacing | 50 | 3777 | 22% | `xl-spacing-bottom`, `m-spacing-bottom`, `s-spacing-bottom`, `xxl-spacing-top` | yes: map.spacing |
| alignment | 19 | 2282 | 13.5% | `center`, `left-mobile`, `left-tablet`, `left` | yes, mechanical |
| surface (radius, border, shadow) | 20 | 1601 | 9.8% | `l-rounded-corners`, `no-border`, `m-rounded-corners-image`, `s-padding-media` | radius yes (map.radius); border and shadow are per-word design calls |
| behavior | 27 | 1096 | 6.3% | `static-links`, `seo`, `open`, `click` | no: each is a behavior to port |
| structural variant | 27 | 968 | 5.9% | `long-form`, `inset`, `ribbon`, `grid-cta` | no: each is a shape |
| layout/columns | 36 | 974 | 5.5% | `vertical`, `max-width-8-desktop`, `max-width-10-desktop`, `container` | widths yes (map.width); the rest per block |
| media | 33 | 459 | 2.7% | `media-square`, `hover-scale`, `media-bottom-mobile`, `media-cover` | partly: aspect and min-height maps; the rest per word |
| theme/color | 10 | 410 | 2.3% | `dark`, `light`, `quiet`, `no-background` | yes for dark/light (variable mode); others per word |
| product-owned | 37 | 266 | 1.6% | `workflow-firefly`, `unity-prompt`, `product-firefly`, `spreadsheet-powered` | no: owning team |
| one-off | 51 | 64 | 0.4% | `roc-172602`, `roc-185720`, `roc-161285`, `id-69e2ce67` | yes: rule.unknown-words + drop tags |

**type size** (52): `l-body` 951, `large` 545, `xl-heading` 458, `small` 336, `l-heading` 328, `l-title` 292, `m-body` 265, `xxxl-heading` 243, `s-body` 233, `xl-button` 216, `s-heading` 199, `medium` 186, `m-heading` 177, `s-lockup` 144, `xxl-heading` 136, `l-button` 50, `medium-compact` 46, `xs-body` 46, `l-icon` 28, `l-lockup` 26, `xs-heading` 23, `heading-6` 15, `xl-body` 15, `m-button` 13, `m-title` 13, `xl-lockup` 11, `xs-lockup` 11, `m-lockup` 8, `l-detail` 7, `xxs-heading` 5, `xxl-detail` 5, `body-lg` 5 (→ l-body), `m-header` 4 (→ m-heading), `s-button` 4, `m-icon` 3, `xxl-body` 2, `heading-3` 2, `xl-icon` 2, `m-detail` 2, `s-icon` 2, `s-title` 1, `heading-l` 1 (→ l-heading), `extra-small` 1, `small-compact` 1, `xs-icon` 1, `body-l` 1 (→ l-body), `l-header` 1 (→ l-heading), `heading-5` 1, `headin-3` 1 (→ heading-3), `button-lg` 1 (→ l-button), `xxs-body` 1, `xxxxl-heading` 1.

**spacing** (50): `xl-spacing-bottom` 465, `m-spacing-bottom` 336, `s-spacing-bottom` 319, `xxl-spacing-top` 289, `xl-spacing` 225, `m-spacing` 195, `l-spacing-bottom` 190, `no-spacing-top` 176, `l-spacing-top` 168, `no-spacing-bottom` 162, `xl-spacing-top` 156, `l-spacing` 140, `s-spacing-top` 137, `xs-spacing` 134, `no-spacing` 132, `xxl-spacing-bottom` 83, `s-spacing` 63, `s-spacing-bottom-desktop` 51, `xl-spacing-tablet` 49, `xl-spacing-desktop` 49, `xs-spacing-bottom` 48, `xxl-spacing` 48, `m-spacing-top` 33, `s-gap` 19, `xxxl-spacing-top` 17, `xxxl-spacing-bottom` 14, `spacing-m` 12 (→ m-spacing), `xxxl-spacing` 11, `xxs-spacing-bottom` 10, `l-spacing-top-desktop` 6, `xs-spacing-top` 6, `spacing-none-bottom` 4 (→ no-spacing-bottom), `m-gap` 4, `s-padding-bottom` 3, `spacing-2xs-static-top` 3, `spacing-xs-bottom` 3 (→ xs-spacing-bottom), `xxs-spacing` 2, `no-space-bottom` 2 (→ no-spacing-bottom), `xxs-spacing-top` 2, `nospacing-bottom` 1 (→ no-spacing-bottom), `x-xl-spacing-bottom` 1 (→ xl-spacing-bottom), `xl-padding-bottom` 1 (→ xl-spacing-bottom), `l-gap` 1, `bo-spacing-bottom` 1 (→ no-spacing-bottom), `ll-spacing-top` 1 (→ l-spacing-top), `xxl-bottom` 1 (→ xxl-spacing-bottom), `xxl-top` 1 (→ xxl-spacing-top), `spacing-md-top` 1 (→ m-spacing-top), `spacing-lg` 1 (→ l-spacing), `spacing-lg-top` 1 (→ l-spacing-top).

**alignment** (19): `center` 1312, `left-mobile` 341, `left-tablet` 334, `left` 58, `space-between` 56, `footer-align-bottom` 56, `footer-align-left` 44, `header-left` 25, `top` 21, `align-bottom` 12, `align-center` 6 (→ center), `content-left` 6, `centered` 4 (→ center), `hinting-center-mobile` 2, `right` 1, `centre` 1 (→ center), `promo-text-center` 1, `middle` 1, `right-to-left` 1.

**surface (radius, border, shadow)** (20): `l-rounded-corners` 354, `no-border` 320, `m-rounded-corners-image` 255, `s-padding-media` 252, `l-shadow` 196, `desktop-border` 56, `h-shadow` 56, `border` 30, `rounded-corners` 27, `rounded-l` 12, `accent-bar` 11, `s-rounded-corners` 11, `borders` 6, `l-rounded-corner` 4 (→ l-rounded-corners), `borderless` 3 (→ no-border), `l-rounded-corners-image` 3, `no-bottom-border` 2, `rounded` 1 (→ rounded-corners), `no-border-bottom` 1 (→ no-bottom-border), `no-shadow` 1.

**behavior** (27): `static-links` 500, `seo` 185, `open` 108, `click` 90, `static-links-copy` 89, `no-closure` 57, `expandable` 11, `subscribe` 10, `schema` 7, `no-transform` 6, `navigation` 4, `parallax-line-height` 4, `metadata-triggered` 3, `flip` 3, `radio` 3, `carousel` 2, `jump-to` 2, `link-farm` 2, `unstyled-list` 2, `noarrows` 1, `smart` 1, `no-redirect` 1, `focus` 1, `no-delay` 1, `jump-link` 1, `hinting-mobile` 1, `expand-all-button` 1.

**structural variant** (27): `long-form` 673, `inset` 90, `ribbon` 58, `grid-cta` 49, `card` 17, `checklist` 11, `segment` 9, `notification` 8, `intro` 7, `verb-subfooter` 6, `verb-subfooter-moblie` 6 (→ verb-subfooter-mobile), `marquee` 6, `promobar` 4, `staggered-intro-merch-cards` 4, `merch` 3, `perpeptual` 2 (→ perpetual), `segment-timeline-4-8` 2, `hero` 2, `pill` 2, `legal` 2, `section` 1, `tabs` 1, `links` 1, `faqs` 1, `bio` 1, `flexible` 1, `editorial` 1.

**layout/columns** (36): `vertical` 247, `max-width-8-desktop` 131, `max-width-10-desktop` 108, `container` 83, `max-width-12-desktop` 81, `split` 50, `full-width` 48, `inline` 40, `one-third` 25, `fullwidth` 24 (→ full-width), `stack` 19, `max-width-12-desktop-large` 18, `max-width-9-desktop` 12, `half-height-card` 12, `contained` 11, `half-card` 8, `grid-8` 7, `container-mobile` 6, `half` 5, `square` 4, `inline-heading` 4, `full-height` 4, `grid-6` 4, `fullsize` 3, `ups-desktop` 3, `align-height` 3, `max-width-6-desktop` 3, `constrained-width` 2, `show-4` 2, `grid-width-8` 1, `ma-width-8-desktop` 1 (→ max-width-8-desktop), `max-desktop-width-10` 1 (→ max-width-10-desktop), `media-second` 1, `left-split` 1, `tile` 1, `show-3` 1.

**media** (33): `media-square` 72, `hover-scale` 69, `media-bottom-mobile` 56, `media-cover` 25, `media-bottom-tablet` 23, `s-min-height` 23, `media-hidden-mobile` 23, `bg-bottom-tablet` 18, `bg-bottom-mobile` 18, `media-compact` 17, `media-hidden-tablet` 17, `zoom` 12, `no-min-height` 10, `image` 9, `media-reverse-mobile` 8, `media-wide` 6, `media-standard` 6, `media-contain` 6, `l-min-height-desktop` 5, `bg-top-mobile` 4, `bg-top-tablet` 4, `large-image` 4, `s-min-height-desktop` 4, `m-min-height-desktop` 3, `large-media` 3 (→ large-image), `media-tall` 3, `l-min-height` 3, `media-top-mobile` 2, `media-top-tablet` 2, `logo` 1, `brand-image-only` 1, `video` 1, `m-min-height` 1.

**theme/color** (10): `dark` 257, `light` 62, `quiet` 58, `no-background` 12, `blue-bg` 8, `bg` 3, `cool` 3, `highlight` 3, `background-opacity-70` 2, `scrim` 2.

**product-owned** (37): `workflow-firefly` 28, `unity-prompt` 26, `product-firefly` 25, `spreadsheet-powered` 23, `feature-upload-image` 21, `v2` 18, `workflow-upload` 18, `ax-heading-xs` 17, `ax-body-s` 17, `include-heading` 8, `trustcenter-nda-sign` 7, `trustcenter-error` 7, `trustcenter-nda-document` 7, `workflow-acrobat` 6, `ax-eyebrow` 5, `template-page` 3, `template-page-bg` 3, `workflow-inline-action` 3, `widget-inline-action` 3, `widget-prompt-bar-audio` 3, `feature-generate-image` 2, `workflow-face-swap` 1, `feature-quick-actions` 1, `widget-face-swap` 1, `workflow-prompt-bar-upload` 1, `widget-prompt-bar-upload` 1, `product-photoshop` 1, `feature-tbd` 1, `psw-enabled` 1, `tiff-to-pdf` 1, `psd-to-pdf` 1, `gif-to-pdf` 1, `png-to-pdf` 1, `fillsign` 1, `pdf-to-ppt` 1, `trustcenter-signed-out` 1, `trustcenter-public-domain` 1.

**one-off** (51): `roc-172602` 10, `roc-185720` 4, `roc-161285` 2, `id-69e2ce67` 1, `id-e866ce74` 1, `id-9381dedb` 1, `id-633f28fd` 1, `id-6f36d3cd` 1, `id-d34c13e8` 1, `id-a1f9dad6` 1, `id-db838d48` 1, `id-cb6842dc` 1, `id-a0bae07b` 1, `id-93104827` 1, `id-a902c392` 1, `id-1ccc7e06` 1, `id-2d9bd741` 1, `id-00295a36` 1, `id-36858b4d` 1, `id-98e68159` 1, `id-b22868c9` 1, `id-d2de4bdf` 1, `id-4ec05c74` 1, `id-11a03fa1` 1, `id-e329c6c7` 1, `id-b14761a6` 1, `id-afef31ed` 1, `id-b18e9133` 1, `id-07284fe5` 1, `id-6b4ce6ba` 1, `id-29aaec31` 1, `id-dd5f390f` 1, `id-689759b7` 1, `media-compact-heading-l-spacing-top` 1 (→ media-compact + l-heading + l-spacing-top), `id-604b89f3` 1, `id-c13794d4` 1, `id-45cb0530` 1, `id-c18f1e05` 1, `id-87b20000` 1, `id-b93bc708` 1, `id-5b9d0af1` 1, `id-e3203501` 1, `id-647491ed` 1, `id-ead1270c` 1, `id-7133c9bb` 1, `id-f15cf6bb` 1, `id-255070f7` 1, `id-e3694849` 1, `id-f736e773` 1, `roc-197038` 1, `roc-190042` 1.

### Duplicates: one field, several spellings [E] spellings, [I] that they mean the same

30 fields in block classes are written more than one way. Merging them is mechanical once the field exists.

| Field | Spellings (sampled uses) |
|---|---|
| `align: "center"` | `center` 1312, `align-center` 6, `centered` 4, `centre` 1, `promo-text-center` 1 |
| `spacing.bottom: "none"` | `no-spacing-bottom` 162, `spacing-none-bottom` 4, `no-space-bottom` 2, `nospacing-bottom` 1, `bo-spacing-bottom` 1 |
| `type.body: "l"` | `l-body` 951, `body-lg` 5, `body-l` 1 |
| `spacing.bottom: "xl"` | `xl-spacing-bottom` 465, `x-xl-spacing-bottom` 1, `xl-padding-bottom` 1 |
| `type.heading: "l"` | `l-heading` 328, `heading-l` 1, `l-header` 1 |
| `spacing.top: "lg"` | `l-spacing-top` 168, `ll-spacing-top` 1, `spacing-lg-top` 1 |
| `width: "full"` | `full-width` 48, `fullwidth` 24, `fullsize` 3 |
| `corners: "l"` | `l-rounded-corners` 354, `l-rounded-corner` 4 |
| `border: false` | `no-border` 320, `borderless` 3 |
| `spacing.bottom: "sm"` | `s-spacing-bottom` 319, `s-padding-bottom` 3 |
| `spacing.top: "2xl"` | `xxl-spacing-top` 289, `xxl-top` 1 |
| `spacing.{top,bottom}: "md"` | `m-spacing` 195, `spacing-m` 12 |
| `spacing.{top,bottom}: "lg"` | `l-spacing` 140, `spacing-lg` 1 |
| `type.heading: "m"` | `m-heading` 177, `m-header` 4 |
| `width.desktop: "8col"` | `max-width-8-desktop` 131, `ma-width-8-desktop` 1 |
| `width.desktop: "10col"` | `max-width-10-desktop` 108, `max-desktop-width-10` 1 |
| `spacing.bottom: "2xl"` | `xxl-spacing-bottom` 83, `xxl-bottom` 1 |
| `button.size: "l"` | `l-button` 50, `button-lg` 1 |
| `spacing.bottom: "xs"` | `xs-spacing-bottom` 48, `spacing-xs-bottom` 3 |
| `border: true` | `border` 30, `borders` 6 |
| `corners: "m"` | `rounded-corners` 27, `rounded` 1 |
| `spacing.top: "md"` | `m-spacing-top` 33, `spacing-md-top` 1 |
| `media.corners: "l"` | `rounded-l` 12, `l-rounded-corners-image` 3 |
| `width: "8col"` | `grid-8` 7, `grid-width-8` 1 |
| `variant: "verb-subfooter"` | `verb-subfooter` 6, `verb-subfooter-moblie` 6 |
| `media.size: "large"` | `large-image` 4, `large-media` 3 |
| `spacing.top: "2xs"` | `spacing-2xs-static-top` 3, `xxs-spacing-top` 2 |
| `border.bottom: false` | `no-bottom-border` 2, `no-border-bottom` 1 |
| `jumpLinks: true` | `jump-to` 2, `jump-link` 1 |
| `type.heading: "3"` | `heading-3` 2, `headin-3` 1 |

Three of these the code itself proves: `icon-block.js:118` rewrites `fullwidth` to `full-width`; `how-to.js:122` treats `large-image` and `large-media` the same; `tabs.css:171` and `:310` style `no-border-bottom` and `no-bottom-border` separately. [E]
The C1/C2 pairs (`l-body`/`body-lg`, `no-spacing-bottom`/`spacing-none-bottom`) are two dialects, not typos: C2 pages read the second form (`libs/c2/styles/styles.css:792-829`, `decorate.js:286` isC2), C1 pages ignore it. [E]
The `8-desktop-max-width` pattern from the brief did not appear in this sample; its cousins did: `ma-width-8-desktop`, `max-desktop-width-10`. [E]

**Section-metadata styles** add 32 more groups (spaces versus hyphens), out of 139 distinct style tokens:

| Canonical | Spellings (uses) |
|---|---|
| `static-links` | "static links" 266, "static-links" 85 |
| `two-up` | "two up" 160, "two-up" 44 |
| `grid-width-8` | "grid width 8" 135, "grid-width-8" 22 |
| `center` | "center" 114, "centre" 2 |
| `xxl-spacing-top` | "xxl-spacing-top" 104, "xxl spacing top" 1 |
| `xl-spacing` | "xl spacing" 103, "xl-spacing" 47 |
| `m-spacing` | "m spacing" 79, "m-spacing" 40 |
| `three-up` | "three up" 74, "three-up" 62 |
| `s-spacing-top` | "s spacing top" 68, "s-spacing-top" 26 |
| `grid-width-10` | "grid width 10" 64, "grid-width-10" 15 |
| `l-spacing` | "l spacing" 62, "l-spacing" 51 |
| `sticky-bottom` | "sticky bottom" 57, "sticky-bottom" 6 |
| `xl-spacing-top` | "xl-spacing-top" 56, "xl spacing top" 7 |
| `l-spacing-bottom` | "l spacing bottom" 50, "l-spacing-bottom" 7 |
| `four-up` | "four up" 45, "four-up" 25 |
| `xxl-spacing-bottom` | "xxl spacing bottom" 39, "xxl-spacing-bottom" 28, "xxl-spacing bottom" 1 |
| `s-spacing` | "s spacing" 35, "s-spacing" 17 |
| `no-spacing-bottom` | "no-spacing-bottom" 31, "no spacing-bottom" 5 |
| `grid-width-6` | "grid width 6" 28, "grid-width-6" 4 |
| `xxl-spacing` | "xxl spacing" 25, "xxl-spacing" 11 |
| `no-spacing` | "no spacing" 18, "no-spacing" 10 |
| `grid-width-12` | "grid width 12" 16, "grid-width-12" 13 |
| `m-spacing-bottom` | "m-spacing-bottom" 10, "m spacing bottom" 1 |
| `xl-spacing-bottom` | "xl-spacing-bottom" 8, "xl spacing bottom" 5, "xl spacing-bottom" 1 |
| `xxxl-spacing-bottom` | "xxxl spacing bottom" 7, "xxxl-spacing-bottom" 4 |
| `xs-spacing` | "xs spacing" 4, "xs-spacing" 3 |
| `l-gap` | "l gap" 4, "l-gap" 1 |
| `no-spacing-top` | "no-spacing-top" 4, "no spacing top" 1 |
| `s-spacing-bottom` | "s-spacing-bottom" 4, "s spacing bottom" 3 |
| `parallax-stagger-ltr` | "parallax stagger ltr" 3, "parallax-stagger-ltr" 2 |
| `xxxl-gap` | "xxxl gap" 2, "xxxl-gap" 1 |
| `grid-width-11` | "grid width 11" 2, "grid-width-11" 1 |

**Glued and odd words** (one-offs): `media-compact-heading-l-spacing-top` is three words without spaces; 49 `id-xxxxxxxx` and `roc-NNNNNN` tags (nothing in Milo reads them; `mep-lingo.js:7` knows only `roc-fragment`); `trustcenter-*` words belong to the Trust Center app. [E]

## 3. The `text` block, end to end

### What Milo does with it [E]
`libs/blocks/text/text.js`: every row becomes a foreground; with 2+ rows (or `accent-bar`) row 1 is the background (:108-113). A size word picks one of four size tables (`standard`, `inset`, `text`, plus `legal` = xxsmall; :6-26, :116-121). `inset`, `long-form` and `bio` add `max-width-8-desktop`; `full-width` and `intro` are shortcuts for width + spacing (+ center) (:132-133). A row with 2 or 3 cells is mobile/tablet/desktop copies (:28-37). A first picture becomes the image, lockup or icon area (:39-44). Size overrides run last (:140). `l-title` restyles eyebrows (:158).

### Authored shapes [E]
Shapes come from the converter corpus (the 393-page sample has no HTML): **832 text instances in 122 documents**, US cc/dc pages plus the redesign pages and their fragments. Products, accessibility (ACR) and Acrobat pages dominate. One element per token; `p+` is 2+ paragraphs; `[background]` means a background row.

| Shape | Instances | Fits |
|---|---|---|
| `h3 p` | 107 | lead |
| `h2` | 93 | lead |
| `h2 p` | 92 | lead |
| `image` | 67 | lead |
| `p` | 58 | lead |
| `p+` | 44 | lead |
| `cta` | 31 | lead |
| `h3` | 26 | lead |
| `h2 p+` | 26 | lead |
| `[background] h2` | 21 | lead |
| `h1` | 19 | lead |
| `[background] h2 p` | 14 | lead |
| `h3 p+` | 14 | lead |
| `image h2 list` | 13 | lead |
| `hr` | 12 | flow |
| `p list` | 10 | lead |
| `image h3 p+` | 10 | lead |
| `p cta` | 9 | lead |
| `[background] p` | 8 | lead |
| `list` | 8 | lead |
| `image p` | 8 | lead |
| `[background] h1` | 6 | lead |
| `h1 p` | 5 | lead |
| `h3 p+ list` | 5 | lead |
| `[background] h3 p hr` | 5 | flow |

826 of 832 have exactly one foreground cell. 94 have a background row; its values are mostly hex literals: `#f5f5f5` 23, `#fafafa` 22, `#ffffff` 16, `#f8f8f8` 6, `#f0f0f7` 5, `#202020` 5, and gradients. Headings: h2 297, h3 236, h1 37. An eyebrow line (p before the heading) appears only 5 times.

### Draft typed model [I]
Two shapes, the same field types:

```
text.lead   = { background?, media?, eyebrow?, heading?: {level, text}, body: (paragraph|list)[], actions?: button[] }
text.flow   = (heading | paragraph | list | divider | image | video | actions)[]      // articles, legal, ACR pages
look        = { variant: default|long-form|inset|legal|link-farm, size: s|m|l|xl,
                align, align.mobile, align.tablet, spacing.top, spacing.bottom, width.desktop,
                theme: dark|light (mode), links: static, type.heading/body/detail (overrides),
                eyebrow.style, button.size, lockup.size, orientation, accent, list.style }
expand on read: intro → width 8col + spacing 2xl/xl;  full-width → width 8col + center + spacing 2xl
```
Full field notes are in `decisions.json` → `text.model`.

### How many convert [E] on the corpus, [I] for the site
| | Instances | Share |
|---|---|---|
| Fit `text.lead` | 762 | 91.6% |
| Fit only `text.flow` | 60 | 7.2% |
| Residue | 10 | 1.2% |

Residue reasons: no foreground row (background only) 4; empty-cell 3; fragment 1; more than one row or column 2.

Read this fit with care: `text` is a rich-text container, so a loose grammar fits almost everything, and the element sort here is coarse (a paragraph that mixes a button and text counts as a paragraph). The fit says the content can be typed; it does not say the page will look the same. Content shape is the easy half. The words decide whether an instance converts without a person:
- Of 2298 text instances in the 393-page sample, **1429** (60.3% weighted) carry only words that map once the shared maps and the text size presets are decided. [E] count, [I] that the maps get decided
- **447** (19.6% weighted) carry only words that need no decision at all (alignment, theme, static links, drops). [E]
- What blocks the rest is mostly `long-form` (668 uses) and `inset` (90): shapes the new block must build. Deciding those two lifts coverage the most. [E] counts, [I] priority

## 4. Decision effort

### Shared decisions (made once, each unlocks many words) [I]
| Id | Who | Decision | Covers |
|---|---|---|---|
| map.spacing | design | Milo spacing steps (none, xxs–xxxl; C2 none–5xl) to acom spacing tokens, top and bottom, per breakpoint | spacing family |
| map.type.heading | design | Milo heading sizes xxs–xxxxl (and C2 heading-1..6) to acom type roles | *-heading |
| map.type.body | design | Milo body sizes xxs–xxl to acom body roles | *-body |
| map.type.detail-title | design | detail and title sizes (eyebrows) to acom eyebrow roles; l-title included | *-detail, *-title, l-title |
| map.button | design | button sizes s–xl to S2 button sizes | *-button |
| map.lockup-icon | design | lockup and icon sizes xs–xl to product-lockup / icon sizes | *-lockup, *-icon |
| map.width | design | max-width-6/8/10/12(-desktop) and grid-width-N to acom content widths | max-width-*, grid-* |
| map.radius | design | Milo radius s/m/l/xl (4/8/16px) and -image variants to acom corner tokens | *rounded-corners* |
| map.min-height | design | hero min-heights s/m/l (+desktop) to acom heights | *-min-height* |
| map.aspect | design | media aspect list square/wide/standard/tall | media-square etc. |
| map.theme | design sign-off, then mechanical | dark/light become a variable mode on the block or section, never a hardcoded context | dark, light |
| rule.unknown-words | engineering + design | the converter rule for a word nobody mapped: refuse the block (current gate) or drop with a log line | every future unknown |
| rule.inert-words | design | drop words that do nothing in Milo today (keeps the page as it looks now) unless design wants the intent restored | bucket A |
| map.background-color | design | hex backgrounds authored in text/aside background rows (#fafafa, #f5f5f5, #ffffff, gradients) to background tokens | text background rows |

Plus one size-preset table per block that has one (text, media, icon-block, aside, marquee, notification, action-item): 7 design decisions. [E] which blocks, [I] effort

### Per-pair breakdown, Milo-owned blocks in the 34 [E] counts, [I] proposals
| Bucket | Block+word pairs | Sampled uses | Who |
|---|---|---|---|
| A. mechanical: drop (inert or tag) | 132 | 392 (2%) | nobody: a script |
| B. mechanical: rename now | 65 | 2869 (18%) | nobody: a script |
| C. mechanical once a shared map is decided | 249 | 9455 (60%) | nobody, after the shared maps |
| D. design: one word, one call | 42 | 1716 (11%) | design |
| E. engineering + design: a shape to build or refuse | 15 | 860 (5%) | engineering (with design for shapes) |
| F. engineering: a behavior to port | 13 | 405 (3%) | engineering (with design for shapes) |
| Product-owned blocks | 59 | | owning product team |

The design calls (bucket D), biggest first: editorial-card `no-border` 316, editorial-card `s-padding-media` 252, icon-block `vertical` 215, editorial-card `l-shadow` 196, editorial-card `hover-scale` 69, editorial-card `desktop-border` 56, editorial-card `h-shadow` 56, editorial-card `footer-align-bottom` 56, text `grid-cta` 49, text `full-width` 48, marquee `split` 39, text `left` 37, icon-block `inline` 33, text `vertical` 32, card `border` 30, accordion `quiet` 26, marquee `one-third` 25, hero-marquee `media-cover` 25, marquee `quiet` 21, brick `stack` 19, card `half-height-card` 12, action-item `zoom` 12, text `accent-bar` 11, tabs `quiet` 10, media `media-reverse-mobile` 8, and 17 smaller ones.

The engineering calls (E and F): text `long-form` 668, editorial-card `open` 108, accordion `seo` 98, text `inset` 90, editorial-card `click` 74, notification `ribbon` 58, notification `no-closure` 57, how-to `seo` 37, brick `click` 16, media `checklist` 11, aside `notification` 8, text `intro` 7, breadcrumbs `no-transform` 6, aside `promobar` 4, tabs `staggered-intro-merch-cards` 4, tabs `radio` 3, text `link-farm` 2, text `legal` 2, media `merch` 2, notification `pill` 2, text `unstyled-list` 1, media `bio` 1, accordion `editorial` 1, accordion `expand-all-button` 1, notification `focus` 1, notification `no-delay` 1, notification `flexible` 1, table `merch` 1.

### Time, roughly [I]
- Shared maps: 14 decisions + 7 size tables. With the Milo values and the acom tokens side by side, about 2–3 designer days.
- Per-word design calls: 42 pairs, many repeated across blocks (border, shadow, orientation, split). About 2–4 days with one designer and one engineer reading Milo together.
- Engineering: 15 shapes (long-form, inset, ribbon, checklist and others) and 13 behaviors (FAQ/HowTo schema, whole-card links, dismissible). Shapes ride on the block contract work; behaviors are small each. About 1–2 weeks for the Milo blocks.
- Mechanical: 197 pairs now, 249 after the maps. A lookup table in the converter, hours.
- Not counted: product-owned blocks, section-metadata styles (139 tokens, mostly the same spacing and width words), and words the full corpus will add (the sample found 121 words used once; a full crawl will find more). The unknown-word rule handles those.

## 5. Limits
- One sample of 393 public pages, weighted. Words below ~5 uses could be noise or the tip of a bigger group. [E]
- "Does nothing in Milo" means no selector or class check in `context/milo/libs` for that block. Product repos may style some of these words: editorial-card's `l-shadow`, `h-shadow`, `s-padding-media`, `desktop-border`, `footer-align-bottom` (56–252 uses each) have no Milo rule and are marked for a design look rather than a silent drop. [E] absent in Milo, [I] that product CSS styles them
- Text shapes come from a different, smaller, US-only corpus than the word counts. [E]
- The typed field names are proposals in the acom defs style, not decided names. [I]

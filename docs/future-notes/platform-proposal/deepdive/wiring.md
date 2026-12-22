# Hidden wiring in Milo: what silently depends on block names, order, position and authored markup

Date: 2026-12-18. Source: `context/milo` at `8128ea41b` (2026-12-08). All paths below are relative to
`context/milo/libs/` unless they start with `acom/` or `docs/`.

## TL;DR

- Milo has about 30 pieces of code that find blocks by their first class name, by their position on
  the page, or by the exact shape of the authored table (rows, cells, `strong a`, `em a`). None of
  them raise an error when the match fails. They just stop doing their job.
- The four that cost the most if broken: MEP selectors (personalization and Target tests), the
  `daa-lh` / `daa-ll` analytics labels, the link pipeline that runs on authored `<a>` tags before
  any block code (localization, Korea free-trial rule, `#_` flags, commerce links), and the
  block-name lists in `utils.js` (which folder a block loads from, what gets preloaded for LCP,
  which fragments get inlined).
- Renaming a block (for example `router-marquee` to `acom-router-marquee`) breaks at least 12 of
  these at once. Changing the authored content to typed data breaks the rest, because most of the
  wiring runs on the authored DOM *before* the block's own code.
- The fix is not one shim. It is a **wiring section in each block contract** (keep these classes,
  rows, CTA markup and helper calls) plus a **parity test** that runs Milo's real functions over old
  and new DOM and compares the outputs.
- Our own proof of concept already shows the gap: of the 10 `acom-*` blocks in `acom/milo/blocks/`,
  none call `shouldBlockFreeTrialLinks`, `decorateButtons` or any MEP hook, and only one calls
  `processTrackingLabels` [E].

Legend: **[E]** read in the code at the line given. **[I]** inferred from the code, not run.
"Rename" = the block's first class changes. "Re-implement" = same name, new code and DOM.
"Typed data" = the block's content stops arriving as an authored table and comes from JSON or a
schema instead.

---

## 1. Block loading and the name lists (`utils/utils.js`)

### 1.1 `C1_BLOCKS` / `C2_BLOCKS` decide where a block's code comes from [E]
- **Where:** `utils/utils.js:121-166` (`C2_BLOCKS`, 44 names), `:1464-1510` (`getBlockData`).
- **Keys on:** `block.classList[0]` (`:1465`) matched against the lists, plus page metadata
  `foundation: c2`.
- **Breaks if renamed:** a name not in either list loads from the consumer's `codeRoot`, not Milo.
  A C1 name on a C2 page is refused outright: `data-failed="true"`, reason "is a C1 block and
  cannot be used on C2 pages" (`:1517-1521`). In prod, a block whose import fails shows nothing
  (`showError` only runs off prod, `:1537-1539`).
- **Reach:** every block on every page. 44 C2 names; about 12 live redesign pages.
- **Mitigation:** contract field `milo.blockName` that must equal a list entry or an
  `externalLibs` entry; a test that loads each contract's story page with `foundation: c2` and
  asserts `data-block-status="loaded"`, never `data-failed`.

### 1.2 `externalLibs` and MEP `useblockcode` override the path by name [E]
- **Where:** `utils/utils.js:1484-1499` (`externalLibs`), `:1506` (`mep.blocks[name]`),
  `features/personalization/personalization.js:410-424` (`getBlockProps`), `:927-935`.
- **Keys on:** block name = last path segment of the manifest value.
- **Breaks if renamed:** a Target test that says "use block code `/libs/mep/ace1209/tabs`" swaps
  code for every `.tabs` on the page. Renamed block, the test silently does nothing.
  **Re-implemented:** worse. The test still swaps in its *fork of the old code*. `libs/mep/` holds
  27 experiment folders with full block forks (most copied: `section-metadata` 9, `brick` 6,
  `aside` 6, `tabs` 5, `hero-marquee` 4, `rich-content` 3, `explore-card` 3) [E]. Each fork reads
  the old DOM and calls the old helpers.
- **Reach:** every live useblockcode test. Count of live manifests unknown [I].
- **Mitigation:** before a block ships new code, list the forks of it in `libs/mep/` and the
  manifests that point at them; contract field `milo.mepForks` with the owner of each test; ship
  only after those tests end or are re-forked.

### 1.3 `STATIC_BLOCK_DEPS` preloads per block name [E]
- **Where:** `utils/utils.js:2440-2462`, used in `preloadBlockResources` `:2475-2493`.
- **Keys on:** name. `router-marquee` preloads `martech/attributes.js` and `utils/action.js`;
  `tabs` preloads `martech/attributes.js`; `merch*` preload MAS libraries.
- **Breaks if renamed:** no error; the block simply loads those modules late (slower LCP).
- **Reach:** 5 names.
- **Mitigation:** `registerBlockDeps(name, ...)` (exported at `:2464`) from the new block, or a
  contract field `milo.deps` the generator writes into that call.

### 1.4 LCP preload only knows listed names [E]
- **Where:** `utils/utils.js:2518-2603` (`preloadLcpCodeFiles`), filter at `:2550-2556`.
- **Keys on:** the first `parallel-sections` sections (`body > main > div`), first class of each
  block, membership in `C2_BLOCKS`/`C1_BLOCKS`/`externalLibs`; `merch`/`mas-` prefixes trigger
  commerce preloads (`:2552`, `:2560-2585`); `marquee` and `hero-marquee` get extra preloads
  (`:2478-2483`); `{{` in the section HTML triggers placeholder preloads (`:2586`).
- **Breaks if renamed:** an unlisted name gets no `modulepreload`. A name that starts with
  `merch` is treated as commerce and *excluded* from the normal preload. A hero not named
  `marquee`/`hero-marquee` loses its icon and theme style preloads.
- **Reach:** the first section of every page (the LCP).
- **Mitigation:** contract field `milo.lcpEligible: true`; test that the first-section block's
  JS/CSS appear as preloads in the network log.

### 1.5 The LCP section is the first section with a block [E]
- **Where:** `utils/utils.js:3456-3488`.
- **Keys on:** order. `lcpSectionId` = first section whose `blocks.length !== 0`. Post-LCP work
  (martech, Target post-LCP, JSON-LD) waits for it.
- **Breaks if:** a block moves out of section 1, or section 1 becomes default content only, then
  post-LCP work shifts later. Typed data rendered into a non-`div[class]` element is not counted as
  a block (`:2186`, `:scope > div[class]:not(.content)`).
- **Mitigation:** keep blocks as `div.<name>` direct children of sections; page-level test.

### 1.6 Consumer LCP image rule [E for Milo's own site, I for adobe.com]
- **Where:** `scripts/scripts.js:69-81` (Milo's own site).
- **Keys on:** `body > main > div:nth-child(1) > div` having class `marquee`; else the first
  `img` on the page gets `loading=eager` and `fetchpriority=high`.
- **Breaks if:** the hero is renamed (for example `router-marquee` is not `marquee`). The first
  `img` in the document wins instead, which may be a logo. adobe.com's own `scripts.js` lives in a
  consumer repo not checked out here; it likely has a similar rule [I].
- **Mitigation:** contract field `milo.lcpImageSelector`; test that the LCP element is the hero
  image (we already measure this live; `acom/contracts/acom/router-marquee/WORKLOG.md` §36).

### 1.7 `AUTO_BLOCKS` and `DO_NOT_INLINE` [E]
- **Where:** `utils/utils.js:168-197`; `decorateAutoBlock` ~`:1660-1726`.
- **Keys on:** link URLs (`/fragments/`, `mas.adobe.com/studio.html`, `/tools/ost?`, youtube...)
  become blocks named after the map key; `styles: false` skips CSS. `DO_NOT_INLINE` names
  (`accordion`, `columns`, `z-pattern`, `hub-hero`) never get inline fragments.
- **Breaks if typed data:** an authored MAS link inside a block becomes a `merch` or
  `merch-card-autoblock` element *before* the block runs (`:1716-1724`). A block that reads typed
  data never sees those links, so prices and CTAs are missing.
- **Mitigation:** contract field per slot: "accepts MAS link" so the generator calls the same
  autoblock path; fixture with a real MAS link.

### 1.8 Inline fragments are spliced in as rows, but only for listed blocks [E]
- **Where:** `utils/utils.js:2186-2208` (adds `#_inline` to fragment links inside listed blocks),
  `:3319-3336` (`resolveHighPriorityFragments`), `blocks/fragment/fragment.js:58-92`
  (`insertInlineFrag`).
- **Keys on:** block name in the list; the fragment's first `div[class]` block; its `:scope > div`
  rows replace the link's parent (`a.parentElement.replaceWith(...fragChildren)`), or a
  `[data-mep-replace-type]` row or cell.
- **Breaks if renamed:** an unlisted name keeps the fragment as a separate block instead of rows,
  so the content model changes. **Typed data:** the rows never arrive. The homepage is built
  "almost entirely from fragments" (`docs/future-notes/platform-proposal/author.md:49-50`) [E].
- **Mitigation:** the block contract must declare "rows may come from an inline fragment" and the
  test fixtures must include one fragment-fed instance.

### 1.9 `hide-block`, `injectblock`, header and footer by metadata [E]
- **Where:** `utils/utils.js:1513-1516` and `:2476` (`hide-block` removes the block before load),
  `:3319-3324` (mep-lingo block swap removes a `hide-block`), `styles/styles.css:860`;
  `utils/injectblock.js` (metadata `injectblock: a, b` appends blocks by name);
  `utils/utils.js:1971-1977` (`header.className = getMetadata('header') || 'global-navigation'`),
  `:2089-2099` (footer, same pattern).
- **Keys on:** class `hide-block`; block names typed into page metadata.
- **Breaks if renamed:** pages whose metadata says `header: <old-name>` or `injectblock: <name>`
  load nothing. MEP and marketo add `hide-block` to hide/reveal content
  (`personalization.js:269-270`, `blocks/marketo/marketo.js:174,206`); a new block that renders
  into a different element than the one tagged is not hidden.
- **Mitigation:** query-index search for metadata values naming the old block; alias in
  `getBlockData` during the change.

"`block-group`": no runtime code of that name exists. It is a Nala test for carousel and tabs
grouping (`nala/blocks/block-group/*.js`) and a Sidekick library label. The real grouping wiring
is in 3.4 below [E].

---

## 2. Personalization (MEP, Target, mep-lingo)

### 2.1 Manifest selectors become CSS by name and position [E]
- **Where:** `features/personalization/personalization.js:603-647` (`modifySelectorTerm`),
  `:661-694` (`modifyNonFragmentSelector`), `:696-742` (`getSelectedElements`).
- **Keys on:**
  - block name plus number: `marquee1` becomes `.marquee:nth-child(1 of .marquee)` (`:638-644`);
  - `section3` becomes `main > div:nth-child(3)`; `row2` / `col1` become `> div:nth-child(n)`
    (`:617`, `:625-629`), i.e. the **authored table rows and cells**;
  - `primary-cta` = `strong a`, `secondary-cta` = `em a`, `action-area` =
    `*:has(> em a, > strong a)` (`:610-612`): **authored emphasis markup**;
  - `any-marquee` = `[class*="marquee"]`, `any-marquee-section` (`:613-614`): substring of class;
  - `twp buttons`: free-trial text regex in 7 languages over `outerHTML` (`:196`, `:724-731`).
- **When:** `handleCommands` runs from `checkForPageMods` (`utils/utils.js:3415`) before any
  section is decorated (`:3438+`), so selectors match the **authored DOM**, not the rendered one.
  Post-LCP mode skips section 1 (`personalization.js:825`). Fragments re-run commands on their own
  DOM (`blocks/fragment/fragment.js:446`).
- **Breaks if renamed:** `marquee1`, `router-marquee1`, `.news` and similar stop matching. A selector
  that matches nothing is a silent no-op; one that matches several acts on the first only unless
  the manifest adds `#_all` (`:738-740`, `:812-830`). **Re-implemented
  with the same table:** still works, because it runs before the block. **Typed data:** `row2`,
  `col1`, `primary-cta` have nothing to match; every row/col-level test on that block dies.
  `any-marquee` still matches anything with "marquee" in a class, including unrelated new names.
- **Reach:** every MEP manifest and Target activity on redesign pages. Count of live manifests
  unknown [I]; the homepage and pricing run Target (`platform-proposal/author.md:45`) [E].
- **Mitigation:** contract field `milo.mepSelectors`: the list of manifest terms that must keep
  matching (`<name>N`, `rowN`, `primary-cta`). Parity test: run `modifyNonFragmentSelector` for
  each term against the old and new authored fixture and assert the same count of matches.
  Pull every live manifest from the query index and grep selectors for the block's name before
  renaming.

### 2.2 MEP replaces rows and cells by authored structure [E]
- **Where:** `personalization.js:252-268` (`createContent`): a target whose parent is a classed
  `div` is a `row`, whose grandparent is one is a `cell`; the replacement is wrapped in
  `div[data-mep-replace-type]` and later spliced in as a row (`blocks/fragment/fragment.js:66-87`).
- **Breaks if typed data:** there are no rows to replace. **Re-implemented:** the new block must
  accept a row that arrives from a fragment, in place.
- **Mitigation:** contract states row-level replace support; fixture with a replaced row.

### 2.3 `in-block:` commands keyed on block name [E]
- **Where:** `personalization.js:100`, `:524-601` (`registerInBlockActions`); consumers:
  `blocks/global-navigation/global-navigation.js:51`, `c2/blocks/global-navigation/global-navigation.js:247-250`,
  `blocks/merch/merch.js:844`, `:1864`, `blocks/merch-card-collection-autoblock/...js:987`.
- **Keys on:** `config.mep.inBlock['<block-name>']`; also MAS fragment ids inside the selector.
- **Breaks if renamed or re-implemented:** only blocks that read `mep.inBlock[ownName]` obey
  these. Today that is gnav and merch only. A new merch card that does not read
  `mep.inBlock.merch` ignores every promo-modal and MAS-fragment override [I].
- **Mitigation:** contract field `milo.mepInBlock: true` for blocks that must honor it, plus the
  helper call.

### 2.4 `useblockcode` analytics tag by class [E]
- **Where:** `personalization.js:1187-1194` (`addMepAnalytics`):
  `document.querySelectorAll('.<selector>')` gets `data-adobe-target-testid`.
- **Breaks if renamed:** Target reporting loses the test id on the block.

### 2.5 `config.mep.martech` suffix on every block label [E]
- **Where:** `personalization.js:1600`; appended in `martech/attributes.js:79-91`; also used by
  `c2/blocks/router-marquee/router-marquee.js:60-67`.
- **Keys on:** a block calling `decorateSectionAnalytics` (automatic) or doing it itself.
- **Breaks if re-implemented:** a block that writes its own `daa-lh` and sets
  `data-block-daa-lh` (as router-marquee does, `:63`) must append `mep.martech` itself, or
  personalized-variant reporting loses the variant name.

### 2.6 MEP LCP check and preview overlay assume hero names [E]
- **Where:** `features/mep/mep-next/mep-lcp-check.js:295`
  (`findHeroBlock = .marquee, .hero-marquee`), `features/mep/mep-next/mep-overlay/*`.
- **Breaks if renamed:** the check that a test does not hurt LCP finds no hero on a page whose
  hero is `router-marquee` or a new name.

### 2.7 mep-lingo regional swaps keyed on authored row text and block name [E]
- **Where:** `utils/utils.js:1234-1257`: a link in a row whose first cell reads `mep-lingo` is
  marked; `a.dataset.mepLingoBlockSwap = blockName` (first class of the enclosing block);
  `features/mep/lingo.js:52-53` finds it again with `a.closest('.<blockName>')`;
  `blocks/fragment/fragment.js:143-154` removes the `mep-lingo` row.
- **Breaks if typed data:** the special row is just data; no swap. **Renamed between load and
  swap:** none expected, but a block that changes its own class list in `init` breaks the
  `closest` lookup [I].
- **Mitigation:** contract states "accepts a `mep-lingo` row"; fixture with one.

---

## 3. Analytics (`daa-*`, Activity Map, events)

### 3.1 Block label = position plus first 15 characters of the block name [E]
- **Where:** `martech/attributes.js:68-97` (`decorateSectionAnalytics`), called for every
  `main > div` after load (`utils/utils.js:3244-3246`); `data-block` is set at `:3491` and
  `:1905`.
- **Keys on:** section index (`s1`, `s2`), block index inside the section (`b1`, `b2`),
  `block.classList[0].slice(0, 15)`, ancestor `data-nested-lh` (tabs), `mep.martech`.
  Example: `b3|homepage-brick|...` (`martech/attributes.md`).
- **Breaks if renamed:** reports keyed on the label split. `router-marquee` (14 characters)
  becomes `acom-router-mar` (15) [E by arithmetic]. **Re-ordered** (a new wrapper block, a
  metadata block, an extra block in a section): every following `bN` shifts. **Nested blocks:**
  only the outer block keeps `data-block` (`:72-74`), except `tabs`.
- **Reach:** every block, every page. 193 `daa-lh`/`daa-ll` lines across 41 JS files in
  `blocks`, `c2`, `features`, `utils` [E].
- **Mitigation:** contract field `milo.analyticsName` (the 15-character label to keep); compare
  the full `daa-lh` / `daa-ll` attribute list of old vs new on the same fixture. The block can set
  its own `daa-lh` and `data-block-daa-lh` to keep the old label.

### 3.2 Link labels read authored headings, `strong`/`b`, and neighbors [E]
- **Where:** `martech/attributes.js:13-66` (`decorateDefaultLinkAnalytics`).
- **Keys on:** document order of `h1-h6`, `.tracking-header`, and (if no heading) `b`/`strong`;
  link text, `data-tracking-label`, `title`, `aria-label`, image `alt`; the previous section's
  heading when the section class contains `-up` or `milo-card-section` (`:32-37`); `.no-track`
  opt-out; 20-character cap per part.
- **Breaks if re-implemented:** a different heading level, a heading moved after the CTA, an icon
  button with no text, or a CTA rendered as `<button>` gives a different `daa-ll`. **Typed data:**
  labels come from whatever text the new markup has. Any section class containing `-up` by
  accident (for example `sign-up`) changes the header source [I].
- **Mitigation:** same parity test as 3.1.

### 3.3 Label localization maps translated text back to English [E]
- **Where:** `martech/helpers.js:941-955` (`processTrackingLabels` reads
  `config.analyticLocalization` and `mep.analyticLocalization`);
  `personalization.js:983-1000` (`createMartechMetadata`); `c2/blocks/martech-metadata`.
- **Breaks if re-implemented:** a block that writes `daa-ll` without `processTrackingLabels`
  sends French or Japanese text, so one link becomes many rows in reports. Our audit found this
  in our own router marquee (`docs/future-notes/spectrum2-poc-pushback-and-answers.md` §4,
  summarized in `premortem.md` failure mode 2) [E].
- **Mitigation:** contract rule "all custom labels go through `processTrackingLabels`"; lint for
  `setAttribute('daa-ll'` without it.

### 3.4 Tabs move sections into panels and nest labels [E]
- **Where:** `c2/blocks/tabs/tabs.js:539-570`: scans every `div.section` for a
  `section-metadata` row `tab` (also `tab-background`, `link`, `deeplink`), appends that section
  into the panel, sets `data-nested-lh="t<n><3 chars of label>"`.
- **Keys on:** section order, section-metadata row text, tab index.
- **Breaks if:** tabs re-implemented without moving sections; sections reordered; analytics
  labels of every block inside a tab panel change (`t1Pho--...`). Georouting and the region modal
  also look for `.tabs` (`features/georoutingv2/georoutingv2.js:66`, `:443`,
  `features/region-modal/region-modal.js:519-526`) and import `blocks/tabs/tabs.js` by path.
- **Mitigation:** contract field `milo.groupsSections: { key: 'tab' }`; fixture with grouped
  sections.

### 3.5 Block-fired events with fixed names [E]
- **Where:** `c2/blocks/router-marquee/router-marquee.js:19-34` (`<user|auto>-slideseen-N--label`
  sent once the section has `daa-lh`); `personalization.js:335-345` (`analyticifseen`).
- **Breaks if re-implemented:** the event is simply not sent unless the new code sends it with the
  same name. Our router marquee lacked it [E, `premortem.md` failure mode 2].
- **Mitigation:** contract field `milo.events: ['slideseen']`; test that captures
  `sendAnalytics` calls.

### 3.6 Branch deep links carry the block name [E]
- **Where:** `features/branch-quick-links/branch-quick-links.js:47-48`:
  `~placement=<classList[0] of closest [data-block-status="loaded"]>`.
- **Breaks if renamed:** app-install attribution by placement splits.

### 3.7 Activity Map region logic [E external, I local]
- Adobe's docs say Activity Map region logic depends on DOM ids and classes and a bad return
  clears its context data (cited in `premortem.md`). Milo's own Activity Map config is not in this
  repo; it likely reads `daa-lh` [I].

---

## 4. Links, localization and placeholders (run on authored DOM before block code)

### 4.1 The link pipeline runs per section, before blocks [E]
- **Where:** `utils/utils.js:1845-1871` (`decorateLinksAsync`, called at `:2184` for each
  section), `:1006-1100` (`localizeLinkCore`), `:1776-1824` (`decorateLinkElement`),
  `:1826-1833`, `:1744-1771` (`convertStageLinks`).
- **Keys on:** authored `<a>` hrefs and hash flags: `#_dnt` (do not localize), `#_blank`,
  `#_nofollow`, `#_nohtml`, `#_alloy`, `#_evt-login`, `#_evt-copy`, `#_dnb` (do not make a
  block), `#_button-*`, `app.link`; a trailing `| text` in link text becomes `aria-label`
  (`:1815-1822`).
- **Breaks if typed data:** a block that builds `<a>` from JSON after this step gets none of it:
  links stay on the US path in other locales, stage links point at prod, no `nofollow`, no
  `aria-label`, no login handler. The page can look identical in en-US.
- **Reach:** every link in `main`.
- **Mitigation:** generator must emit authored-style `<a>` in the section before load, or call
  `localizeLinkAsync` and `decorateLinksAsync` on its own output; fixture in a non-US locale.

### 4.2 Placeholders `{{key}}` replaced in authored text and attributes [E]
- **Where:** `utils/utils.js:2034-2084` (`findReplaceableNodes`, `decoratePlaceholders`), run per
  section at `:3346-3349` before blocks load; `features/placeholders.js`; geo-IP placeholders
  `:2495-2504`.
- **Breaks if typed data:** `{{try-for-free}}` in JSON is never replaced unless the block calls
  `replaceText` / `replaceKey` itself.
- **Mitigation:** contract field per text slot "may hold placeholders"; test with a placeholder.

### 4.3 Federated paths [E]
- `getFederatedUrl` / `getFederatedContentRoot` are called per block (for example
  `c2/blocks/router-marquee/router-marquee.js:2`, `rich-content`, `news`). Our router marquee did
  not rewrite federated icon paths (`premortem.md`) [E]. Mitigation: contract lists every asset
  slot that may be a `/federal/` path.

---

## 5. Commerce and regional rules

### 5.1 Korea free-trial rule is opt-in per block [E]
- **Where:** `utils/utils.js:672-714` (`shouldAllowKrTrial`, `shouldBlockFreeTrialLinks`).
- **Keys on:** locale `/kr`, link text against a blocklist (`free trial`, `무료 체험판`, `{{try-for-free}}`
  ...), modal path `/kr/cc-shared/fragments/trial-modals`, `#_allow-kr-trial`, metadata
  `allow-kr-free-trial`; removes the link or its `strong`/`em` wrapper.
- **Who calls it:** `utils/decorate.js:61` inside `decorateButtons` (so any block using
  `decorateButtons` or `decorateBlockText`), gnav, footer menu, merch (`blocks/merch/merch.js:1800-1812`),
  `c2/blocks/router-marquee/router-marquee.js:222`. In `c2/blocks`, 23 of 44 blocks reach it [E].
- **Breaks if re-implemented:** a block that styles its own buttons without `decorateButtons`
  shows a free-trial CTA in Korea. All 10 `acom-*` blocks in `acom/milo/blocks/` lack it [E].
- **Mitigation:** contract rule "every CTA passes `shouldBlockFreeTrialLinks`"; a `/kr` fixture
  test with a free-trial CTA that must disappear.

### 5.2 Merch CTA sizing reads other blocks' names [E]
- **Where:** `blocks/merch/merch.js:1740` (`el.closest('.marquee')` makes CTAs large),
  `:1743` (`.merch-offers.upgrade`), `:2166-2210` (`decorateInlineCtas`: special cases
  `.router-marquee`, `.hero-marquee`, `.accordion`, `.media`, any class ending `-button`,
  `getBlockSize`; walks up to the direct child of `.section`).
- **Breaks if renamed:** a renamed router marquee gets MAS CTAs that keep a stray `mas-field`
  wrapper (the comment at `:2170-2173` explains the duplicate span it prevents), and button sizes
  change. This is reverse coupling: merch knows about other blocks, so the other blocks cannot be
  renamed without editing merch.
- **Mitigation:** replace name checks with a data attribute the block sets
  (`data-cta-size`, `data-self-decorates-ctas`); until then, contract field listing the
  merch special cases.

### 5.3 Checkout link creation from authored links [E]
- **Where:** `AUTO_BLOCKS` `{ merch: '/tools/ost?' }`, `{ 'merch-card-autoblock': 'mas.adobe.com/studio.html' }`
  (`utils/utils.js:182-186`), `decorateAutoBlock` (`:1716-1724`), `buildCta` (`merch.js:1739+`),
  `#_tcl` flag (`:1756`).
- **Breaks if typed data:** see 1.7. Prices and checkout links come only from authored links.

### 5.4 MAS fragment personalization [E]
- `in-block:merch https://mas.adobe.com/...#fragment=...` writes overrides into a hidden
  `div.mas-overrides` (`personalization.js:539-575`). A merch card that does not read
  `mep.inBlock.merch.fragments` ignores them (see 2.3).

---

## 6. SEO

### 6.1 Blocks write their own structured data from authored rows [E]
- **Where:** `c2/blocks/faq/faq.js:48-56` (FAQPage from rows with a heading), and C1 blocks
  `accordion`, `how-to`, `editorial-card`, `video-metadata`, `review`, breadcrumbs
  (16 files emit `application/ld+json`). `features/jsonld-graph-manager/` merges them when
  `jsonld-graph-manager` metadata is on; it snapshots boot scripts in `utils/utils.js:3423-3428`.
- **Breaks if re-implemented:** a new FAQ or accordion that does not emit FAQPage loses Google
  rich results. No visual change. The graph manager has golden fixtures per page archetype that
  would catch it only if the new block is in a cohort page [E, `jsonld-graph-manager.md`].
- **Mitigation:** contract field `milo.structuredData: 'FAQPage'`; test compares the JSON-LD on
  old and new.

### 6.2 Canonical, titles, hreflang, georouting [E / I]
- `appendHtmlToCanonicalUrl` and `appendSuffixToTitles` (`utils/utils.js:1341-1361`) read `head`
  only: not block-dependent [E].
- No `hreflang` code in `libs` [E]; hreflang is set outside Milo (consumer or CDN) [I].
- Georouting v2 (`features/georoutingv2/georoutingv2.js`) depends on `.tabs` and the modal
  block by path (`:66`, `:443`, `:458`), not on page blocks [E].
- Headings: preflight counts `h1` (`blocks/preflight/checks/seo.js:35-48`); a block that renders
  its title as `h2` or adds a second `h1` fails preflight. Jump links (`scrollToHashedElement`,
  `utils/utils.js:2858-2870`) target element ids; ids come from section-metadata `anchor`
  (`c2/blocks/section-metadata/section-metadata.js:204-207`, `personalization.js:782-791`) or
  from heading ids the delivery pipeline adds to authored headings [I]. A typed-data heading has
  no such id.

---

## 7. Global CSS that targets block names and classes

### 7.1 Global stylesheets [E]
- `styles/styles.css` (C1 base): `header.global-navigation` (`:784-847`), `.hide-block` (`:860`),
  `div[class*='-up'] .con-block...` (`:659-669`), `.global-navigation.has-breadcrumbs + main
  .section-anchor` (`:986`).
- `c2/styles/styles.css`: `header.global-navigation` and `body:has(.global-navigation) main`
  (`:591-595`); `.section.parallax-garage-door-reveal:has(.rich-content.merch-moment)`
  (`:1522`, `:1551`); class-substring rules `[class*="eyebrow-"]`, `[class*="label-"]`,
  `[class*="caption-"]` (`:764-779`) and `[class*="spacing-…"]` section padding (`:792-836+`).
- **Breaks if renamed:** the garage-door reveal stops for a renamed rich content.
  **Accidental match:** any new class that contains `label-`, `caption-`, `eyebrow-` or
  `spacing-sm` picks up global type or padding. A BEM-style class like `acom-card-label-text`
  matches `[class*="label-"]` [I by selector reading].
- **Mitigation:** generator lint that rejects class names containing those substrings; contract
  lists section classes the block depends on.

### 7.2 Section features keyed on child block names [E]
- `features/bento-stack.js:31`, `:106` (`:scope > .rich-content` sets `--title-height`),
  started by section-metadata when the section is `.bento.stack-mobile`
  (`c2/blocks/section-metadata/section-metadata.js:214-243`).
- Section-metadata masonry counts `:scope > div:not([class*='metadata'])` and rewrites their
  `grid-*` classes (`section-metadata.js:136-160`): block order and count matter.
- `utils/decorate.js:598-604` sets `#autoplay` on videos inside `.marquee, .aside, .hero-marquee,
  .quiz-marquee` and swaps `poster` for `data-rm-poster` inside `.router-marquee`.
- `iconsExcludeBlocks` config (`utils/utils.js:2009-2017`, `:2525`) skips icons by block name.

---

## 8. Preflight and test tooling

- `blocks/preflight/checks/performance.js:29`, `:49`, `:88-97`: the LCP element must be in
  `main > div.section:first-of-type`; message tells authors "make sure the first section is your
  marquee" [E].
- `blocks/preflight/checks/structure.js:6-10`: gnav/footer "loaded" means `.ready` or
  `data-block-status="loaded"` [E]. A new block that never sets `blockStatus` (it is set by
  `loadBlock`, `utils/utils.js:1532`) only fails if it throws.
- Nala end-to-end tests select by block class (`nala/blocks/*`, 37 folders, including `marquee`
  and `tabs`) [E]. A rename breaks them loudly; that is the one place breakage is not silent.

---

## 9. Accessibility helpers

- `aria-label` from a trailing `| label` in authored link text (`utils/utils.js:1815-1822`) [E].
  Lost with typed data (4.1).
- `scripts/accessibility.js` (focus scroll into view) is page-wide, not block-keyed [E].
- `c2/blocks/visually-hidden` is a block by name: authored hidden headings vanish if a page is
  converted and the block is dropped [I].
- `features/japanese-word-wrap.js:10` opt-out class `jpwordwrap-disabled`; consumer config
  supplies exclude selectors that may name blocks [I].

---

## 10. What our proof of concept already misses (evidence)

From `acom/milo/blocks/*/*.js` [E]:

| Block | `daa-` uses | Korea rule / `decorateButtons` | MEP hooks | `processTrackingLabels` |
|---|---|---|---|---|
| acom-router-marquee | 4 | 0 | 0 | 0 |
| acom-tabs | 2 | 0 | 0 | 1 |
| acom-category-router | 1 | 0 | 0 | 0 |
| the other 7 | 0 | 0 | 0 | 0 |

And by name alone, an `acom-*` block on a C2 page: is not in `C2_BLOCKS` so it is not LCP-preloaded
(1.4) and gets no inline fragments (1.8); its label becomes `acom-router-mar` (3.1); MEP
`router-marquee1` does not match (2.1); merch treats it as a stranger (5.2); `decorate.js` video
poster swap does not apply (7.2). The router-marquee work log lists the same open items: "Korea
free-trial rule, MEP preview clone event" and "parity with Milo's helpers (analytics events and
labels, MEP tag, Korea free-trial, federated icons, localized labels)"
(`acom/contracts/acom/router-marquee/WORKLOG.md:806-808`, `:844-846`).

---

## 11. Mitigations, gathered

1. **Keep the name.** Ship a re-implementation under the existing block name (Milo's own route:
   same name, new code in `c2/blocks`), never a prefixed one. This alone removes 1.1-1.4, 1.8,
   2.1 (name terms), 2.4, 2.6, 3.1, 3.6, 5.2, 7.1-7.2. Our `acom-` prefix should be a build-time
   folder name only.
2. **Keep the authored table.** Typed data can be the internal model, but the page should still
   deliver authored rows, `strong a` / `em a` CTAs and `<a>` links, because MEP, links,
   placeholders, autoblocks, mep-lingo and inline fragments all run on them first.
3. **A `milo` wiring section in every contract** (fields named above): `blockName`,
   `analyticsName`, `mepSelectors`, `mepInBlock`, `mepForks`, `events`, `deps`, `lcpEligible`,
   `structuredData`, `groupsSections`, `ctaRules: [krTrial, decorateButtons]`, `slots[].acceptsMasLink`,
   `slots[].placeholders`.
4. **A wiring parity test** per block, on golden fixtures from live pages in en-US and at least
   one other locale plus `/kr`:
   - the same `daa-lh` and `daa-ll` lists (order included);
   - the same match counts for each manifest term in `mepSelectors`;
   - the same `href`s after localization; free-trial CTA gone in `/kr`;
   - the same JSON-LD;
   - the same preload list for a first-section instance;
   - no `data-failed`.
5. **Pre-rename sweep:** query index for page metadata naming the block (`header`, `footer`,
   `injectblock`), MEP manifests mentioning the name or `rowN` on it, and `libs/mep/*/<name>/`
   forks.
6. **Upstream fixes to propose to Milo:** replace merch's name checks with data attributes;
   export the Korea rule as part of a single "decorate CTA" helper; have `analyticsName` come from
   a block attribute instead of `classList[0]`.

---

## 12. Wiring layer diagram (for drawing)

Draw three bands, left to right in time: **Authored page**, **Milo runtime (before block code)**,
**Block code and after**. Consumers of the result sit on the right.

### Nodes

Authored page band:
- A1 `Page metadata` (foundation, header, footer, injectblock, jsonld flag, allow-kr-free-trial)
- A2 `Sections` (order: `main > div`)
- A3 `Block table` (first class = name; rows; cells)
- A4 `Authored links` (`<a>` with `#_` flags, MAS links, fragment links)
- A5 `Emphasis CTAs` (`strong a`, `em a`)
- A6 `Section-metadata rows` (anchor, tab, layout, background, mep-lingo)
- A7 `Placeholders` (`{{key}}`)

Milo runtime band (before block code):
- R1 `Name lists` (C1_BLOCKS, C2_BLOCKS, AUTO_BLOCKS, DO_NOT_INLINE, STATIC_BLOCK_DEPS)
- R2 `MEP / Target commands` (selector translator, useblockcode, in-block, mep-lingo)
- R3 `Link pipeline` (localize, flags, autoblocks, aria-label)
- R4 `Placeholder replace`
- R5 `Inline fragment splicer`
- R6 `LCP preload and LCP section`
- R7 `Loader` (`getBlockData` / `loadBlock`, hide-block)

Block code and after band:
- B1 `Block init` (decorateButtons, own daa, merch calls)
- B2 `Korea free-trial rule`
- B3 `Merch / MAS` (buildCta, decorateInlineCtas)
- B4 `Section analytics` (`daa-lh` `s#`/`b#|name`, `daa-ll`)
- B5 `Section features` (tabs grouping, bento-stack, masonry, garage-door CSS)
- B6 `Block JSON-LD`
- B7 `Global CSS` (gnav, hide-block, `[class*=label-|spacing-|eyebrow-]`)

Consumers band:
- C1 `Adobe Analytics / Activity Map reports`
- C2 `Target activities and MEP manifests`
- C3 `Google rich results`
- C4 `Checkout and pricing`
- C5 `Regional compliance (Korea)`
- C6 `Core Web Vitals (LCP)`
- C7 `Preflight and Nala`
- C8 `Branch app-install attribution`

### Edges (label = what it keys on)

- A3 → R1 "classList[0]"; A1 → R1 "foundation: c2"
- R1 → R7 "folder: milo, c2 or consumer"; R1 → R6 "known names only"; R1 → R5 "inline only for listed names"
- A2 → R6 "first section with a block"; R6 → C6
- A3, A5, A2 → R2 "marquee1, row2, col1, primary-cta, section3"; R2 → C2
- R2 → R7 "useblockcode path by name (libs/mep forks)"
- A6 → R2 "mep-lingo row"; A3 → R2 "mepLingoBlockSwap = name"
- A4 → R3 "href, #_ flags, MAS URLs"; R3 → B3 "merch / merch-card-autoblock elements"
- A7 → R4 "text and attributes"
- A4 → R5 "fragment link in listed block"; R5 → A3 "rows spliced in"
- R7 → B1 "init(block)"
- B1 → B2 "only if decorateButtons or explicit call"; A5 → B2 "link text"; B2 → C5
- B3 → C4; B3 ← B1 "closest .marquee/.router-marquee/.hero-marquee"
- B1 → B4 "data-block-daa-lh opt-out"; A2 → B4 "section index"; A3 → B4 "block index + name[0..15]"; R2 → B4 "mep.martech suffix"; B4 → C1
- A6 → B5 "tab / anchor / layout rows"; B5 → B4 "data-nested-lh"
- A3 → B6 "rows with headings"; B6 → C3
- A3 → B7 "class names and substrings"
- A3 → C8 "~placement = name"
- A2, A3 → C7 "first section, h1 count, class selectors"

### Reading the drawing

Most arrows leave the **Authored page** band and land in the **Milo runtime** band, before the
block runs. That is why a block that renders the same pixels from typed data still breaks them:
the arrows never had a block in the middle. The arrows that pass through **Block init** (B1) are
the ones a new block must call on purpose: Korea rule, own analytics labels, MEP in-block,
JSON-LD.

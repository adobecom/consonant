# Persona: the adobe.com content author

Written 2026-12-18. Research only, no repo edits.
**[E]** = evidenced (source beside it). **[I]** = inferred (our reading).
Main prior source: `docs/future-notes/authoring-research.md` (2026-12-07). This note builds on it
and adds December 2026 Milo PR evidence and the redesign-pages inventory.

Gap up front **[E]**: Milo's own authoring docs redirect to an internal SharePoint site, and
adobecom/milo has GitHub Issues and Discussions turned off (authoring-research.md §4). So almost
everything here is what engineers say about authors in PRs, plus the shape of the tools. We
have no first-hand author voice yet.

## TL;DR

- Authors write tables in documents (Word on SharePoint, and more and more DA, now renamed
  Experience Workspace). Sidekick previews and publishes. M@S Studio holds pricing cards. [E]
- Their biggest pain is silent failure: a wrong block name, variant or row shape does nothing,
  or nothing on production. Preflight checks SEO, links, fragments and prices, never block shape. [E]
- Variants are free-typed words in a header cell. The 10 redesign pages carry 92 distinct
  variant words; rich-content alone has 26 shapes. [E]
- Milo is investing hard in author feedback right now: Preflight pop-up, then a quieter corner
  HUD, live Preflight inside DA, unpublished-dependency highlights, a DA publish dashboard. [E]
- Authors will judge acom on one thing: does my existing page still work, unchanged, in every
  locale. The drop-in rule answers that. Anything that changes a table costs them per locale. [I]

## 1. Who they are and their loop

**Who.** Marketers and web producers on adobe.com: GWP (global web platform), PMM (product
marketing), regional/localization producers. [E: "GWP feedback" in milo#7118; "align with GWP
authoring" in milo#7251; Forge vocabulary lists GWP and PMM, `docs/references/forge.md`.]
They are not developers. aem.live's own guidance says "No HTML, CSS or JSON in content
documents". [E: aem.live/docs/davidsmodel]

**The loop.**

| Step | What they do | Tool | Evidence |
|---|---|---|---|
| Write | Type text, paste block tables, add Section Metadata, link fragments | Word (SharePoint), Google Docs, DA/EW | [E] aem.live markup docs; Milo `tools/da/`, `floodbox` DA_ORIGIN |
| Pick a block | Copy a table from the Library (C1 and C2 lists), or from an old page | Sidekick Library (`.docx` only) | [E] `libs/blocks/library-config/lists/blocks.js`; `tools/sidekick/config.json` includePaths `**.docx**` |
| Preview | Sidekick Preview to `*.aem.page`; Preflight now pops up on preview | Sidekick, Preflight | [E] milo#7118, #7279, #7282 |
| Fix | Read Preflight issues (Blocker to Normal), see diffs of unpublished changes | Preflight "Changes", corner HUD | [E] milo#7250, #7336, #7279 |
| Publish | Publish page, then every fragment, SVG, PDF it depends on | Sidekick Publish (confirm), DA publish dashboard | [E] milo#7250 ("Highlight unpublished dependencies"), #7198 |
| Pricing | Build cards and collections in M@S Studio; paste a Studio link into the page | mas.adobe.com/studio | [E] `acom/contracts/acom/pricing/fixtures/live-page.plain.html` holds `mas.adobe.com/studio.html#content-type=merch-card-collection…query=<id>` |
| Localize | Copy to `langstore`, translate, roll out per locale | Sidekick Localize, Localize project (V2), Rollout | [E] `tools/loc/`, Sidekick config |
| Personalize | MEP manifests (spreadsheets) swap or insert fragments per audience | MEP, Target | [E] `libs/features/personalization/`; pricing page metadata `target on`; milo#7028, #7310 |
| Review | Page comments moved out of Sidekick into Forge Threads | Forge | [E] milo#7341 removes the Annotations plugin "(page comments live in Forge)" |

**The pages themselves [E]** (`acom/docs/redesign-pages-inventory.md`, read 2026-12-17): 10 live
redesign pages, 137 blocks of 23 kinds, plus 130 merch cards. The homepage is built almost
entirely from fragments (`/homepage/fragments/loggedout/redesign/...`). Pricing is 2 blocks and
109 M@S cards, so on that page the author works in Studio, not the document.

## 2. What they need

1. **Forgiving input.** Milo already bends to them [E]:
   - Lowercases Word's capitalized labels "to prevent errors" (milo#1283).
   - `Mobile`/`mobile-viewport` rows work in any case (`VIEWPORT_DELIMITER`, utils.js).
   - Router-marquee slide order accepts commas, spaces or one number per line "so authors can put
     each number on its own line" (milo#7249).
   - New optional rows keep authored case, keys are case-insensitive (milo#6980).
   - New features ship "opt-in" so old pages don't change (milo#7308, #7384).
2. **Clear variants.** A list of valid words for each block, in the place they write. Today the
   Library shows examples, not the allowed set. [I, from library-config reading]
3. **Preview that matches production.** A broken block is a pink box on preview and nothing on
   production. [E: `loadBlock`, `fallback.js`] They need preview to be the truth.
4. **Feedback while editing, not after.** Milo just added live Preflight inside DA Live Preview
   "so authors can see quality issues while editing, without running a separate Preview action"
   (milo#6975). [E] That is the direction authors are being moved.
5. **Examples they can copy.** Kitchen-sink pages and Library entries ("Authoring example:
   Before/After" links in milo#6980). [E]
6. **Speed to publish, without nagging.** The Preflight modal "steals focus" and interrupts
   authors; Milo replaced it with a non-modal corner dock and added `preflight=off` (milo#7279,
   #7282). New naming checks are advisory: "nothing blocks publishing" (milo#7173). [E]
   Authors want help, but not a gate. [I]
7. **Everything published together.** Pages go live while a fragment, SVG or `/federal/`
   fragment is still unpublished (milo#7250). [E]

## 3. Pain points

| Pain | Evidence | E/I |
|---|---|---|
| Silent failure: misspelled block, variant, missing `mobile` group, styles with no space after the comma | `loadBlock` utils.js; router-marquee `groupByViewport` throws; `handleStyle` splits on ", " | E |
| Variant class-name soup: 92 distinct variant words on 10 pages; rich-content has 26 authored shapes; a `text` block carries both `8-desktop-max-width` and `max-width-8-desktop` | `acom/generated/reports/pages.inventory.json` | E |
| Variants renamed under them (`offset` to `media-lg`) | milo#7251 | E |
| Styles that cancel: `spacing-3xl-top` + `spacing-3xl-bottom` = neither | C2 styles.css 813–814; whats-new WORKLOG entry 5 | E |
| Table fragility: an extra Section Metadata row from a copy tool throws a JS error | milo#5108 | E |
| Duplicate fragments from copy-paste leave "no signal to the author" | milo#6190 | E |
| Hidden conventions: icon = link text `<svg url> \| <name>`; video = mp4 URL in a picture's alt text; motion and spacing = class names; three ways to give per-screen images | authoring-research.md §2; `decorateBlockBg` | E |
| Duplicate H1 across screen rows only warns in the console ("should be surfaced in Preflight") | `warnDuplicateH1s`, decorate.js 732 | E |
| Content mistakes code can't see: three News links whose accessible names describe a different story | `acom/contracts/acom/news/WORKLOG.md` (d-news-link-names) | E |
| Warnings scrolled past; then a modal that interrupted | milo#7118, #7279 | E |
| Library only works from `.docx`; DA authors don't get it the same way | Sidekick config includePaths | E (fact) / I (impact) |
| Merged cells, nested blocks hard in Word Online | aem.live davidsmodel | E |
| Localization: any table change repeats in every locale copy | none found publicly | I |

## 4. How they'd react

**The acom approach (drop-ins: same tables, new code).** [I, strongly grounded]
- Relief, mostly. Nothing to relearn. Pages and locales keep working. This matches how Milo
  ships ("opt-in", "unchanged without the option").
- They will notice only if the page looks different. Design drift decisions (type, spacing)
  land on their pages without their action, so they need to know what will change visually.
- Where ours is *more* forgiving (router-marquee without a mobile group works) they gain, but a
  page written against ours could then break on Milo's block. They won't know which code runs.
- The earlier one-block What's New (merge four tables, drop styles) would have drawn pushback:
  a manual edit per page per locale, and loss of control. The owner already reversed it. [E: C2-6]
- They'd still have every pain in §3. Drop-ins fix looks and speed, not authoring.

**A visual page builder (Forge Dials, EW visual editor, Universal Editor).** [I]
- Appealing for copy fixes and per-breakpoint images; Forge already does these behind a flag. [E: forge.md]
- Worry: where does the edit live? If not in the document, the doc and the page drift, and
  localization and MEP (which work on documents and fragments) may not follow. Unknown. [I]
- Universal Editor is not used by adobe.com and would mean moving content. [E: no xwalk in Milo]
- Prior art: S2A Studio, a form editor, "never reached real authors". [E: authoring-research §6]

**Structured content / forms (fields instead of tables).** [I]
- Kills table fragility and variant typos: pick from a list.
- But authors live in Word/DA today, and M@S Studio already shows they accept a form tool for
  pricing. A form per block is plausible if it writes the same table back. [I]
- Cost to them: a second tool, retraining, and losing free-form copy-paste between pages.

**Keeping documents, plus checks (contract writes the Library example and a Preflight panel).** [I]
- Lowest change. Fits the direction Milo is already going (Preflight, live DA checks).
- Must be advisory and quiet, or it joins the "modal that steals focus" complaint.

## 5. What a proposal must show authors

1. **"Your page does not change."** Side by side: today's table, and the same table rendering
   with the new code. On real pages they own (homepage fragment, a product page, plans). Every
   locale.
2. **What will look different**, as a short list with pictures, before it ships. Who signed it off.
3. **What happens when they make a mistake**, before vs after. Ideally a check that names the
   problem in their words ("spacing-3xl-top and -bottom cancel; write spacing-3xl").
4. **The allowed variants for each block**, listed where they work (Library, DA), not in code.
5. **That preview equals production** for our blocks: no pink box on one and blank on the other.
6. **No new gate on publishing** unless they ask for one; advisory first.
7. **M@S untouched**: cards still come from Studio, the Studio link in the page still works. [E:
   merch-card and pricing WORKLOGs say "Authoring: unchanged".]
8. **Localization and MEP still work**: a localized page and a personalized fragment, both rendered.
9. **Where they get help**: Library entry and kitchen-sink page for each acom block.

## 6. Open questions

| Question | Who can answer |
|---|---|
| Are the homepage and product-page fragments in Word/SharePoint or DA/EW today? Is the split moving? | An author; Milo engineering |
| What do authors actually complain about? Support channel, GWP feedback tickets (MWPW-197676 was "GWP feedback") | GWP lead; Milo engineering |
| Do authors use the Library for C2 blocks, or copy from old pages? | An author |
| Who checks a page after a code change they didn't make (drop-in drift)? | GWP / QA |
| Would a block-shape check in Preflight be welcome if advisory? Milo's recent checks suggest yes | Milo engineering |
| Do Forge Dials edits save back into the document? Does that survive Localize and MEP? | Forge team |
| How many locale copies of each redesign fragment exist? (cost of any table change) | Localization |
| Do authors know which blocks are Milo's and which are ours, and do they care? | An author |
| Would authors accept a form per block if it wrote the table for them (M@S Studio as precedent)? | An author; M@S team |

# Alternative architectures for adobe.com pages and its design system

Research note, 2026-12-18. For a proposal that lays out options with honest trade-offs.

How to read it: **[E]** means evidenced, with a source beside it (a URL, or a file in this repo
or the Milo clone at `context/milo`). **[I]** means inferred: our reading, not a measured fact.
Vendor claims are marked as vendor claims even when sourced.

## TL;DR

- **Realistic for adobe.com:** option 1 (Milo plus S2 tokens and contracts, the acom path), with
  option 5 (contracts generate the block code) as the engine under it. Adobe's own authoring
  roadmap (Experience Workspace) lands on the same EDS document model, so this path rides it.
- **Option 2 (Spectrum Web Components inside blocks)** already happens in a small way: Milo vendors
  SWC for merch and forms. Fine for interactive islands. Wrong as the default for marketing blocks.
- **Third-party builders and CMSs (option 3) and headless + Astro (option 4)** are good "if
  starting today" references. For adobe.com they are a full replatform off an Adobe product.
  Not realistic. Steal their ideas: typed block schemas, visual canvas, JSON page data.
- **"Stacky"** is most likely **Stacki** (stacki.build): a new, MIT-licensed visual builder for
  Astro sites. stacky.build does not resolve. Small-site tool, not an enterprise candidate.

---

## The baseline: what Milo is today

- **[E]** Authors write tables in Word on SharePoint, Google Docs, or DA (now renamed Experience
  Workspace). Sidekick previews and publishes. The first row of a table names the block.
  `docs/future-notes/authoring-research.md`; https://www.aem.live/developer/markup-sections-blocks
- **[E]** Nothing checks a block's table shape. A misspelled variant fails silently.
  `docs/future-notes/authoring-research.md`, section TL;DR.
- **[E]** adobe.com judges speed by Core Web Vitals in the field (CrUX): LCP ≤ 2.5 s,
  INP ≤ 200 ms, CLS ≤ 0.1, with Lighthouse as the lab gate. (Internal slide, 2026-12-10, noted
  in project memory.)
- **[E]** Adobe markets EDS as enabling "a 100 Lighthouse score" (vendor claim).
  https://experienceleague.adobe.com/docs/experience-manager-cloud-service/content/edge-delivery/existing-projects.html
- **[E]** Adobe renamed DA to **Experience Workspace (EW)**: a WYSIWYG canvas with a layout mode,
  an AI assistant, MCP connections. "Nothing you've built in DA breaks." It works only with the
  document-based EDS repository. https://www.aem.live/docs/ew/da-is-ew

---

## Option 1. Status quo plus: Milo with S2 tokens and contracts (the acom path)

**What it is.** Keep Milo, EDS and document authoring. Rebuild blocks on Spectrum 2 tokens with a
thin `--acom-*` layer, one JSON contract per component and block, and checks that refuse a block
heavier than Milo's own. Generated drop-ins go into Milo; authors write the same tables.
**[E]** `acom/README.md`, `docs/future-notes/acom-architecture-plan.md`.

- **Who uses it at scale.** Milo itself runs adobe.com (13 engineers on the C2 foundation,
  32 contributors since; project memory). The contract layer is ours and unproven beyond a few
  blocks. **[E]**
- **Authoring.** Unchanged. That is the point and the limit: tables stay error-prone. Contracts
  could generate the library example and a table-shape check (proposed, not built). **[E]/[I]**
- **Developer experience.** Vanilla JS and CSS, no build for Milo. Plus our pipeline (contracts,
  build, checks). One more thing to learn; an engineer's walkthrough worry was "extra files per
  component". **[E]** project memory.
- **Designer experience.** Strongest Figma link of any option: evidence read from Figma, the
  Figma emitter, motion checked against Figma video. **[E]** `acom/README.md` commands.
- **Performance.** Measured near parity: block files 16.4 KB vs Milo's 16.2 KB, plus a 3.5 KB
  shared S2 sheet; styling work 51 ms vs 45 ms on a simulated phone. **[E]**
  `docs/future-notes/spectrum2-poc-pushback-and-answers.md`.
- **Personalization and localization.** Inherits Milo's (MEP, locales, federation), but only
  once our blocks call Milo's helpers. Today our block misses MEP tags, analytics labels and
  regional rules. **[E]** same file, section 4.
- **Governance.** Contracts plus a gate are the strongest governance of any option. Ownership
  after the engagement is the risk. **[E]/[I]**
- **Migration cost.** Lowest. Block by block, no content move. **[I]**
- **Lock-in.** Same as today (EDS). The contracts are portable JSON. **[I]**
- **Fit with Adobe products.** Best. It is EDS, and Spectrum 2 is Adobe's own system. **[I]**

## Option 2. Spectrum Web Components directly inside Milo blocks

**What it is.** Blocks render `<sp-button>`, `<sp-tabs>` and so on from `@adobe/spectrum-wc`
(Lit-based custom elements) instead of plain HTML and CSS.

- **Who uses it.** Adobe's own web apps (Photoshop web, Express) use SWC. **[I]** from public
  Adobe material; not re-verified here. Milo already vendors first-generation SWC in
  `libs/features/spectrum-web-components/dist/`, used by merch, email collection and a nav
  utility. **[E]** `context/milo`.
- **Measured weight in Milo's vendored copy (gzip).** `theme.js` 41.0 KB, `overlay.js` 23.2 KB,
  `button.js` 8.6 KB, `tabs.js` 6.4 KB, `lit-all.min.js` 11.3 KB. A block using a themed button
  pays roughly 60 KB before its own code. Milo's whole marquee block is about 16 KB. **[E]**
  measured with gzip on the clone, 2026-12-18.
- **Rendering cost.** Custom elements render on the client. Lit SSR exists but is still a Lit
  Labs experimental package and needs a hydration support script first. EDS has no server
  render step for it. **[E]** https://lit.dev/docs/ssr/overview/ · **[I]** that means a flash or a
  layout shift unless every element reserves its size in CSS.
- **Authoring.** Unchanged (same tables). **[I]**
- **Developer experience.** Good component API and accessibility built in. Two styling worlds
  inside one page (shadow DOM vs page CSS). **[I]**
- **Designer experience.** Matches S2 Figma exactly where SWC has the part. adobe.com's drift from
  S2 (product lockup, marketing type) has no home inside shadow DOM except CSS parts and
  custom properties. **[I]**
- **Performance.** Worst of the in-place options for LCP and CLS on marketing pages. Fine for
  below-the-fold interactive bits (pickers, dialogs). **[I]** from the weights above.
- **Personalization / localization.** Same as Milo. **[I]**
- **Migration / lock-in / fit.** Low migration, Adobe-owned, good fit politically. The cost is
  bytes, not politics. **[I]**
- **Verdict.** Use SWC as islands for interactive controls. Do not make it the rendering layer for
  every block. The acom path already takes S2's CSS and tokens without the runtime. **[I]**

## Option 3. A visual page builder or CMS

### 3a. What "Stacky" is

- **[E]** `stacky.build` does not resolve (DNS lookup fails). The closest match is **Stacki**,
  https://stacki.build/: "A visual builder for the Astro project you already have." MIT
  licensed, free, desktop apps for macOS, Windows and Linux, version 1.0.12. It edits your own
  Astro components on a canvas and saves clean `.astro` code. Content is Markdown or Astro
  content collections, with Sanity mentioned. Git branches, deploy to Cloudflare or Vercel. Team
  plans $24 and $80 a month. No localization, roles or named users on the page.
- **[E] other near-names:** Stackbit (became Netlify Create, then Netlify Visual Editor;
  deprecated 2026-11-10, end of life 2027-02-08,
  https://www.netlify.com/changelog/2026-11-10-visual-editor-deprecation/), and stackbuild.dev
  (an AI prompt-to-app builder).
- **[I]** If the owner meant Stacki: it is the "if starting today on Astro" reference for a
  small team. Its useful idea is "the canvas edits your real components and writes code you own".
  Not an adobe.com candidate. Worth confirming with the owner which one they saw.

### 3b. The others

| Tool | What it is | Scale evidence | Notes |
|---|---|---|---|
| **Builder.io** | Hosted visual CMS; drag your own React/Vue/Qwik components | **[E]** logos: Schneider Electric, Anheuser-Busch, Vimeo, Zapier (vendor page https://www.builder.io/enterprise) | Made Qwik; self-reported 100 PageSpeed on its own site. Now pushing AI "Fusion". SaaS lock-in. |
| **Plasmic** | Visual builder; Headless API or codegen into your repo | **[E]** docs recommend codegen for version history, https://docs.plasmic.app/learn/loader-vs-codegen/ | Codegen is the closest to our contract-generates-code idea. Small vendor. |
| **Puck** | MIT React visual editor; outputs JSON you store anywhere | **[E]** ~13.9k stars, ~4.27M monthly downloads (vendor, https://puckeditor.com/); Puck AI launched 2026-07-28 | A library, not a CMS: no workflow, roles, locales. Shows the "block config = field schema" pattern well. |
| **Payload CMS** | Open-source TypeScript headless CMS | **[E]** Figma acquired it, 2025 (https://www.figma.com/blog/payload-joins-figma/); Figma now edits Payload content inside Figma (https://www.figma.com/blog/websites-with-payload-in-figma/) | Strongest designer link among third parties. Visual editor is enterprise-tier. |
| **Storyblok** | Hosted headless CMS with block-based visual editor | **[E]** personalization listed as "coming in 2026" (https://www.storyblok.com/lp/storyblok-personalization) | Best out-of-box visual editing of the headless group (third-party reviews). |
| **Sanity** | Hosted content lake + React Studio; visual editing via presentation tool | **[E]** field- or document-level localization (https://www.sanity.io/multilingual-cms); no native personalization | Most flexible modeling; needs engineering for everything. |
| **TinaCMS** | Git-backed CMS with visual editing for Markdown/MDX | Not verified in this pass | Small sites; content lives in Git. |
| **Webflow Enterprise** | Hosted designer-first builder and host | **[E]** localization add-on; Spin Master (38 brands), Purpose Brands (40+ countries) (https://webflow.com/enterprise/localization) | Owns the code and the hosting. Design fidelity is high for one-off pages, weak for a shared system. |
| **AEM Universal Editor + EDS (xwalk)** | Adobe's visual editor over AEM Sites content, rendered by EDS blocks | **[E]** each block needs a model, definition and filter JSON (https://www.aem.live/developer/universal-editor-blocks); "not yet at feature parity" with Page Editor | Same blocks as document authoring if the content model matches. Milo has no `xwalk` or component models today. |
| **Experience Workspace (ex-DA)** | Adobe's document authoring with a WYSIWYG canvas and AI | **[E]** https://www.aem.live/docs/ew/da-is-ew | Document repository only. Already used on some adobe.com sites. This is Adobe's own answer to "visual builder". |

- **Authoring.** All give authors a canvas and typed fields instead of free tables: a real gain. **[I]**
- **Developer experience.** Mostly React-first. Milo's vanilla blocks would be rewritten. **[I]**
- **Designer experience.** Payload-in-Figma and Builder's Figma import are the strongest links.
  None reads Figma variables into governed tokens the way our pipeline does. **[I]**
- **Performance.** Depends on the front end you pair it with. Hosted SDK renderers (Builder
  headless API) add client JS; codegen paths (Plasmic codegen, Stacki) do not. **[I]**
- **Personalization / localization at adobe.com scale.** Milo's MEP, geo-routing, federated
  content and many locales have no drop-in equal. Storyblok personalization is not shipped yet;
  Sanity has none built in. **[E]** above · **[I]** for scale.
- **Migration cost.** Very high: move all content, rewrite all blocks, retrain all authors. **[I]**
- **Lock-in.** High for hosted SaaS (Builder, Storyblok, Webflow); low for Puck and Payload
  (open source). **[I]**
- **Fit with Adobe.** Poor. Adobe sells AEM, EDS, Universal Editor and Experience Workspace.
  adobe.com is a reference customer for its own product. Choosing a rival CMS would be read as a
  product statement. **[I]**, but strong.
- **Verdict.** Not realistic as a platform. Experience Workspace and Universal Editor are the
  in-house versions of this idea; if authoring needs a canvas, push there. **[I]**

## Option 4. Structured content plus generated pages (headless CMS to static or edge render, e.g. Astro)

**What it is.** Content as typed records in a headless CMS. A framework like Astro renders pages to
static HTML at build or at the edge, and ships JS only for "islands" that need it.

- **Who uses it.** **[E]** NordVPN wrote up choosing Astro for its marketing sites
  (https://nordvpn.com/blog/why-we-chose-astro-for-our-websites/). Astro's server islands claim a
  20% faster LCP in its own test (https://astro.build/blog/astro-4120/). I found no enterprise case
  study with published CrUX field data for server islands. **[E]** (absence)
- **Authoring.** Form fields per content type, with visual preview if paired with a visual CMS.
  Less free than documents, much safer. **[I]**
- **Developer experience.** Excellent: typed content, components, local dev, tests. A build step,
  which Milo deliberately avoids. **[I]**
- **Designer experience.** Same as whatever component library is used; Astro can render web
  components or plain HTML from contracts. **[I]**
- **Performance.** Static HTML plus islands is the same goal as EDS. Neither wins by default;
  both win if blocks stay light. **[I]**
- **Personalization / localization.** Static pages fight per-visitor personalization. You need
  edge logic or server islands for each variant. Milo's MEP does this on the client today. **[I]**
- **Migration cost.** Highest: new content model, new pipeline, new hosting, new author tools. **[I]**
- **Lock-in.** Low for Astro (open source), varies with the CMS. **[I]**
- **Fit with Adobe.** Poor, for the same reason as option 3. EDS already is Adobe's
  "edge-rendered, near-zero JS" answer. **[I]**
- **Verdict.** The best "if starting today, outside Adobe" reference. Its lesson for us is typed
  content: a block's fields should be a schema, not a table convention. **[I]**

## Option 5. Contract-driven codegen

**What it is.** Each component's contract (JSON: props, parts, tokens, states, layout, a11y) is
the source. Generators emit code for each target: Milo block JS and CSS, a Lit or React component,
Storybook stories, Figma components, the author's table template, and a shape check.

- **Who uses it.** **[E]** Southleft's public `ds-contracts-poc` schema, and Southleft's Workiva
  POC, where the contract generates stories, types and styling hooks behind a 7-check gate. Their
  contract generates code but has no Figma emitter; ours has the Figma side and only part of the
  code side. (Project memory, read 2026-09-24.) Plasmic codegen and Figma Code Connect are
  commercial cousins. **[I]**
- **Authoring.** Can generate the authoring table, the library example and a table check, closing
  Milo's biggest silent-failure gap. Can also generate Universal Editor model JSON from the same
  contract. **[I]**, proposed in `authoring-research.md`.
- **Developer experience.** Good when generators are trusted; poor when engineers must edit
  generated files. Needs a sanctioned escape hatch (Workiva's per-property CSS hook). **[E]/[I]**
- **Designer experience.** Strongest possible: one source drives Figma and code. **[I]**
- **Performance.** As good as the generator's output. The acom build already refuses a block
  heavier than Milo's. **[E]** `acom/README.md`.
- **Personalization / localization.** Neutral: it emits blocks that call Milo's helpers. **[I]**
- **Migration cost.** Low to medium; it sits under option 1 and can retarget later (Astro, React,
  UE models) without rewriting the contracts. **[I]**
- **Lock-in.** Lowest of all: contracts are open JSON in an open schema. **[I]**
- **Fit with Adobe.** Good. Targets EDS today. Spectrum 2 has no contracts of its own, so we
  write them; that could be offered back to the Spectrum team. **[E]** acom plan; **[I]** the offer.
- **Risk.** No industry standard exists for contracts. Owned by one person today. Engineers may see
  it as extra files. **[E]** notes from an engineer's walkthrough and the schema.

---

## Comparison

Scores are relative: High / Med / Low. "Political fit" means fit with Adobe selling AEM and EDS.

| Option | Authoring | Developer experience | Design fidelity (Figma link) | Performance | Scale features (MEP, locales, federation) | Migration cost | Political / business fit |
|---|---|---|---|---|---|---|---|
| 1. Milo + S2 tokens and contracts | Same as today (tables) | Med (vanilla + our pipeline) | High | High (measured near parity) | High, once helpers are wired | Low | High |
| 2. SWC inside Milo blocks | Same as today | Med-High | High for S2 parts, low for our drift | Low-Med (~60 KB gz before block code; client render) | High (Milo's) | Low-Med | High |
| 3. Third-party builder / CMS | High (canvas, typed fields) | Med (React-first, rewrite) | Med (Payload-in-Figma best) | Varies by renderer | Low-Med at adobe.com scale | Very high | Low |
| 3*. Adobe Experience Workspace / Universal Editor | Med-High (canvas, AI) | Med (UE needs model JSON) | Med | High (EDS) | High | Low (EW) to Med (UE needs a content move) | High |
| 4. Headless CMS + Astro islands | Med-High | High | Med | High | Med (static fights personalization) | Very high | Low |
| 5. Contract-driven codegen | Improves tables; can feed UE models | Med-High with an escape hatch | Highest | High (gated) | Neutral (emits Milo-aware blocks) | Low-Med | Med-High |

---

## Ranked view

1. **Option 1 with option 5 underneath (acom + contract codegen).** Lowest migration, highest
   design fidelity, measured near Milo's speed, on Adobe's own platform. The contract is the
   asset that survives any later platform change. Gaps to close first: wire Milo's helpers (MEP,
   analytics, regional rules), ship the shared S2 sheet in the page head, and generate the
   authoring table and its shape check. **Realistic now.**
2. **Option 3\*, Adobe's own canvas (Experience Workspace, maybe Universal Editor later), fed by
   option 5.** This is the "visual page builder" answer that Adobe can actually ship. Contracts
   can generate block field models. EW is document-based, which Milo already is; UE would need a
   content move. **Realistic as the authoring roadmap, owned by the platform team, not us.**
3. **Option 2, scoped to islands.** Use SWC for interactive controls below the fold (pickers,
   dialogs, forms), as Milo already does for merch. Not as the default renderer. **Realistic,
   narrow.**
4. **Option 4, headless + Astro.** The cleanest architecture if starting today outside Adobe.
   Its lesson (typed content, islands) is already in EDS plus contracts. **Reference only.**
5. **Option 3, third-party builders (Builder.io, Plasmic, Payload, Storyblok, Sanity, Webflow,
   Puck, Stacki).** Good ideas to borrow: Puck's block config as field schema, Plasmic's codegen
   into Git, Payload's editing inside Figma. As a platform for adobe.com, they mean a full
   replatform onto a rival of an Adobe product. **Not realistic.**

## Open questions to settle before the proposal

- Which "Stacky" the owner saw: Stacki (stacki.build) is the likely match. Confirm.
- Does the platform team plan Universal Editor or Experience Workspace for adobe.com? That decides
  which field-model format contracts should emit.
- Measure a real SWC block on a Milo page (LCP, CLS) before ruling option 2 in or out for any
  above-the-fold block. The weights above are file sizes, not field results.

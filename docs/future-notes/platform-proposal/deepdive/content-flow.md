# How adobe.com content flows, and how a permissioned full-site inventory or conversion could run

Written 2026-12-18. Research only, no repo edits, no adobe.com pages fetched.
**[E]** = evidenced (file, repo or public doc beside it). **[I]** = inferred (our reading).
Sources: Milo at `context/milo` (HEAD 8128ea41b, 2026-12-08); public `adobecom` GitHub repos read
through `gh api` (fstab files, repo lists); public docs on aem.live. Builds on
`docs/future-notes/platform-proposal/author.md`, `docs/future-notes/authoring-research.md` and
`scratchpad/deepdive/scale.md`.

## TL;DR

- adobe.com is many Edge Delivery sites (one GitHub repo each: cc, da-dc, da-bacom, da-express-milo,
  federal, mas and more), all running Milo's code. Each site reads its content from one source:
  SharePoint Word/Excel (older) or Experience Workspace, formerly DA (newer). [E]
- The move to DA is well along: the SharePoint repos for dc, bacom, express and homepage are
  archived, and active `da-*` twins exist for cc, dc, bacom, express, federal and others. cc and
  federal still carry a SharePoint `fstab.yaml` beside an active `da-*` twin. [E for repo state;
  I for "mid-migration"]
- Every page moves the same way: source document, then Preview (`*.aem.page`), then Publish
  (`*.aem.live`, behind the www.adobe.com CDN), driven by Sidekick or the Admin API
  (`admin.hlx.page`, also `admin.aem.live`). [E]
- A full inventory should read the sources, not the site: the DA source API
  (`admin.da.live/list` and `/source`) for DA sites, Microsoft Graph for SharePoint sites, and the
  Admin API's bulk status for what is previewed and published. Each needs a named grant. [E for
  the APIs; I for the plan]
- Locale copies come from a language store (`/langstore/<lang>/…`) that is translated, then
  "rolled out" to regional live copies with a three-way merge that keeps regional edits. A
  converter should convert the US source and langstore, then let rollout carry it, and treat
  diverged regional copies (about 10–15%) as their own pass. [E for the tools; I for the plan]

## 1. The sites and their content sources

| Site (GitHub repo, org `adobecom`) | Serves | Content source | Evidence |
|---|---|---|---|
| `milo` | milo.adobe.com, Milo docs and tools | SharePoint `sites/adobecom/Shared Documents/milo` | [E] `context/milo/fstab.yaml` |
| `cc` (active) and `da-cc` (active) | /creativecloud, /products (CC) | `cc`: SharePoint `sites/adobecom/CC/www`; `da-cc`: no fstab, so its source is set in the configuration service, very likely DA | [E] fstab via `gh api`; [I] da-cc is DA (name, no fstab, Milo PRs test on `main--da-cc--adobecom.aem.page`, milo#6833) |
| `dc` (archived 2026-04) → `da-dc` (active) | /acrobat | was SharePoint `Shared Documents/dc`; now DA | [E] archived flag + fstab; [I] da-dc = DA |
| `bacom` (archived 2026-06) → `da-bacom` (active) | business.adobe.com | was SharePoint; now DA | [E]/[I] same |
| `express`, `express-milo` (archived) → `da-express-milo` (active) | /express | was SharePoint `Express/website` with a `folders:` template mapping; now DA | [E]/[I] same |
| `homepage` (archived 2026-01) | www.adobe.com/ (home) | was SharePoint `Shared Documents/homepage`; current home source not confirmed | [E] archived; [I] moved into cc/da-cc or another DA site |
| `federal` (active) and `da-federal` (active, last push 2026-07) | `/federal/…`: global nav, footer, shared data (lingo mapping, MEP tag lists) | `federal`: SharePoint `Shared Documents/federal` | [E] fstab; README "home for centralised content for milo projects" |
| `mas` | Merch-at-Scale code and Studio docs | `https://content.da.live/adobecom/mas/` (type markup) | [E] fstab |
| `da-events`, `da-bacom-blog`, `da-news`, `da-helpx`, `da-marketo`, `da-genuine`, `edu`, `blog`, `news` and others | events, blog, news, help and so on | DA for the `da-*` repos | [E] repo list; [I] DA |
| Graybox and floodgate twins (`da-bacom-graybox`, `federal-graybox`, `<repo>-fg-<color>`) | staging copies, see §8 | DA | [E] repo list; `tools/floodbox/*` |

Notes:
- Google Docs is not used: Adobe's own fstab comment says "Google Drive is no longer allowed for
  production Adobe projects". [E] `cc` and `federal` fstab.yaml
- `/learn` (~29,700 URLs) is a separate Next.js app, not in this flow. [E] scale.md
- Which repo serves each live path is decided by CDN routing we cannot see. The mapping above is
  from repo names and paths. [I]

## 2. The flow, step by step

### 2.1 Authoring
- **Word / Excel on SharePoint.** Authors write block tables in `.docx`; data, redirects,
  metadata, MEP manifests and placeholders are `.xlsx` sheets. Sidekick's Library, Offer preview,
  Locales and configurators only show on `.docx`. [E] `tools/sidekick/config.json`
- **Experience Workspace (DA, da.live).** Documents are stored as HTML in DA's own store and
  edited at `da.live/edit#/<org>/<repo>/<path>`; sheets are JSON. Edits are versioned
  automatically on preview, publish, translation and rollout. [E] aem.live/docs/ew/about,
  /docs/ew/authoring/version-history; `context/milo/.claude/skills/build-content-from-figma/SKILL.md`
  (uploads `.html` to `admin.da.live/source/...`)
- **M@S Studio** (`mas.adobe.com/studio.html`) holds merch cards and collections as AEM content
  fragments; the page carries only a Studio link or fragment id. [E] Milo has
  `odinpreview.corp.adobe.com/adobe/contentFragments/<id>` and the Studio URL pattern in libs;
  `acom/contracts/acom/pricing/fixtures/live-page.plain.html`
- **CaaS** (card collections) is fed by "Send to CaaS" from Sidekick. [E] `tools/send-to-caas/`

### 2.2 Preview and publish
- Sidekick Preview calls the Admin API, which pulls the document from its source, converts it, and
  stores it on the preview tier: `https://main--<repo>--adobecom.aem.page/<path>`. Publish copies
  the preview to the live tier `*.aem.live`; www.adobe.com fronts it through Adobe's CDN. [E]
  aem.live docs; `libs/blocks/bulk-publish-v2/services.js` (`admin.hlx.page/{preview|live}/owner/repo/ref/path`)
- Stage: `*.stage.adobe.com` hosts are allow-listed in `getFederatedContentRoot`. [E] `libs/utils/utils.js` ~519
- Milo's Publish button asks to confirm; Preflight checks run on preview; the DA publish dashboard
  highlights unpublished dependencies (fragments, SVG, PDF). [E] author.md, milo#7250
- Bulk: Milo's `bulk-publish-v2` block and floodbox's `BulkAction` post `paths` to
  `admin.hlx.page/<preview|live>/<org>/<repo>/main/*`, which starts an async job; floodbox batches
  25 paths, waits 2 s between batches, retries 429s with `Retry-After`. [E]
  `tools/floodbox/bulk-action.js`; aem.live admin spec (bulk with `paths`, `forceUpdate`, `delete`)
- EW has its own Bulk app: preview, publish, version, index, delete (delete removes preview/live,
  not the source). [E] aem.live/docs/ew/authoring/bulk-operations

### 2.3 Indexes and sitemaps
- Each site declares query indexes in `helix-query.yaml` (Milo's own: wiki, docs, tools, blog),
  built on preview/publish and served as `/…/query-index.json`. [E] `context/milo/helix-query.yaml`
- Limits: 50k pages per index, 50k pages per sitemap file. [E] aem.live/docs/limits
- Public indexes list 11–28% more pages than the sitemaps, so indexes include noindex pages. [E] scale.md

### 2.4 Localization
- **Language store.** English source is copied to `/langstore/en/<path>`; each language has a
  langstore folder `/langstore/<lang>/<path>`. [E] `tools/loc/project.js` 96, 276
- **Translation.** A project spreadsheet (URL column + locale columns marked `Y`) under `/drafts/`
  drives the Localize tool; it creates GLaaS tasks, which route to WorldServer (human) or machine
  translation per the `helix-workflows` config, then writes translated `.docx` back to SharePoint
  ("Create / Overwrite version"). Needs SharePoint access, GLaaS access and VPN. [E]
  `tools/loc/README.md`, `config.js`. Text that must stay English is marked with a `DNT` style. [E]
- **Rollout.** Each language lists its "live copies" (regions). Rollout copies the langstore file
  to every live copy. If the regional file is new it is copied; if the region has no edits it is
  overwritten; otherwise it does a three-way merge (previous language version vs current language
  vs regional file) using the `RolloutVersion` stored on the file, keeping regional edits. [E]
  `tools/loc/rollout.js` 240–300, `config.js` (`livecopies`)
- **Localize project (V2)** runs from a separate app (`locui--milo--adobecom.aem.page/tools/loc`),
  and DA/EW has its own Translate app and rollout with "merge" mode. [E] sidekick config;
  aem.live/docs/ew/administering/translation-strategy. Which one each site uses today: not known. [I]
- **Regional overrides vs copies at runtime ("lingo").** With `langfirst` on, a page or fragment
  link resolves to the regional path only if that path is in the region's query index
  (`/federal/assets/lingo/query-index*.json`, mapped by `lingo-site-mapping.json`); otherwise it
  falls back to the language base. So a region can hold only its overrides. [E]
  `libs/utils/utils.js` 721–945, `libs/utils/lingo.js`
- Scale: 88.7% of non-US URLs mirror a US path; 22 of 25 sampled pairs had identical block
  structure. [E] scale.md

### 2.5 Personalization (MEP)
- MEP manifests are spreadsheets (served as `.json`) listing actions (replace, insert, remove)
  against fragments or selectors per audience. Pages turn them on through metadata
  (`personalization`, `target`, `xlg`, `ajo`, promo `manifestnames`). [E]
  `libs/features/personalization/personalization.js`; `libs/utils/utils.js` 2614–2620
- Target-delivered manifests and the `da-mep-manifest-tool` repo exist. [E] repo list
- MEP points at fragments; the fragments are ordinary documents in the same sources. [E]

### 2.6 Fragments
- `/fragments/`, `/cc-shared/fragments/`, `/dc-shared/fragments/`, `/federal/…`: ordinary
  documents loaded by link. Not in sitemaps or (mostly) indexes. 57% of pages use at least one;
  75% of distinct fragments seen were used once. [E] scale.md
- Floodbox's `references.js` finds a page's fragments and assets (including ones inside
  `?schedule=` params) so they copy and publish together. [E]

### 2.7 Nav, footer, metadata, redirects
- Global nav and footer live under `/federal/` (served from www.adobe.com, or
  `main--federal--adobecom.aem.page` on preview hosts). [E] `getFederatedContentRoot`, `getFederatedUrl`
- Bulk metadata: a `metadata` sheet at the site root with a URL column (glob patterns) and one
  column per property; page metadata wins. [E] aem.live/docs/bulk-metadata
- Redirects: a `redirects` sheet at the root (`Source`, `Destination`), 100k per site, active
  after preview + publish; no wildcards (those go in the CDN). [E] aem.live/docs/redirects, /docs/limits

## 3. Node / edge list (for a diagram)

Nodes (id: label [kind]):

```
SP: SharePoint Word/Excel (cc, federal, milo; legacy dc/bacom/express/homepage) [source]
DA: Experience Workspace / DA store (da-cc, da-dc, da-bacom, da-express-milo, …) [source]
MAS: M@S Studio content fragments (AEM / Odin) [source]
CAAS: CaaS card index [source]
CFG: Config service (admin.hlx.page/config: content source, access roles, API keys) [config]
GH: Site code repos (adobecom/<site>) + Milo libs [code]
SK: Sidekick + Milo plugins (Preview, Publish, Localize, Rollout, Preflight, Library) [tool]
EWAPPS: EW apps (Bulk, Translate, Rollout, Versions) [tool]
FBX: Milo floodbox tools (bulk preview/publish, floodgate, graybox, promote) [tool]
ADMIN: Admin API admin.hlx.page / admin.aem.live (status, preview, live, index, job) [api]
DAAPI: DA source API admin.da.live (list, source, copy, versionsource) [api]
GRAPH: Microsoft Graph (SharePoint drive items, versions) [api]
PREV: Preview tier *.aem.page [tier]
LIVE: Live tier *.aem.live [tier]
CDN: www.adobe.com CDN (and stage hosts) [tier]
QI: Query indexes + sitemaps [derived]
LANG: /langstore/<lang> documents [source-subtree]
GLAAS: GLaaS → WorldServer / MT [vendor]
REG: Regional live copies /<locale>/… [source-subtree]
FED: /federal (gnav, footer, lingo mapping, MEP data) [source-subtree]
FRAG: Fragments (/fragments, /cc-shared, /dc-shared) [source-subtree]
MEP: MEP manifests (sheets) [source-subtree]
META: metadata + redirects sheets [source-subtree]
FG: Floodgate repos <repo>-fg-<color> [staging]
GB: Graybox repos <repo>-graybox / graybox.adobe.com [staging]
BROWSER: Visitor's page (Milo runtime: lingo, MEP, fragments, M@S cards) [runtime]
```

Edges (from → to: label) [evidence]:

```
CFG → ADMIN: tells Admin which source each site reads [E]
SP → ADMIN: fetched on preview (fstab mountpoint) [E]
DA → ADMIN: fetched on preview (content.da.live) [E]
SK → ADMIN: preview / publish / bulk [E]
EWAPPS → ADMIN: bulk preview / publish / index [E]
FBX → ADMIN: bulk jobs, 25 paths per batch [E]
FBX → DAAPI: list, read, write, version [E]
ADMIN → PREV: preview writes [E]
PREV → LIVE: publish copies [E]
LIVE → CDN: served as www.adobe.com [E]
ADMIN → QI: index + sitemap on publish [E]
SP → LANG: copy English source to /langstore/en [E]
LANG → GLAAS: Localize tool sends files [E]
GLAAS → LANG: translated .docx written back per language [E]
LANG → REG: Rollout (copy, overwrite, or 3-way merge) [E]
GRAPH → SP: Localize/Rollout read and write via Graph [E]
REG → QI: regional query indexes [E]
QI → BROWSER: lingo picks regional vs base path [E]
FED → BROWSER: gnav, footer, lingo mapping [E]
FRAG → BROWSER: loaded by link [E]
MEP → BROWSER: swaps fragments per audience [E]
MAS → BROWSER: cards by fragment id [E]
CAAS → BROWSER: card collections [E]
META → BROWSER: metadata / redirects applied at delivery [E]
GH → BROWSER: blocks + Milo libs [E]
DA → FG: floodgate copy [E]
FG → DA: promote back [E]
DA → GB: graybox staging [E]
GB → DA: promote back [E]
```

## 4. Answers

### (1) Where the source of truth lives

| Content type | Source of truth | E/I |
|---|---|---|
| Page body (blocks, sections, page metadata) | The site's mounted source: SharePoint `.docx` (cc, federal, milo) or DA HTML (da-* sites). Not the rendered HTML. | E |
| Fragments | Same source as the site that owns them (`/cc-shared/`, `/dc-shared/` in that site; `/federal/` in federal) | E |
| Nav and footer | `/federal/` in the federal site (SharePoint today; da-federal exists) | E / I for which is live |
| Locale pages | Regional documents in the same tree (`/<locale>/…`), produced from `/langstore/<lang>/…` | E |
| Translation memory | GLaaS / WorldServer (vendor side) | E |
| MEP manifests | Spreadsheets in the site trees; some delivered via Target | E |
| Merch cards and collections | M@S Studio content fragments (AEM / Odin), not the page | E |
| CaaS cards | CaaS, fed from page metadata by Send to CaaS | E |
| Bulk metadata, redirects, placeholders | Sheets at each site root (`metadata`, `redirects`) | E |
| Which source a site reads, who may preview/publish | Config service (`admin.hlx.page/config/<org>/sites/<site>`) plus fstab for older repos | E |
| Block code and variants | Milo libs + each site repo on GitHub | E |
| Preview/live state | Admin API status | E |

### (2) APIs that let an approved team read every source document

| API | Reads | Access needed | E/I |
|---|---|---|---|
| DA source API `admin.da.live` | `GET /list/<org>/<repo>/<path>` walks folders; `GET /source/<org>/<repo>/<path>.html` returns the document; `versionlist` / `versionsource` for history | Adobe IMS bearer token for a user or technical account granted **read** on `/ + **` for that org/site in the DA permissions sheet (org-level config). Floodbox's `crawl-tree.js` already walks trees this way. | E (endpoints in floodbox; permissions at aem.live/docs/ew/administering/permissions); I that a technical account is allowed |
| Admin API `admin.hlx.page` / `admin.aem.live` | Bulk status (`POST /status/<org>/<site>/main/*` with `select` edit/preview/live, `pathsOnly`) lists every resource and its preview/publish dates; works for SharePoint and DA sites alike | An Admin API key from `/config/<org>/sites/<site>/apiKeys.json` (created by a site admin) or an `x-auth-token` with role **basic_author** or higher (read of preview/live/edit). 10 requests per second per project. | E (aem.live/docs/admin-apikeys, /docs/authentication-setup-authoring, /docs/limits) |
| Preview tier `*.aem.page` `.plain.html` / `.md` | The converted form of each previewed document | Same site auth if preview is protected; much lighter than crawling www but still needs the owners' OK | E that the format exists; I for protection |
| Microsoft Graph (SharePoint) | `sites/<site>/drives/<id>/root:/<path>:/children`, file download, versions | Entra app with `Sites.Read.All` (or `Sites.Selected` on `adobecom` sites), approved by Adobe IT; Milo's Localize already calls Graph with MSAL user tokens | E Graph is used (`tools/loc/config.js`); I for the app permission |
| M@S | Fragment API behind Studio (Odin / AEM Sites content fragments) | An AEM author grant on the M@S tenant; owned by the M@S team | E the endpoint pattern; I the grant |
| GLaaS | Task and file status | GLaaS project access + VPN | E README |

Practical order: Admin bulk status for the full path list (cheap, one call per site), then DA
`list`/`source` or Graph to pull documents, then compare. [I]

### (3) How a conversion would write back

- **Where.** For DA sites: `POST admin.da.live/source/<org>/<repo>/<path>.html` (floodbox creates a
  version first with `POST /versionsource/...`, label "Auto created version by FloodBox App"). For
  SharePoint sites: Graph upload of a new `.docx` (Milo converts markdown to docx with
  `tools/loc/helix/mdast2docx.bundle.js`), which SharePoint versions. [E]
- **New documents vs in place.** Safest is new documents first: write converted pages into a
  floodgate or graybox twin, or a `/drafts/<run>/` folder, preview there, compare, then promote.
  In-place writes are possible but only with a version taken first. [E for the tools; I for the
  recommendation]
- **Preview before publish.** Write, then bulk preview, run Preflight/visual checks on
  `*.aem.page`, then bulk publish only what passed. Milo's own content skill refuses to publish
  outside `/drafts/` without a second confirmation. [E] build-content-from-figma SKILL.md 7b
- **Batch limits.** Admin API 10 requests/second per project; preview of one resource 1/second;
  500 pending bulk jobs per topic; 50k pages per index; document 100 MB; spreadsheets 100k rows.
  Floodbox uses 25 paths per batch with 2 s gaps. [E] aem.live/docs/limits, bulk-action.js.
  At those rates ~14,600 US source paths is hours, not days; ~127k locale URLs is roughly a day
  of throttled jobs per pass. [I]
- **Rollback.** Restore the prior DA version (EW Versions) or SharePoint version, then re-preview
  and re-publish. For a whole run, keep the path list and version ids so restore is scripted.
  Publishing is per path, so a bad batch can be reverted path by path. [E for versions; I for
  the script]

### (4) How locale copies follow a converted source

- Convert the US source and `/langstore/en` together. Then convert each `/langstore/<lang>` by the
  same structural mapping (tables change, text stays), so no retranslation is needed. [I]
- Roll out with merge so regional edits survive. Milo's rollout merges at the markdown level
  against the last rolled-out language version; if `RolloutVersion` is missing it refuses to
  merge. A table-shape change will register as a change on every regional copy, so expect merge
  conflicts where regions edited the same block. [E for the merge; I for the conflict risk]
- Better for scale: apply the same converter directly to regional copies whose block sequence
  matches the US source (about 85–90%), and send only diverged copies (10–15%) to people. [I,
  from scale.md]
- With lingo on, regions that hold only overrides need converting only for the paths that exist
  in their query index. [E for lingo; I for the saving]
- Do not run translation for a structural change; DNT-marked metadata and block names stay
  English already. [E DNT]

### (5) Freeze and dual-run options

- **Floodgate** (built in): copy a set of pages and their fragments into `<repo>-fg-<color>`, work
  there while production keeps publishing, then promote back. Access is per user (full, copy-only,
  drafts-only) in `/.milo/floodgate/config.json`. [E] `tools/floodbox/floodgate/*`
- **Graybox**: a `<repo>-graybox` site served at graybox.adobe.com for review, promoted back with
  configurable ignore paths. [E] `tools/floodbox/graybox/*`, `getFederatedContentRoot`
- **Content freeze by permission**: drop author write on converted paths in the DA permissions
  sheet (or SharePoint) for the window; keep publish for the migration account only. [E that the
  sheet supports path rules; I for the use]
- **Code dual-run**: old and new blocks side by side by opt-in (a variant word, metadata flag, or
  a branch via `?milolibs=`), so converted and unconverted pages coexist. [E opt-in pattern in
  author.md; I for the plan]
- **Change capture**: during dual-run, re-diff with Admin bulk status (`lastModified` on edit vs
  convert time) and re-convert anything an author touched. [I]

## 5. Gaps

- Which repo and source serve each live path today (cc vs da-cc, federal vs da-federal, homepage). Needs the config service or the site owners. [I]
- Whether Localize V1 (SharePoint), V2 (locui) or EW Translate drives each site. [I]
- The M@S fragment API and who grants it. [I]
- Whether a technical (non-person) IMS account may hold DA read across all adobecom sites. [I]
- Exact Admin bulk job size limit per request (docs say "paths", no number found). [I]

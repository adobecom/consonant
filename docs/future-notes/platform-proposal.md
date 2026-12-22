# One design layer for adobe.com: a proposal for feedback

Draft, 2026-12-18. For: the design-systems owner first, then each group below for comment.
Evidence: six research notes in `platform-proposal/`, one per point of view, every claim marked
evidenced (file, PR, doc) or inferred. They were written from Milo's code, its git and PR history,
public Adobe docs, and this repo. No one has been interviewed yet; that is the next step.

> **Superseded in part (2026-12-18):** see `platform-deep-dive.md`. Option C's token route is corrected
> there (§6): product sites load Milo unpinned, so changed values under existing `--s2a-*` names would
> restyle every site at once; only names travel through the token bot. The claim that Express shipped
> Spectrum 2 buttons behind an `.s2` opt-in is unconfirmed.

## TL;DR

- The acom proof of concept works: blocks on Spectrum 2, held to the design within 1 px, with
  no measurable speed cost in live swaps, and authoring unchanged. What it hasn't shown is how it would land in Milo
  and why each group would want it.
- Milo isn't stuck. How it delivers pages has been fixed since 2022, on purpose. Its design layer
  has changed four times, but each new layer was added beside the old ones and none was removed.
  The latest, C2, is a second track: 44 C2 blocks next to 130 older ones.
- Recommended: **finish what C2 started.** One design layer, tied to Figma, arriving in Milo as
  plain readable block files through a normal Milo PR. No third token set, no new loader, no build
  step in the live path, no content re-authored, opt in per block. Contracts and checks stay in
  the design-system repo and feed Milo's own Figma-to-block skill instead of competing with it.
- Visual page building comes later and on Adobe's own tool (Experience Workspace, formerly DA),
  fed by the same contracts. Re-platforming on an outside CMS or builder is a reference, not a plan.
- The biggest blocker isn't code. 49 design decisions are open, 40 of them waiting on design or
  leadership; design has answered 1 of 35 asked. A process fix comes before more blocks.

## 1. Where things stand

**Proven (acom, Dec 2026).** Ten blocks rebuilt on Spectrum 2 tokens, each with a contract,
overlays against Figma at every width, motion and a11y checks, a speed budget, and a Milo drop-in
that reads the same authored tables. Live swaps on adobe.com at 60 loads per arm showed no
measurable cost. The merch card runs inside a Milo page from the authored Studio link (C2-63).

**How Milo works** (`platform-proposal/milo-history.md`):
- No build step, no framework, three-phase loading (eager, lazy, delayed). Set by Edge Delivery
  in 2022 and not revisited. These are deliberate: they protect Lighthouse and real-visitor speed.
- "Hot repo": what merges to `main` is live on every product site the same day, unpinned. 439
  reverts in its history; two speed changes were reverted for breaking real devices.
- Changing a block means re-authoring its content by hand (Word, SharePoint, no bulk tools). So
  people add rather than replace.

**What doesn't work today, by group** (each note's section 3):
- Platform: a CSS budget before LCP, and reviewers pushing back on anything outside `--s2a-*`.
- Product teams: no clean way to replace a Milo block; shared changes break their layouts (one
  team built its own screenshot-diff tool).
- Designers: decisions stall (above); the design files disagree with themselves in about a quarter
  of the open questions; 351 of 412 Figma bindings are still on S2A.
- Authors: mistakes fail silently (a wrong variant word does nothing); 92 different variant words
  across the 10 redesign pages.

## 2. Who this touches

| Group | What they're measured on | First objection to acom | What answers it |
|---|---|---|---|
| Milo platform engineer | Real-visitor speed, no production breaks, small CSS before LCP | "A second (third) token system on the page" | Map acom tokens onto `--s2a-*`; arrive through the same bot PR that syncs S2A tokens today |
| Engineer on a product team | Their pages don't break; fast edit-reload loop; override points | "Generated files we may not edit" | Shipped files are plain, readable JS/CSS; a 2-minute hot fix on a `?milolibs=` branch URL; drift reported, not blocked |
| Consonant designer | Fidelity, speed of change, not being blocked | "Spectrum 2 is changing our brand look" | Decide the S2 look questions once, at brand level, with before/after pictures |
| Content author | Pages and locales keep working; fast publish | "What will look different, and who decided?" | Same tables; a picture list of visual changes before ship; advisory shape checks |
| Design-system / Spectrum leadership | One shared system, only what's needed, no repeats | "Is this a fork of Spectrum?" | S2 values first, a thin brand layer on top, names from S2 |
| Milo leadership | Delivery dates for the redesign pages | "Does this slow C2 down?" | It plugs into C2's own pipeline and skill; one low-risk block first |

## 3. The options

### A. Stay the course: C2 as it is
C2 blocks on `--s2a-*` tokens, built by hand or by Milo's `build-block-from-figma` skill.
- For: no new process; the team knows it.
- Against: the design layer stays a second track with no retirement plan; nothing holds blocks to
  the design over time (drift found when acom rebuilt router marquee and tabs); decisions keep stalling.

### B. acom as drop-ins, block by block (the proof of concept as it is)
Our generated blocks replace Milo's by name.
- For: proven, measured, authoring unchanged.
- Against: needs a route Milo supports (today it works only on our local server); adds `--acom-*`
  tokens beside `--s2a-*`; a shared sheet in the head; built files import Milo helpers by relative
  path and would break when served from elsewhere.

### C. One design layer, arriving the Milo way (recommended)
The contract work stays where it is, but what reaches Milo is shaped like Milo:
- Tokens: Spectrum 2 values mapped into the `--s2a-*` names Milo already uses, delivered by the
  existing token-sync bot PR. No third token set on the page.
- Blocks: plain JS and CSS, one file each, atoms folded in, no runtime shared module (this is
  already how acom builds). Owners may edit them; a hand edit is reported as drift and captured
  back into the contract, never blocked.
- Route: Milo's own `externalLibs` hook (no change to `utils.js`) for the first blocks; then a
  normal Milo PR in Milo's format (Jira link, before/after URLs, 5 cold runs at Fast and Slow 4G,
  real devices, two approvals).
- Contracts and checks stay in the design-system repo, and become inputs to Milo's
  `build-block-from-figma` skill: the skill writes the block, the contract checks it.
- Opt in per block, per page. Retire the older version of a block once its pages are swapped.
- For: answers the top objection of every group; respects every deliberate Milo rule; turns C2
  into one layer instead of two.
- Against: more work up front than B (token mapping, Milo PR format, hot-fix path); needs the CSS
  owner and Milo leadership to agree to the route.

### D. Visual authoring on Experience Workspace, fed by contracts (later, on top of C)
A contract already knows each block's fields and allowed variants. It can generate the Library
example, a form that writes the same table back, and an advisory shape check in preflight.
- For: fixes the authors' real pain (silent mistakes, variant soup); Adobe's own tool, owned by
  Adobe's platform team; M@S Studio shows authors accept a form tool.
- Against: unknown where visual edits are stored and whether they survive localization and
  personalization; must never block publishing.

### E. Re-platform: headless CMS, an outside builder, or Astro (reference only)
Builder.io, Plasmic, Payload, Storyblok, Puck, Stacki (stacki.build, likely the "stacky" asked
about) and similar (`platform-proposal/alternatives.md`).
- For: the cleanest model if starting from zero; ideas worth borrowing (Puck's per-block fields,
  Plasmic writing code to Git, Payload editing inside Figma).
- Against: every page and block moved; per-visitor personalization harder; a rival to Adobe's own
  product. Not realistic for adobe.com.

### Per case: Spectrum Web Components for interactive parts only
Already used for merch and forms. About 60 KB gzip before any block code and drawn in the browser,
so wrong as a default for marketing blocks. Worth one real-page measurement before ruling out more.

## 4. Trade-offs at a glance

| | Platform | Product teams | Designers | Authors | Cost now | Lock-in |
|---|---|---|---|---|---|---|
| A. Stay the course | Fine | Same pains | Stalls continue | Same pains | None | None |
| B. Drop-ins as is | Objects (tokens, sheet) | Objects (route, files) | Strong | Neutral | Low | Low |
| **C. One layer, Milo's way** | **Acceptable if numbers hold** | **Acceptable** | **Strong** | **Neutral, safe** | **Medium** | **Low** |
| D. Visual authoring (on C) | Neutral | Neutral | Good | Strong, if advisory | Medium | Adobe |
| E. Re-platform | Rejects | Rejects | Mixed | Retraining | Very high | High |

## 5. Recommended path

1. **Fix what reviewers will hit first** (about 1 week):
   - built blocks load Milo helpers through `getConfig().miloLibs`, not relative paths;
   - map `--acom-*` onto `--s2a-*` where values match; list what's left;
   - shared sheet: bytes before LCP against the 100 KB rule, or fold it into the block;
   - router-marquee CSS back under its budget.
2. **Unblock decisions** (owner + design lead, 1 meeting): move the open-decision queue into Figma
   with one named person per item; the design lead signs one grid (C2-13); leadership decides the
   Spectrum 2 look questions once, for the brand.
3. **One low-risk block through `externalLibs`** on a branch URL (pricing bar or What's New, not
   the hand-tuned router marquee), with a PR write-up in Milo's own format.
4. **Talk to people** (short interviews): one engineer each from CC, DC, Business and Express;
   the CSS owner; two authors; the design lead. Use the open questions in each note.
5. **Field A/B** on one page; then the next blocks.
6. **Authoring layer (D)** once the first blocks ship: Library examples and an advisory shape check
   generated from the contracts.

## 6. How we work, too

- Stop adding layers. Every proposal names what it retires.
- Keep contracts out of Milo's repo. Milo receives `.js` and `.css` only, like any block.
- Decisions go where the decider works (Figma), with a date; silence is not a decision.
- Measure the way Milo does (median of 5 cold runs, slow network, slowed CPU, real devices, then field).

## 7. Open questions

- Who signs off CSS that reaches every page, and is there a written per-block budget?
- Would Milo accept a mapped token file through the existing token-sync PR?
- Which first block would product teams most want swapped?
- Where does Experience Workspace store visual edits, and do they survive localization and MEP?
- Do authors use the Library for C2 blocks today?
- Will leadership take the Spectrum 2 look trade-offs together or one at a time?
- Is the "stacky" you meant Stacki (stacki.build)?

## Evidence

| Note | Point of view |
|---|---|
| `platform-proposal/milo-platform.md` | Milo platform engineer |
| `platform-proposal/milo-consumer.md` | Engineer on a product team building on Milo |
| `platform-proposal/designer.md` | Consonant designer |
| `platform-proposal/author.md` | Content author |
| `platform-proposal/milo-history.md` | Milo's history and decisions |
| `platform-proposal/alternatives.md` | Other architectures |

Limits: Milo's GitHub Issues and Discussions are turned off, so complaints were read from PRs and
code, not from the people themselves. The Jira search failed (VPN). Nobody was interviewed.

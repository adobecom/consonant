# Build the merch card for real, and get it into Milo

Written 2026-11-03. The owner's ask: take the merch card, build it atomically
from contracts, generate the Milo-flavoured component for each part, compose
the card, and have a path that opens a Milo pull request for each component
as the composition grows. Forge can sit on top of this; it does not replace it.

Standing rule: the PR workflow gets built; no PR is opened unless the owner
says so.

## Update, 2026-11-04

The card was built from the S2 Figma rebuild rather than this bill of materials: see
"Contracts and code" in `docs/references/merch-card-s2-rebuild.md`. Lockup, pricing
and trust are parts of the card, not separate atoms. Step 1's `--s2a-*` adapter was
replaced by a `--s2-*` token subset. The Milo delivery section below still stands.

## What is true today

- The merch card contract is flat: two authored rows (`body`, `features`),
  `anatomy.parts` empty. The defs already carry the composition judgment:
  ProductLockup, PricingDisplay, SelectPromo, Button, TrustBadge, List,
  Collapsible, each `treatment: contract`. The schema supports
  `slot.accepts` per part. So composition is modelled; it has not been
  declared on this card.
- The Milo target runs only for our system. For Spectrum contracts the
  renderer emits `{swc.*}` references that Milo never loads, so render.mjs
  routes Spectrum to the Storybook mount only. The token adapter
  (STATUS "Now") is the first dependency.
- Our atoms render as decorators (button, checkbox, control-button,
  helper-text, link, radio). Spectrum contracts exist for avatar, badge,
  button, button-group, card, divider, icon. Checkbox, picker, field label,
  radio, switch, text area are not shipped by Adobe as web code.
- `libs/ui/s2a/{button,icon-button,tokens.css}` and `blocks/s2a-demo` sit in
  the submodule as untracked files from June 2026. They are ours, not Milo's;
  upstream main has neither folder (checked 2026-11-03). Milo's own merch
  card is a MAS web component whose pricing and offers come from the
  commerce service.

## Bill of materials, nine parts

| # | part | built from | exists | Milo form |
|---|---|---|---|---|
| 1 | card container | Spectrum `card` | contract yes | the block root (`libs/c2/blocks/merch-card-s2a`) |
| 2 | product lockup | ours `product-lockup` (+ `app-icon`) | contract yes | decorator over row 1 (image + text) |
| 3 | plan name, description | Spectrum typography (CSS-only) | not yet drafted | heading/body classes on authored text |
| 4 | pricing display | ours `merch-card-pricing-display` | contract yes | decorator over row 3; MAS `inline-price` allowed inside |
| 5 | select promo + helper text | ours `merch-card-select-promo`, `helper-text` | contracts yes | decorator; Spectrum picker not shipped |
| 6 | primary + secondary buttons | Spectrum `button`, `button-group` | contracts yes | decorator, through the adapter (first Spectrum atom in Milo) |
| 7 | trust badge | ours `merch-card-trust-badge` + Spectrum `icon` | contracts yes | decorator |
| 8 | features: divider, title, list | Spectrum `divider`; ours `list`, `collapsible` | contracts yes | decorators over row 7 |
| 9 | checkbox (select-promo variant) | ours `checkbox` | contract yes | decorator; Spectrum checkbox not shipped |

## Build order, each step with its gate

1. **Token adapter at render.** (Built 2026-11-03, gate met for all seven
   Spectrum contracts; see `packages/spec-dictionary/STATUS.md`.) `{swc.*}` → `--s2a-*` (the working name; the
   prefix decision can rename later through the same table). Mapping built
   from the comparison tables in `docs/references/s2-vs-s2a-tokens.md` and a
   value match by category (spacing→spacing, colour→colour, radius→radius,
   border width, opacity). Anything unmapped renders as the resolved
   literal plus an open decision. Gate: Spectrum button rendered to Milo
   contains no `--swc-*` name.
2. **Milo target for the spectrum system.** render.mjs runs `milo` for
   Spectrum contracts once the adapter is present; output under
   `packages/milo-atoms/<slug>/`. The Spectrum-sourced button replaces our
   S2A button atom for Milo. Gate: button, badge, divider, icon, button-group
   render; specs:render:check green. In progress 2026-11-04: Button scores 188 of 192
   cells against its Figma sheet (see `packages/spec-dictionary/STATUS.md`).
   Promotion to `packages/milo-atoms` and the other four atoms are next.
3. **Our atoms that Spectrum lacks.** checkbox, helper-text, select promo:
   set `tier: atom` in the defs, write each archetype's authoring convention
   (the renderer's open thread). Gate: each renders as a decorator.
4. **Molecules.** product-lockup, pricing display, trust badge as decorators
   over a row (`tier: atom` with an authoring convention: image + text,
   text lines, icon + text). Gate: same.
5. **The merch card block.** Defs edit on `merch-card`: `anatomy.parts`
   declares the rows and `slot.accepts` per row ("ProductLockup — v2",
   kind:text, "MerchCard/PricingDisplay", "MerchCard/SelectPromo",
   "Button — v2", "MerchCard/TrustBadge", "List", "Collapsible"). The
   renderer then imports each decorator and calls it. Gate: specs:build,
   gate, render; the block header documents the authored table.
6. **Prove it.** Storybook State matrix against the merch-card golden sheet
   (`eval:visual:matrix`); side-by-side with Milo's own merch card on
   adobe.com and with the Figma redesign (needs the file link).
7. **Milo delivery.** Below.

Steps 1–5 need nothing from the owner; `--s2a-*` is the working name.

## Milo delivery: the PR path

Landing spots in Milo, following its own folders (there is no components
directory and we do not add one): atoms → `libs/ui/s2a/<slug>/` (new; the
first atom PR creates it, beside `libs/ui/Select.js` and `libs/ui/controls`);
blocks → `libs/c2/blocks/<slug>/` (exists, 41 blocks, one `.js` + one `.css`
each); tokens → `libs/c2/styles` via the nightly `update-s2a-styles`
workflow (lift the 0.0.21 pin, end the 82-name filter).

Where the files are built and where they are copied are two places:

- Built here. The generator writes `packages/milo-atoms/<slug>/` and
  `packages/milo-blocks/<slug>/`; that is the source of truth and the only
  place we edit (through the defs).
- Copied into a Milo checkout on a branch. Milo takes PRs from forks only
  (`CONTRIBUTING.md`: fork, install AEM Code Sync on the fork, branch, PR).
  The owner has no fork yet (checked `matthewhuntsberry/milo`, 404). The
  submodule at `context/milo` points at `adobecom/milo` and is a reference
  copy; before an export, fetch and move it to upstream main (it was 124
  commits behind on 2026-11-03), then either add the fork as a second remote
  and branch there, or keep the submodule clean and point the exporter at a
  separate clone of the fork. The second keeps the submodule pointer from
  churning in this repo.

A new workflow in this repo, `milo-export.yml`, modelled on
`contract-sync.yml`: dispatched with a slug and version (or on a contract
tag), it renders the milo target, runs the gate, checks out the Milo fork,
copies the atom or block into its landing spot, generates Milo's unit test
(`test/blocks/<slug>/<slug>.test.js`: authored fixture from the stories
manifest, assert the parts and classes the decorator adds) and a nala a11y
spec, runs Milo's eslint, pushes `s2a/<slug>-<version>` to the fork, and
opens a PR against `adobecom/milo` with Milo's template (MWPW ticket, before
and after aem.page URLs) plus the Storybook link and the parity score.
Needs: a Milo fork with push rights and the bot token already used by
contract-sync. The dispatch stays manual.

PRs in the order the composition grows:

1. tokens: bump to the current release, end the filter list
2. atoms from Spectrum: button, badge, divider, icon, button group
3. atoms of ours: checkbox, helper text, select promo
4. molecules: product lockup, pricing display, trust badge
5. the block: `merch-card-s2a`, a new C2 block beside Milo's MAS merch card,
   selected by section style; MAS elements stay valid inside its rows

## Through Forge

Forge's Recast and Studio read the contract index
(`packages/spec-dictionary/out/contracts.index.json`) for what may be
placed and its options; Forge writes documents into DA. The PR path above
is the code path; Forge is the authoring path; they do not compete. If the
platform moves into Forge, the generator gains a React target and the same
export opens the PR against forge-web instead, same files, different
landing spot.

## Risks

- Milo's merch card is commerce-driven (MAS). Ours covers presentation;
  pricing and offer selection stay MAS elements placed inside the rows.
- Two button atoms in Milo during the transition (`.con-button` and
  `.s2a-button`). They coexist; the block decides which it calls.
- `libs/ui/s2a` does not exist in Milo. The first atom PR proposes it, so
  Milo engineering has to agree it is the atom home before anything lands.

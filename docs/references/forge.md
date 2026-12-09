# Forge — what it is, as the team describes it

Reference for building and auditing against Forge. Pulled from the design
team's Forge overview (Mariah presenting, early November 2026). Facts as
stated there; our reading of them is in the last section and marked as ours.

## In one paragraph

Forge is not one thing yet. As a product: where adobe.com is reviewed,
designed and planned. As the team describes it: a design–engineering
partnership between adobe.com design, Milo and the wider GMO engineering
team, aimed at redefining how an enterprise site is built. Internally it is
enterprise web tooling for adobe.com; later it may be offered to enterprise
customers on AEM, where redesign at scale is slow for the same reasons.

## Why it exists

- Earlier attempts to systematize adobe.com stayed inside the design team
  and never had the engineering partnership to hold across design and code.
- The process that grew around that "normalized deviance": complex,
  unwieldy, and in the way of quality at scale.
- The redesign is detailed work on a small number of pages. Forge is about
  rolling those blocks and patterns out to the thousands of live pages
  across every locale.

## The named features

| name | what it does |
|---|---|
| **Recast** | Rebuilds any block on any AEM page onto Spectrum Foundations. Already works; the Baycom blocks were rebuilt for about $40 of model spend. Future: onto any open-source design system. To be tested in practice on the Baycom redesign first. |
| **Studio** | The adobe.com theme and its governance. Adopt a subset of the system's tokens, set light and dark mode, see how many blocks use a token, see the impact of a change across the site. |
| **Dials** | Designers fine-tune a live page with full control: change copy, swap images per breakpoint, edit tokens (the "it should have been 40, not 2" fix), push to stage — instead of filing it to a developer. |
| **Threads** | Review on the page itself, replacing Workfront, Teams, PDFs and Figma comments. Linked to Jira both ways. Image upload, video, screen markup coming. Built first for site-redesign feedback waves. |

## What works today (behind a feature flag)

- Log into any page and edit in place.
- Convert a C1 block already on a page to its C2 equivalent.
- Basic token editing and simple design edits.
- Copy changes and image replacement at any breakpoint.
- Threads across GWP, PMM, design and engineering, with Jira sync.

## Roadmap, as stated

- **January 2026 → :** atomic design across design and dev for adobe.com.
  "Anywhere there's a button it will be a button group." A feature added to a
  molecule (icon left or right) ships to every block that uses it at once;
  accessibility and localization fixes roll out to every instance.
- **Pair Spectrum design data with design contracts**: a source of truth
  separate from code and from Figma that governs both as artefacts of the
  design system.
- **Build from scratch in Forge**: a designer builds an organism in the
  workspace, detaches intentionally, gets accessibility and localization
  checks, then hands into dev and authoring.
- **12–18 months:** prompt-to-page on top of the same tokens and atoms, meant
  to land closer to a code review than a handoff link. Positioned against
  opening Claude Code or Copilot and fighting permissions and DA authoring.
- Design-system features were deliberately reordered into January and March;
  the build is faster than the change management.

## Organisation

- Started as an engineering-led project, built for months before design
  joined. Recast and Studio are the first design-and-engineering pass at
  product strategy.
- Milo engineers are contributing code to Forge and evangelising it.
- Not in mass rollout. Threads is capable but not in every scrum team;
  Recast gets its first real test on the Baycom redesign.
- The stated biggest challenge is organisational: processes people ask
  about "won't exist in the same way".
- Design leadership (Mariah closest, Justin, Chip) is plugged in; designers
  can float into feature work.

## Vocabulary heard

Forge · Recast · Studio · Dials · Threads · Spectrum Foundations (what Recast
targets) · Baycom (the redesign test site) · C1 / C2 (old and new block
generations) · DA (document authoring) · GMO · GWP · PMM · AEM.

## What this means for our work (ours, not theirs)

- **"Pair Spectrum design data with design contracts" is the contract
  layer.** `spectrum-design-data` is the design data; our
  `packages/spec-dictionary` reads it plus the shipped code and emits the
  contract. That roadmap line is the thing to show them.
- **Recast needs atoms to exist in Milo.** A block rebuilt onto Spectrum
  Foundations is a block composed of atoms; the Milo atom mode
  (`packages/milo-atoms/`) is the shape of that.
- **Studio is a candidate home for the thin token layer.** "Adopt a subset
  of the tokens, theme, see impact" is the layer's job. It answers part of
  the board's open decision "name, owner and home of the thin layer".
- **Dials edits tokens on a live page.** Those edits need a token the page
  actually loads — another reason the layer has to ship as CSS Milo loads,
  not live only in Forge.
- **Threads is adjacent, not ours.** Review tooling; the contract layer has
  no stake in it.
- **Audit against**: does a Recast block keep the atom boundaries, or
  flatten them? Does Studio's token subset map to Spectrum names or its own?
  Does "build from scratch" produce a contract, or just markup?

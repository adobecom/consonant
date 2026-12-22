<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- You have access to the Nx MCP server and its tools, use them to help the user
- When answering questions about the repository, use the `nx_workspace` tool first to gain an understanding of the workspace architecture where applicable.
- When working in individual projects, use the `nx_project_details` mcp tool to analyze and understand the specific project structure and dependencies
- For questions around nx configuration, best practices or if you're unsure, use the `nx_docs` tool to get relevant, up-to-date docs. Always use this instead of assuming things about nx configuration
- If the user needs help with an Nx configuration or project graph error, use the `nx_workspace` tool to get any errors

<!-- nx configuration end-->

# AGENTS.md

Repo orientation for Claude Code, Codex, Cursor, and any other LLM coding agent.
`CLAUDE.md` imports this file and adds the designer-facing rules on top.

## What this is

Two design systems and the tools around them:

- **acom** (`acom/`), adobe.com's design system on Spectrum 2. All new work goes
  here. Spectrum 2 is the starting point; a thin layer of our own tokens and
  overrides sits on top; every contract lives in `acom/contracts/`; Milo loads
  what is generated into `acom/milo/`. Start at `acom/README.md`.
- **S2A** (`packages/`), the earlier system. In maintenance since 2026-12-02:
  fixes only. `main` still ships it.

Shared: the contract pipeline (`packages/spec-dictionary`), Storybook, the
Contract Book, the Figma plugin and the MCP servers.

## Layout

```
acom/                adobe.com's design system on Spectrum 2 (new work goes here; see acom/README.md)
  source/s2/         Spectrum 2 as Adobe ships it, pinned, read only
  tokens/            the thin --acom-* layer over S2's tokens
  contracts/         every contract: s2/<slug> (what S2 ships), acom/<slug> (what adobe.com uses)
  src/blocks/        hand-written block code and test pages
  milo/              generated: what a Milo page loads
  generated/         generated, not shipped: S2 renders, atom builds, reports
  scripts/           build, check, measure
apps/
  contract-book/     edit a contract's defs, see refusals, sign off (dev server on 6007)
  storybook/         every component and variant; Generated/ is ours, Spectrum/ mounts Adobe's elements
  s2a-toolkit/       the Figma plugin: Extract contract, docs tools, the figma-console bridge
  authoring-poc/     S2A Studio, the page-authoring prototype
  s2a-ds-mcp/        MCP server for tokens and component specs
packages/            S2A, in maintenance, plus the shared pipeline
  spec-dictionary/   the shared pipeline: scaffold, build, render (lit · milo · upstream), systems.mjs
  components/        S2A components: defs, evidence, contract, spec per slug (18 contracted)
  tokens/            S2A's token source (Figma export) and the CSS build
  milo-atoms/        S2A, generated for Milo: decorators over authored markup
  milo-blocks/       S2A, generated for Milo: blocks
evals/               gate, visual parity, golden sheets and variant renders
docs/                workflows, guardrails, audits, future-notes (handoff briefs live here)
context/             HANDOFF.md, the Milo submodule (reference only), golden dataset (gitignored)
playbooks/           methods, including the agent-workflow playbook this file follows
scripts/             repo scripts and the agent hooks
inbox/               rough drops for /sort (gitignored except README)
archive/             retired work, never built (see archive/README.md)
```

## Conventions

- **Branches:** `main` is what ships. Work on a feature branch; `/start-feature`
  makes one with a draft PR and a preview URL.
- **Commits:** scoped prefix when the scope is obvious (`tokens: move md breakpoint
  to 768`), plain prose otherwise. No emojis unless asked.
- **Co-authored-by:** include the trailer when an agent materially contributed.
- **Never commit, push, deploy, or open a PR unless asked.**
- **Tokens:** semantic only in components and CSS; never a primitive, never a
  literal without an inline `Primitive:` or `hardcoded:` reason. `validate_css`
  on the `s2a-ds` MCP checks this.
- **Figma is the design truth for our own components; the shipped code is the
  truth for a library someone else ships.** Never edit a Figma design to match
  code. Never edit a derived file (`*.contract.json`, generated CSS/JS); change
  the defs and rebuild.

## Where things stand

Each active area keeps a `STATUS.md`: what it is, how to run it, what is in
progress, open threads, and decisions with the reason for each. Read the area's
file before starting work there. At the end of a session, update it. Git stays
the record of what changed in code; the status file says why and what's next.

| Area | Status file | Other notes |
|------|-------------|-------------|
| Contract pipeline | `packages/spec-dictionary/STATUS.md` | `docs/future-notes/multi-system-contracts.md` |
| acom (adobe.com on Spectrum 2) | `acom/STATUS.md` | `acom/README.md`, `docs/future-notes/acom-architecture-plan.md` |
| S2A components (maintenance) | `packages/components/STATUS.md` | |
| Tokens | `packages/tokens/STATUS.md` | `packages/tokens/CHANGELOG.md` |
| Contract Book | `apps/contract-book/STATUS.md` | `apps/contract-book/README.md` |
| Storybook | `apps/storybook/STATUS.md` | |
| Figma plugin | `apps/s2a-toolkit/STATUS.md` | |
| Evals and gate | `evals/STATUS.md` | `docs/evals/eval-discipline.md` |

## Starting and ending a session

Every session, whichever tool runs it:

- **Start:** read `context/HANDOFF.md`, then the STATUS file of the area you
  will work in.
- **End:** follow the save procedure in `.claude/skills/handoff/SKILL.md`.
  Update the STATUS file of each area you touched, then replace
  `context/HANDOFF.md`. In Claude Code this is `/handoff save`; a Stop hook
  will remind you once if there is work newer than the last handoff. In
  Codex and Cursor, read the skill file and do the same steps.

## Working rules

- **Stay in the area you're working on.** Mention a problem elsewhere in a
  sentence; don't fix it unless asked.
- **Write plainly.** Short sentences the owner can read out loud. No jargon
  they would have to define. Every substantive reply opens with a TL;DR.
- **Prototype in the real code**, not in a throwaway document. Diagrams and
  boards go to Figma or FigJam through the figma-console MCP, never to a chat
  artifact.
- **Never print secrets.** Name the variable and where it lives (`FIGMA_ACCESS_TOKEN`
  in `.env`), never its value.
- **Evidence is read, never authored.** Judgment lives in `*.defs.json`. A
  contract that cannot be derived is refused, not guessed at.

## Rebuilding a block (any team)

The block-rebuild method is in `.claude/skills/`: `rebuild-block` (the seven stages, the rules,
and a profile per team) and one skill per stage: `block-evidence`, `block-build`,
`block-overlay`, `block-motion`, `block-speed`, `board-chapter`. The skills hold the method;
`.claude/skills/rebuild-block/profiles/<team>.md` holds what differs (design file, reference
implementation, scripts, board, deciders). acom's profile is the worked example; a new team
copies `profiles/_template.md`. In Codex and Cursor, read the SKILL.md files and follow them the
same way.

## Design-System Guardrails

- Before running any MCP codegen (Codex/Claude/Cursor), read the guardrail docs in [`docs/guardrails/`](docs/guardrails/) and paste the "Guardrail reminder" snippet from [`docs/guardrails/no-primitives-in-components.md`](docs/guardrails/no-primitives-in-components.md) into the agent prompt.
- Reject or fix any generated code that uses primitive tokens without an inline `Primitive:` comment.
- When authoring or editing **documentation frames in Figma**, follow [`docs/guardrails/figma-documentation-readability.md`](docs/guardrails/figma-documentation-readability.md): cap every text node per the measured table (never over 80 characters), 150% line height, pin the frame's theme collection to Dark, and re-resolve paint literals.

## Repository Docs to Reference

- Use the workflow primer in [`docs/workflows/figma-to-code-workflow.md`](docs/workflows/figma-to-code-workflow.md) whenever the conversation touches the end-to-end process (Figma → tokens → Storybook → Milo).
- Pull contextual rules/examples from [`story-ui-docs/`](story-ui-docs/) so Story UI/Codex stay aligned with the existing components/tokens.
- Anything touching Forge, Recast, Studio, Dials or Threads: read [`docs/references/forge.md`](docs/references/forge.md) first — what the team says each is, and what it means for the contract layer.
- Strategy/north-star conversations should cite [`docs/north-star/`](docs/north-star/) (e.g., `GOALS_2026.md`, `PRESENTATION_OUTLINE.md`).
- The audit playbook (`docs/workflows/design-system-audit-*.md`) is how a design-system audit becomes a FigJam board and a roadmap.

<!-- backlog-kit:start -->
## Backlog

Side ideas go on the backlog, not into the work. When the owner brings up a
fix, feature or idea off the current task, log it in one line and carry on
with the task. The skills are in `.claude/skills/` (`log`, `next`, `away`,
`back`) and the manual is `.backlog/MANUAL.md`. Codex, Cursor and any other
agent: read those files and do the same.

Settings for this project (edit them; the kit never overwrites this
section):

- **Owner:** Matt Huntsberry.
- **Where lists live:** `BACKLOG.md` at the repo root.
- **Kept in:** markdown.
  <!-- Or: Linear, team KEY (project "Name"). Or: Jira, project KEY. Add
  "log straight to the tracker: yes" to skip the local To file step. -->
- **Base branch for away runs:** the branch the main checkout is on (feature branches, never `main`).
- **Checks:** what the area's status file or README says to run (acom: `npm test` and `npm run check:composition` in `acom/`).
- **Fresh copy setup:** `npm ci` at the root and `npm install` in `acom/`; `git submodule update --init context/milo`; copy `.env` from the main checkout (never print it).
  <!-- Commands an away run's new folder needs before checks work, such as
  "npm ci" or an environment variable pointing at a tool outside git. -->
- **Away cap:** 5 items or 3 hours.
- **Models:** docs, chore, polish on sonnet; fix and feature on opus; ideas
  never worked away; fable only when tagged or named.
<!-- backlog-kit:end -->

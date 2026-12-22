# Profile: <team name>

Copy this file to `profiles/<team>.md` and fill it in. Leave `TODO` where you don't know yet;
the stages that need a TODO value stop and say so. `acom.md` is a filled-in example.

## System
- **What we build on:** <base component library and version, e.g. Spectrum 2 web components, S2A, Milo C2>
- **Token namespace and tiers:** <e.g. --acom-* over --s2-*; primitive / semantic / component>
- **Where a block's code lives:** <path>
- **Where its judgment (contract / defs) lives:** <path> — hand-written
- **What's generated, never edited:** <paths>
- **Build command:** <command> — and what it refuses (budget, tokens, repeats)

## Design (the target)
- **Source:** <Figma file key + page/frame ids, or other tool>
- **How it's read:** <script or MCP, and the env variable that holds the token — name only>
- **Widths the design draws:** <e.g. 1920 / 1440 / 1024 / 375>

## Reference implementation (the bar)
- **What it is:** <e.g. Milo's c2 elastic-carousel on adobe.com>
- **Where it ships:** <live URL> — headed browser needed? <yes/no>
- **Its source, read only:** <path>
- **Budget:** <which of its files the block is weighed against>

## Harness
- **Test pages:** <ours and the reference's, same content, same loader>
- **Serve:** <command, port>
- **Story / preview:** <Storybook title, port>

## Scripts per stage
| Stage | Script or command | Notes |
|---|---|---|
| evidence | TODO | read the reference live; read the design |
| build | TODO | |
| overlay | TODO | design overlay; reference overlay; story vs test page |
| motion | TODO | record the reference; check ours |
| speed | TODO | lab; live swap; CSS ledger |
| board | TODO | |

## Board
- **Where:** <file, page>
- **Templates to clone:** <chapter header, note card, sub-chapter header node ids>

## Records
- **Work log:** <path pattern>
- **Status file:** <path>
- **Handoff:** <path or skill>

## People
- **Owner (signs off each stage):** <role>
- **Design questions:** <role>
- **Platform / library questions:** <role, and who must be copied>

## Team rules (added to rules.md, never replacing it)
- <e.g. brand color never on doc surfaces>

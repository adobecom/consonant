# Figma plugin (apps/s2a-toolkit): status

## What it is

The S2A Toolkit Figma plugin: versioning and docs tools for component pages,
native annotations, "Extract contract" (publishes design evidence to the
Contract Book or the relay), and the bridge that connects Figma to the
figma-console MCP. Runs in Figma, Dev Mode, FigJam and Slides. Version 0.2.1.

The bridge is Southleft's Desktop Bridge, vendored, not ours: `src/vendor/desktop-bridge/`
holds their `code.js` and `ui.html` from figma-console-mcp (2.5.0, plugin 2.1.2),
copied by `npm run vendor:bridge`. `src/upstream-bridge.ts` runs their code in our
sandbox with a `figma` whose window is rerouted; their window runs in a frame in our
header drawer (the pill opens it). Their messages travel as `upstream:in/out/resize/reload`.
So every MCP tool works (about 80 commands, the change events, console capture,
the handshake, the update banner, Cloud pairing), not just `figma_execute`.

## Run and deploy

Open it in Figma Desktop from `apps/s2a-toolkit/manifest.json` (Plugins →
Development → Import). The bridge listens on ports 9220–9232; `figma_get_status`
in the MCP confirms the connection. No build step for the manifest itself;
see the app's README for the UI build.

## Now

- Nothing in flight.

## Open threads

- Live-checked 2026-11-30 in "s2a x s2 x forge x milo" (still on the 1.40.9
  server): connected as plugin 2.1.2, 2ms probe; `figma_get_text_styles` (26),
  `figma_get_annotation_categories`, `figma_get_selection` and console capture
  all answer (each was "Unknown method" before); `figma_execute` still reaches
  `S2A.extract`. FigJam passed too: `figjam_create_sticky` made a test sticky (since deleted) in the
  POC section of the agentic-s2a board, with two files connected at once. Not yet
  checked: the 2.5.0 server (restart Claude Code).
- Slides was added to `editorType`; the toolkit's own tabs aren't built for it.
- (Before the swap) `figma_set_image_fill` was not implemented by the old bridge,
  and `createImageAsync(url)` is refused even for allowlisted hosts.
  Images reach a board by `fetch` → `arrayBuffer` → `figma.createImage` inside
  `figma_execute`, served from `localhost:6007` with CORS headers. Recorded in
  the agent memory under the Agentic S2A board.
- When the server says an update is available (their banner), bump
  figma-console-mcp, run `npm run vendor:bridge`, rebuild.

## Decisions

- 2026-11-30: the plugin is held to WCAG 2.2 AA (owner). `src/tooltip.ts` gives
  every control a name and a tooltip on hover and keyboard focus (Escape closes;
  the bridge window's tips draw in our page, since its frame is too short).
  Their bridge controls are relabeled from outside ("Pause bridge", "Cloud
  pairing", "More options"). Contrast: `--text-3` #9AA1AC → #646C7A, new
  `--green-text`, selected chips use `--accent-btn-hover`; their window takes our
  light palette. axe: no violations on any tab or in the bridge window.

- 2026-11-30: run Southleft's Desktop Bridge as shipped instead of our own
  7-command copy (owner approved). Their code is never edited; upgrades are a
  re-vendor. figma-console-mcp bumped 1.40.9 → 2.5.0 at the repo root. Their
  window keeps Cloud pairing (owner: pull in every feature).

- 2026-10-28: `editorType` includes `dev` and `capabilities` includes
  `inspect`, so the plugin opens in Dev Mode; `localhost:6007` is in
  `allowedDomains` and `devAllowedDomains` for the Contract Book.
- 2026-10-29: `editorType` includes `figjam`, so the bridge can drive FigJam
  boards (the audit board lives on one).

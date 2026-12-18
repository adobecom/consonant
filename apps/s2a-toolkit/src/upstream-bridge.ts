// ── Desktop Bridge (Southleft's, vendored) ───────────────────────────────────
//
// The figma-console MCP server is written against Southleft's Desktop Bridge
// plugin: about 80 commands, the selection/page/document/console events, a
// handshake and an update notice. The toolkit used to answer 7 of those commands
// itself, so every other MCP tool failed with "Unknown method".
//
// Now the toolkit runs their plugin as shipped (src/vendor/desktop-bridge, copied
// by scripts/vendor-bridge.mjs), inside this sandbox, next to our own code. Their
// code thinks it owns the plugin, so it gets a `figma` that is the real one except
// for its window: showUI, ui.postMessage, ui.onmessage and ui.resize are routed
// through our window to a frame that runs their ui.html (see the Bridge section of
// ui.ts). Their messages travel wrapped as `upstream:*`, so they never meet ours.
import { runUpstreamBridge } from './vendor/desktop-bridge/upstream-code.js';

let upstreamOnMessage: ((msg: unknown) => unknown) | null = null;

const upstreamUi = {
  postMessage: (m: unknown) => figma.ui.postMessage({ type: 'upstream:out', m }),
  resize: (width: number, height: number) => figma.ui.postMessage({ type: 'upstream:resize', width, height }),
  get onmessage() { return upstreamOnMessage; },
  set onmessage(fn: ((msg: unknown) => unknown) | null) { upstreamOnMessage = fn; },
  on: () => {}, off: () => {}, once: () => {}, show: () => {}, hide: () => {}, close: () => {},
};

// The proxy's target is an empty object, not `figma`: Figma's `ui` and `showUI` are
// locked (non-configurable) on the real object, and a proxy may not answer a locked
// property with anything else ("proxy: inconsistent get"). Every trap reads from and
// writes to the real `figma` instead.
const upstreamFigma = new Proxy({} as PluginAPI, {
  get(_t, key) {
    // Their window is a frame inside ours: "show the UI" means reload that frame.
    if (key === 'showUI') return () => figma.ui.postMessage({ type: 'upstream:reload' });
    if (key === 'ui') return upstreamUi;
    const value = Reflect.get(figma, key, figma);
    return typeof value === 'function' ? value.bind(figma) : value;
  },
  set(_t, key, value) { return Reflect.set(figma, key, value, figma); },
  has(_t, key) { return key in figma; },
});

/** Start their plugin. Call once, after our own figma.showUI. */
export function startUpstreamBridge() {
  runUpstreamBridge(upstreamFigma);
}

/** A message from their window (relayed by ui.ts), handed to their handler. */
export function deliverToUpstream(msg: unknown) {
  void upstreamOnMessage?.(msg);
}

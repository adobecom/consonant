// Generated from action-button.contract.json by spec-dictionary. Do not edit by hand.
//
// This mounts the element Adobe ships — <swc-action-button> from @adobe/spectrum-wc/components/action-button —
// and sets it up from the contract. Nothing here re-implements the component;
// what you see is the library's own rendering, under the library's own tokens.
import { html } from 'lit';
import "@adobe/spectrum-wc/components/action-button/swc-action-button.js";
import './spectrum.css';
import "@adobe/spectrum-wc/components/icon/swc-icon.js";
import ICONS from "../../../../acom/source/s2/assets/spectrum-icons.json" with { type: "json" };

const TAG = "swc-action-button";
const ICON_NAMES = ['', ...Object.keys(ICONS.entries)];
/** How each arg reaches the element. */
const ARGS = [
  {
    "name": "size",
    "kind": "prop",
    "prop": "size",
    "type": "enum"
  },
  {
    "name": "quiet",
    "kind": "prop",
    "prop": "quiet",
    "type": "boolean"
  },
  {
    "name": "staticColor",
    "kind": "prop",
    "prop": "staticColor",
    "type": "enum"
  },
  {
    "name": "disabled",
    "kind": "prop",
    "prop": "disabled",
    "type": "boolean"
  },
  {
    "name": "accessibleLabel",
    "kind": "prop",
    "prop": "accessibleLabel",
    "type": "string"
  },
  {
    "name": "pending",
    "kind": "prop",
    "prop": "pending",
    "type": "boolean"
  },
  {
    "name": "pendingLabel",
    "kind": "prop",
    "prop": "pendingLabel",
    "type": "string"
  },
  {
    "name": "pendingActive",
    "kind": "prop",
    "prop": "pendingActive",
    "type": "boolean"
  },
  {
    "name": "default",
    "kind": "text",
    "type": "string"
  },
  {
    "name": "icon",
    "kind": "icon",
    "slot": "icon",
    "type": "string"
  }
];
// Not exported: Storybook would list any export as a story.
const DEFAULTS = {
  "size": "m",
  "quiet": false,
  "disabled": false,
  "pending": false,
  "pendingActive": false,
  "icon": "add-circle"
};

function glyph(name, slot) {
  const entry = ICONS.entries[name];
  if (!entry) return null;
  const t = document.createElement('template');
  t.innerHTML = entry.svg.trim();
  const svg = t.content.firstElementChild;
  if (!svg) return null;
  // Through the system's icon component, so the glyph takes the slot's colour.
  const wrap = document.createElement("swc-icon");
  wrap.append(svg);
  if (slot) wrap.setAttribute('slot', slot);
  return wrap;
}

function ActionButton(args = {}) {
  const a = { ...DEFAULTS, ...args };
  const el = document.createElement(TAG);
  for (const spec of ARGS) {
    const v = a[spec.name];
    if (v === undefined || v === null || v === '') continue;
    if (spec.kind === 'prop') {
      const value = spec.type === 'boolean' ? v === true || v === 'true' : v;
      // A derived, getter-only property (Button's pendingActive) cannot be
      // assigned; the attribute is the other way in, and harmless if ignored.
      try { el[spec.prop] = value; }
      catch { if (value !== false) el.setAttribute(spec.prop.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()), value === true ? '' : String(value)); }
    }
    else if (spec.kind === 'text') el.append(document.createTextNode(String(v)));
    else if (spec.kind === 'icon') { const g = glyph(String(v), spec.slot ?? null); if (g) el.append(g); }
  }
  return el;
}

const theme = (ctx) => (ctx.globals?.theme === 'dark' ? 'dark' : 'light');

export default {
  title: "Spectrum/ActionButton",
  component: TAG,
  render: (args) => ActionButton(args),
  args: DEFAULTS,
  argTypes: {
    ground: { control: 'select', options: ['canvas', 'layer'], description: "What the component sits on: the application canvas, or one layer up." },
    size: { control: 'select', options: ["xs","s","m","l","xl"], description: "The size of the button." },
    quiet: { control: 'boolean', description: "Applies the quiet (low-emphasis) visual treatment." },
    staticColor: { control: 'select', options: ["white","black"], description: "Static color treatment for display over colored or image backgrounds." },
    disabled: { control: 'boolean', description: "Whether the button is disabled. Removes focusability and prevents interaction." },
    accessibleLabel: { control: 'text', description: "Accessible label forwarded to the internal `<button>` element as `aria-label`. Required for icon-only buttons, which have no visible text." },
    pending: { control: 'boolean' },
    pendingLabel: { control: 'text' },
    pendingActive: { control: 'boolean' },
    default: { control: 'text', description: "Visible button label." },
    icon: { control: 'select', options: ICON_NAMES, description: "Optional leading icon displayed before the label." },
  },
  parameters: {
    // The design overlay: this system's goldens are filed under the composite
    // slug, and the element itself is what gets measured.
    figma: { fileKey: "", slug: "spectrum:action-button", selector: TAG },
  },
  decorators: [
    // The library's theme setup, scoped: swc-theme classes drive color-scheme
    // and the size toggles; the toolbar's Theme global picks light or dark.
    (story, ctx) => html`<div class="swc-root swc-theme swc-theme--${theme(ctx)} swc-theme--sizeM" style="display:inline-block; padding:var(--swc-spacing-300, 16px); background: var(${ctx.args?.ground === 'layer' ? "--swc-gray-100" : "--swc-gray-25"})">${story()}</div>`,
  ],
};

export const Default = { name: "Default", args: {} };


export const SizeXs = { name: "size: xs", args: {"size":"xs"} };
export const SizeS = { name: "size: s", args: {"size":"s"} };
export const SizeM = { name: "size: m", args: {"size":"m"} };
export const SizeL = { name: "size: l", args: {"size":"l"} };
export const SizeXl = { name: "size: xl", args: {"size":"xl"} };
export const QuietOn = { name: "quiet on", args: {"quiet":true} };
export const QuietOff = { name: "quiet off", args: {"quiet":false} };
export const StaticcolorWhite = { name: "staticColor: white", args: {"staticColor":"white"} };
export const StaticcolorBlack = { name: "staticColor: black", args: {"staticColor":"black"} };
export const DisabledOn = { name: "disabled on", args: {"disabled":true} };
export const DisabledOff = { name: "disabled off", args: {"disabled":false} };
export const PendingOn = { name: "pending on", args: {"pending":true} };
export const PendingOff = { name: "pending off", args: {"pending":false} };
export const PendingactiveOn = { name: "pendingActive on", args: {"pendingActive":true} };
export const PendingactiveOff = { name: "pendingActive off", args: {"pendingActive":false} };

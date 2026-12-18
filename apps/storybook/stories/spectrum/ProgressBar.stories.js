// Generated from progress-bar.contract.json by spec-dictionary. Do not edit by hand.
//
// This mounts the element Adobe ships — <swc-progress-bar> from @adobe/spectrum-wc/components/progress-bar —
// and sets it up from the contract. Nothing here re-implements the component;
// what you see is the library's own rendering, under the library's own tokens.
import { html } from 'lit';
import "@adobe/spectrum-wc/components/progress-bar/swc-progress-bar.js";
import './spectrum.css';


const TAG = "swc-progress-bar";

/** How each arg reaches the element. */
const ARGS = [
  {
    "name": "size",
    "kind": "prop",
    "prop": "size",
    "type": "enum"
  },
  {
    "name": "indeterminate",
    "kind": "prop",
    "prop": "indeterminate",
    "type": "boolean"
  },
  {
    "name": "value",
    "kind": "prop",
    "prop": "value",
    "type": "number"
  },
  {
    "name": "minValue",
    "kind": "prop",
    "prop": "minValue",
    "type": "number"
  },
  {
    "name": "maxValue",
    "kind": "prop",
    "prop": "maxValue",
    "type": "number"
  },
  {
    "name": "accessibleLabel",
    "kind": "prop",
    "prop": "accessibleLabel",
    "type": "string"
  },
  {
    "name": "valueLabel",
    "kind": "prop",
    "prop": "valueLabel",
    "type": "string"
  },
  {
    "name": "formatOptions",
    "kind": "prop",
    "prop": "formatOptions",
    "type": "string"
  },
  {
    "name": "labelPosition",
    "kind": "prop",
    "prop": "labelPosition",
    "type": "enum"
  },
  {
    "name": "staticColor",
    "kind": "prop",
    "prop": "staticColor",
    "type": "enum"
  },
  {
    "name": "sanitizedMin",
    "kind": "prop",
    "prop": "sanitizedMin",
    "type": "number"
  },
  {
    "name": "sanitizedMax",
    "kind": "prop",
    "prop": "sanitizedMax",
    "type": "number"
  },
  {
    "name": "clampedValue",
    "kind": "prop",
    "prop": "clampedValue",
    "type": "number"
  },
  {
    "name": "fillPercent",
    "kind": "prop",
    "prop": "fillPercent",
    "type": "number"
  },
  {
    "name": "formattedValue",
    "kind": "prop",
    "prop": "formattedValue",
    "type": "string"
  },
  {
    "name": "hasLabelSlotContent",
    "kind": "prop",
    "prop": "hasLabelSlotContent",
    "type": "boolean"
  },
  {
    "name": "hasDescriptionSlotContent",
    "kind": "prop",
    "prop": "hasDescriptionSlotContent",
    "type": "boolean"
  },
  {
    "name": "labelContainerId",
    "kind": "prop",
    "prop": "labelContainerId",
    "type": "string"
  },
  {
    "name": "descriptionContainerId",
    "kind": "prop",
    "prop": "descriptionContainerId",
    "type": "string"
  },
  {
    "name": "label",
    "kind": "prop",
    "prop": "label",
    "type": "string"
  },
  {
    "name": "description",
    "kind": "prop",
    "prop": "description",
    "type": "string"
  }
];
// Not exported: Storybook would list any export as a story.
const DEFAULTS = {
  "size": "m",
  "indeterminate": false,
  "value": 0,
  "minValue": 0,
  "maxValue": 100,
  "labelPosition": "top",
  "hasLabelSlotContent": false,
  "hasDescriptionSlotContent": false
};


function ProgressBar(args = {}) {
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
    
  }
  return el;
}

const theme = (ctx) => (ctx.globals?.theme === 'dark' ? 'dark' : 'light');

export default {
  title: "Spectrum/ProgressBar",
  component: TAG,
  render: (args) => ProgressBar(args),
  args: DEFAULTS,
  argTypes: {
    ground: { control: 'select', options: ['canvas', 'layer'], description: "What the component sits on: the application canvas, or one layer up." },
    size: { control: 'select', options: ["s","m","l","xl"], description: "The size of the progress bar." },
    indeterminate: { control: 'boolean', description: "When true, the bar runs a looping fill animation and all four `aria-value*` attributes are omitted from the DOM. The visible value text is also omitted." },
    value: { control: 'text' },
    minValue: { control: 'text' },
    maxValue: { control: 'text' },
    accessibleLabel: { control: 'text' },
    valueLabel: { control: 'text' },
    formatOptions: { control: 'text', description: "Internal: computed by the element, not set by an author." },
    labelPosition: { control: 'select', options: ["top","side"] },
    staticColor: { control: 'select', options: ["white","black"] },
    sanitizedMin: { control: 'text', description: "Internal: computed by the element, not set by an author." },
    sanitizedMax: { control: 'text', description: "Internal: computed by the element, not set by an author." },
    clampedValue: { control: 'text', description: "Internal: computed by the element, not set by an author." },
    fillPercent: { control: 'text', description: "Internal: computed by the element, not set by an author." },
    formattedValue: { control: 'text', description: "Internal: computed by the element, not set by an author." },
    hasLabelSlotContent: { control: 'boolean', description: "Internal: computed by the element, not set by an author." },
    hasDescriptionSlotContent: { control: 'boolean', description: "Internal: computed by the element, not set by an author." },
    labelContainerId: { control: 'text', description: "Internal: computed by the element, not set by an author." },
    descriptionContainerId: { control: 'text', description: "Internal: computed by the element, not set by an author." },
    label: { control: 'text', description: "Visible label for the progress bar. Referenced via" },
    description: { control: 'text', description: "Additional description text below the progress bar." },
  },
  parameters: {
    // The design overlay: this system's goldens are filed under the composite
    // slug, and the element itself is what gets measured.
    figma: { fileKey: "", slug: "spectrum:progress-bar", selector: TAG },
  },
  decorators: [
    // The library's theme setup, scoped: swc-theme classes drive color-scheme
    // and the size toggles; the toolbar's Theme global picks light or dark.
    (story, ctx) => html`<div class="swc-root swc-theme swc-theme--${theme(ctx)} swc-theme--sizeM" style="display:inline-block; padding:var(--swc-spacing-300, 16px); background: var(${ctx.args?.ground === 'layer' ? "--swc-gray-100" : "--swc-gray-25"})">${story()}</div>`,
  ],
};

export const Default = { name: "Default", args: {} };


export const SizeS = { name: "size: s", args: {"size":"s"} };
export const SizeM = { name: "size: m", args: {"size":"m"} };
export const SizeL = { name: "size: l", args: {"size":"l"} };
export const SizeXl = { name: "size: xl", args: {"size":"xl"} };
export const IndeterminateOn = { name: "indeterminate on", args: {"indeterminate":true} };
export const IndeterminateOff = { name: "indeterminate off", args: {"indeterminate":false} };
export const LabelpositionTop = { name: "labelPosition: top", args: {"labelPosition":"top"} };
export const LabelpositionSide = { name: "labelPosition: side", args: {"labelPosition":"side"} };
export const StaticcolorWhite = { name: "staticColor: white", args: {"staticColor":"white"} };
export const StaticcolorBlack = { name: "staticColor: black", args: {"staticColor":"black"} };

// adobe.com atoms, built for Milo: Spectrum 2's action button as the pipeline renders it
// (acom/generated/s2/action-button/milo), plus adobe.com's overrides
// (acom/contracts/acom/action-button/action-button.defs.json). Rebuild with
// node acom/scripts/build-tokens.mjs && node acom/scripts/build-atoms.mjs.
import '../../../../acom/generated/atoms/action-button/action-button.tokens.css';
import '../../../../acom/generated/atoms/action-button/action-button.css';
import '../../../../acom/milo/tokens.css';
import '../../../../acom/generated/atoms/action-button/action-button.overrides.css';
import decorateActionButton from '../../../../acom/generated/atoms/action-button/action-button.js';

const ICONS = {
  pause: '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="currentColor"><rect x="5" y="4" width="3.5" height="12" rx="1"/><rect x="11.5" y="4" width="3.5" height="12" rx="1"/></svg>',
  next: '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4l6 6-6 6"/></svg>',
  edit: '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M13.6 2.6a2 2 0 0 1 2.8 2.8L7 14.8 3 16l1.2-4z"/></svg>',
};

/** Authored markup, upgraded by the generated decorator, the way a Milo block calls it. */
const mount = (html, options, override) => {
  const host = document.createElement('div');
  host.innerHTML = html;
  for (const el of decorateActionButton(host, options)) if (override) el.dataset.treatment = override;
  return host;
};

export default {
  title: 'adobe.com/Atoms/Action button',
  parameters: {
    contract: 'acom.action-button', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "Spectrum 2's action button, generated for Milo from its contract, with adobe.com's overrides on top. Each override picks Spectrum's own size and color, then changes only what adobe.com does differently, with tokens. The browser check (acom/scripts/check-atoms-browser.mjs) compares each override with Milo's block CSS." } },
  },
};

export const MediaControl = {
  name: 'Override: media control',
  render: () => {
    const stage = document.createElement('div');
    stage.style.cssText = 'padding:var(--swc-spacing-700, 48px);border-radius:16px;background:linear-gradient(135deg,#1d3ecf,#eb1000 70%,#ffce2e);display:flex;gap:var(--swc-spacing-300, 16px)';
    stage.append(mount(`<button aria-label="Pause video">${ICONS.pause}</button>`, { size: 'l', staticColor: 'white' }, 'media-control'));
    return stage;
  },
  parameters: { docs: { description: { story: 'Pause and play over video, in the router marquee and media cards. A 40px circle in dark glass, from router-marquee.css (.rm-pause-play). Hover to see it darken.' } } },
};

export const CarouselArrow = {
  name: 'Override: carousel arrow',
  render: () => {
    const stage = document.createElement('div');
    stage.style.cssText = 'padding:var(--swc-spacing-700, 48px);border-radius:16px;background:#d9d9d9;display:flex;gap:var(--swc-spacing-300, 16px)';
    stage.append(mount(`<button aria-label="Next slide">${ICONS.next}</button>`, { size: 'l' }, 'carousel-arrow'));
    return stage;
  },
  parameters: { docs: { description: { story: 'Previous and next in the social proof carousel, from carousel-c2.css. White in both modes; inverts on hover. The sliding second arrow is the carousel block\'s motion, not the button\'s.' } } },
};

export const SpectrumDefaults = {
  name: "Spectrum's own sizes",
  args: { label: 'Edit', staticColor: '', quiet: false },
  argTypes: { staticColor: { control: 'select', options: ['', 'white', 'black'] } },
  render: ({ label, staticColor, quiet }) => {
    const stage = document.createElement('div');
    stage.style.cssText = `padding:var(--swc-spacing-500, 32px);display:flex;gap:var(--swc-spacing-200, 12px);align-items:center;flex-wrap:wrap;background:${staticColor === 'white' ? '#333' : 'transparent'}`;
    for (const size of ['xs', 's', 'm', 'l', 'xl']) stage.append(mount(`<button>${ICONS.edit}${label}</button>`, { size, staticColor: staticColor || undefined, quiet }));
    return stage;
  },
  parameters: { docs: { description: { story: "No adobe.com override: the contract as Spectrum ships it, sizes xs to xl." } } },
};

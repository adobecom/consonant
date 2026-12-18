// adobe.com atoms, built for Milo: Spectrum 2's progress bar as the pipeline renders it
// (acom/generated/s2/progress-bar/milo), plus adobe.com's overrides
// (acom/contracts/acom/progress-bar/progress-bar.defs.json).
import '../../../../acom/generated/atoms/progress-bar/progress-bar.tokens.css';
import '../../../../acom/generated/atoms/progress-bar/progress-bar.css';
import '../../../../acom/milo/tokens.css';
import '../../../../acom/generated/atoms/progress-bar/progress-bar.overrides.css';
import decorateProgressBar from '../../../../acom/generated/atoms/progress-bar/progress-bar.js';

const mount = (html) => {
  const host = document.createElement('div');
  host.innerHTML = html;
  decorateProgressBar(host);
  return host;
};

export default {
  title: 'adobe.com/Atoms/Progress bar',
  parameters: {
    contract: 'acom.progress-bar', // the contract this story shows (scripts/check-stories.mjs)
    docs: { description: { component: "Spectrum 2's progress bar, generated for Milo from its contract. The value reaches the fill through one custom property, --progress-bar-value, set beside aria-valuenow, so the atom needs no JavaScript of its own." } },
  },
};

export const MarqueeTimer = {
  name: 'Override: marquee timer',
  args: { value: 40, rtl: false },
  argTypes: { value: { control: { type: 'range', min: 0, max: 100 } } },
  render: ({ value, rtl }) => {
    const stage = document.createElement('div');
    stage.dir = rtl ? 'rtl' : 'ltr';
    stage.style.cssText = 'padding:var(--swc-spacing-500, 32px);background:#111;border-radius:16px;width:280px';
    stage.append(mount(`<div role="progressbar" aria-hidden="true" data-size="s" data-treatment="marquee-timer" style="--progress-bar-value:${value}%"><div class="track"><div class="fill"></div></div></div>`));
    return stage;
  },
  parameters: { docs: { description: { story: "The router marquee's tab timer: 4px, Adobe red, no track. The fill slides with transform rather than growing, so it never redoes layout. Spectrum's own fill grows its width. The 5-second run belongs to the marquee block." } } },
};

export const SpectrumDefault = {
  name: "Spectrum's own",
  args: { value: 40, size: 'm', staticColor: '' },
  argTypes: { value: { control: { type: 'range', min: 0, max: 100 } }, size: { control: 'select', options: ['s', 'm', 'l', 'xl'] }, staticColor: { control: 'select', options: ['', 'white', 'black'] } },
  render: ({ value, size, staticColor }) => {
    const stage = document.createElement('div');
    stage.style.cssText = `padding:var(--swc-spacing-500, 32px);width:320px;background:${staticColor === 'white' ? '#333' : 'transparent'}`;
    stage.append(mount(`<div role="progressbar" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100" aria-label="Uploading" data-size="${size}"${staticColor ? ` data-static-color="${staticColor}"` : ''} style="--progress-bar-value:${value}%"><span class="label">Uploading</span><span class="value">${value}%</span><div class="track"><div class="fill"></div></div></div>`));
    return stage;
  },
};

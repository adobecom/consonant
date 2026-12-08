import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import"./tokens-BaidF-1z.js";import{n as t,t as n}from"./progress-bar-BwFxqdST.js";var r,i,a,o,s;function c(){return(c=e((()=>{t(),r=e=>{let t=document.createElement(`div`);return t.innerHTML=e,n(t),t},i={title:`adobe.com/Atoms/Progress bar`,parameters:{docs:{description:{component:`Spectrum 2's progress bar, generated for Milo from its contract. The value reaches the fill through one custom property, --progress-bar-value, set beside aria-valuenow, so the atom needs no JavaScript of its own.`}}}},a={name:`Override: marquee timer`,args:{value:40,rtl:!1},argTypes:{value:{control:{type:`range`,min:0,max:100}}},render:({value:e,rtl:t})=>{let n=document.createElement(`div`);return n.dir=t?`rtl`:`ltr`,n.style.cssText=`padding:var(--swc-spacing-500, 32px);background:#111;border-radius:16px;width:280px`,n.append(r(`<div role="progressbar" aria-hidden="true" data-size="s" data-treatment="marquee-timer" style="--progress-bar-value:${e}%"><div class="track"><div class="fill"></div></div></div>`)),n},parameters:{docs:{description:{story:`The router marquee's tab timer: 4px, Adobe red, no track. The fill slides with transform rather than growing, so it never redoes layout. Spectrum's own fill grows its width. The 5-second run belongs to the marquee block.`}}}},o={name:`Spectrum's own`,args:{value:40,size:`m`,staticColor:``},argTypes:{value:{control:{type:`range`,min:0,max:100}},size:{control:`select`,options:[`s`,`m`,`l`,`xl`]},staticColor:{control:`select`,options:[``,`white`,`black`]}},render:({value:e,size:t,staticColor:n})=>{let i=document.createElement(`div`);return i.style.cssText=`padding:var(--swc-spacing-500, 32px);width:320px;background:${n===`white`?`#333`:`transparent`}`,i.append(r(`<div role="progressbar" aria-valuenow="${e}" aria-valuemin="0" aria-valuemax="100" aria-label="Uploading" data-size="${t}"${n?` data-static-color="${n}"`:``} style="--progress-bar-value:${e}%"><span class="label">Uploading</span><span class="value">${e}%</span><div class="track"><div class="fill"></div></div></div>`)),i}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  name: 'Override: marquee timer',
  args: {
    value: 40,
    rtl: false
  },
  argTypes: {
    value: {
      control: {
        type: 'range',
        min: 0,
        max: 100
      }
    }
  },
  render: ({
    value,
    rtl
  }) => {
    const stage = document.createElement('div');
    stage.dir = rtl ? 'rtl' : 'ltr';
    stage.style.cssText = 'padding:var(--swc-spacing-500, 32px);background:#111;border-radius:16px;width:280px';
    stage.append(mount(\`<div role="progressbar" aria-hidden="true" data-size="s" data-treatment="marquee-timer" style="--progress-bar-value:\${value}%"><div class="track"><div class="fill"></div></div></div>\`));
    return stage;
  },
  parameters: {
    docs: {
      description: {
        story: "The router marquee's tab timer: 4px, Adobe red, no track. The fill slides with transform rather than growing, so it never redoes layout. Spectrum's own fill grows its width. The 5-second run belongs to the marquee block."
      }
    }
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  name: "Spectrum's own",
  args: {
    value: 40,
    size: 'm',
    staticColor: ''
  },
  argTypes: {
    value: {
      control: {
        type: 'range',
        min: 0,
        max: 100
      }
    },
    size: {
      control: 'select',
      options: ['s', 'm', 'l', 'xl']
    },
    staticColor: {
      control: 'select',
      options: ['', 'white', 'black']
    }
  },
  render: ({
    value,
    size,
    staticColor
  }) => {
    const stage = document.createElement('div');
    stage.style.cssText = \`padding:var(--swc-spacing-500, 32px);width:320px;background:\${staticColor === 'white' ? '#333' : 'transparent'}\`;
    stage.append(mount(\`<div role="progressbar" aria-valuenow="\${value}" aria-valuemin="0" aria-valuemax="100" aria-label="Uploading" data-size="\${size}"\${staticColor ? \` data-static-color="\${staticColor}"\` : ''} style="--progress-bar-value:\${value}%"><span class="label">Uploading</span><span class="value">\${value}%</span><div class="track"><div class="fill"></div></div></div>\`));
    return stage;
  }
}`,...o.parameters?.docs?.source}}},s=[`MarqueeTimer`,`SpectrumDefault`]})))()}c();export{a as MarqueeTimer,o as SpectrumDefault,s as __namedExportsOrder,i as default};
import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import{c as t,t as n}from"./lit-xqJy_bct.js";function r({axis:e,value:n,nodeId:r,variant:o,decisions:s}){let c=i+r.replace(`:`,`-`)+`.png`;return t`
    <figure class="design-only">
      <img class="design-only__shot" src=${c} alt=${o} @error=${e=>{e.target.replaceWith(Object.assign(document.createElement(`div`),{className:`design-only__missing`,textContent:`No render on disk for `+r+`. Fetch it: npm run goldens:variants -- --slug=spectrum:avatar`}))}}>
      <figcaption>
        <b>${e}: ${n}</b> — in the design file; no prop in the contract binds it, so no story can ask <code>${a}</code> for it.
        ${s.length?t`<br>See ${s.map(e=>t`<code>${e}</code> `)}in the contract.`:``}
        <br><small>${o} · node ${r}</small>
      </figcaption>
    </figure>
    <style>
      .design-only { margin: 0; display: inline-flex; flex-direction: column; gap: 10px; max-width: 520px; font: 13px/1.5 system-ui, sans-serif; }
      .design-only__shot { display: block; max-width: 100%; zoom: .5; image-rendering: auto; border: 1px dashed #c8c8c8; border-radius: var(--swc-corner-radius-500, 8px); padding: var(--swc-spacing-200, 12px); background:
        repeating-conic-gradient(#f4f4f4 0 25%, #fff 0 50%) 0 0 / 24px 24px; }
      .design-only__missing { padding: var(--swc-spacing-200, 12px); border: 1px dashed #c8641e; border-radius: var(--swc-corner-radius-500, 8px); color: #c8641e; font-family: ui-monospace, monospace; font-size: 12px; }
      .design-only figcaption { color: #444; }
      .design-only code { font-size: 12px; }
    </style>`}var i,a,o,s,c,l,u,d;function f(){return(f=e((()=>{n(),i=`/figma-goldens/spectrum:avatar/`,a=`@adobe/spectrum-wc/components/avatar`,o={title:`Spectrum/Avatar (design only)`,parameters:{figma:{fileKey:`xHBWBBIe2eo5vwoCeNrC4Q`,slug:`spectrum:avatar`,selector:`.design-only__shot`},controls:{disable:!0}}},s={name:`Style: User image`,parameters:{figma:{nodeId:`9190:595`}},render:()=>r({axis:`Style`,value:`User image`,nodeId:`9190:595`,variant:`Size=500 (40x40), State=Default, Style=User image`,decisions:[`a-style-axis`]})},c={name:`Style: Gradient image`,parameters:{figma:{nodeId:`9190:754`}},render:()=>r({axis:`Style`,value:`Gradient image`,nodeId:`9190:754`,variant:`Size=500 (40x40), State=Default, Style=Gradient image`,decisions:[`a-style-axis`]})},l={name:`Style: Initials`,parameters:{figma:{nodeId:`9190:758`}},render:()=>r({axis:`Style`,value:`Initials`,nodeId:`9190:758`,variant:`Size=500 (40x40), State=Default, Style=Initials`,decisions:[`a-style-axis`]})},u={name:`Style: Guest`,parameters:{figma:{nodeId:`9190:763`}},render:()=>r({axis:`Style`,value:`Guest`,nodeId:`9190:763`,variant:`Size=500 (40x40), State=Default, Style=Guest`,decisions:[`a-style-axis`]})},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  name: "Style: User image",
  parameters: {
    figma: {
      nodeId: "9190:595"
    }
  },
  render: () => designOnly({
    "axis": "Style",
    "value": "User image",
    "nodeId": "9190:595",
    "variant": "Size=500 (40x40), State=Default, Style=User image",
    "decisions": ["a-style-axis"]
  })
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: "Style: Gradient image",
  parameters: {
    figma: {
      nodeId: "9190:754"
    }
  },
  render: () => designOnly({
    "axis": "Style",
    "value": "Gradient image",
    "nodeId": "9190:754",
    "variant": "Size=500 (40x40), State=Default, Style=Gradient image",
    "decisions": ["a-style-axis"]
  })
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  name: "Style: Initials",
  parameters: {
    figma: {
      nodeId: "9190:758"
    }
  },
  render: () => designOnly({
    "axis": "Style",
    "value": "Initials",
    "nodeId": "9190:758",
    "variant": "Size=500 (40x40), State=Default, Style=Initials",
    "decisions": ["a-style-axis"]
  })
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  name: "Style: Guest",
  parameters: {
    figma: {
      nodeId: "9190:763"
    }
  },
  render: () => designOnly({
    "axis": "Style",
    "value": "Guest",
    "nodeId": "9190:763",
    "variant": "Size=500 (40x40), State=Default, Style=Guest",
    "decisions": ["a-style-axis"]
  })
}`,...u.parameters?.docs?.source}}},d=[`StyleUserImage`,`StyleGradientImage`,`StyleInitials`,`StyleGuest`]})))()}f();export{c as StyleGradientImage,u as StyleGuest,l as StyleInitials,s as StyleUserImage,d as __namedExportsOrder,o as default};
import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import{c as t,t as n}from"./lit-xqJy_bct.js";function r({axis:e,value:n,nodeId:r,variant:o,decisions:s}){let c=i+r.replace(`:`,`-`)+`.png`;return t`
    <figure class="design-only">
      <img class="design-only__shot" src=${c} alt=${o} @error=${e=>{e.target.replaceWith(Object.assign(document.createElement(`div`),{className:`design-only__missing`,textContent:`No render on disk for `+r+`. Fetch it: npm run goldens:variants -- --slug=spectrum:button`}))}}>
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
    </style>`}var i,a,o,s,c,l;function u(){return(u=e((()=>{n(),i=`/figma-goldens/spectrum:button/`,a=`@adobe/spectrum-wc/components/button`,o={title:`Spectrum/Button (design only)`,parameters:{figma:{fileKey:`xHBWBBIe2eo5vwoCeNrC4Q`,slug:`spectrum:button`,selector:`.design-only__shot`},controls:{disable:!0}}},s={name:`Show label: False`,parameters:{figma:{nodeId:`9308:55592`}},render:()=>r({axis:`Show label`,value:`False`,nodeId:`9308:55592`,variant:`Size=Medium, Variant=Primary, State=Default, Style=Fill, Pending=False, Show label=False`,decisions:[]})},c={name:`Show label: True`,parameters:{figma:{nodeId:`9308:53917`}},render:()=>r({axis:`Show label`,value:`True`,nodeId:`9308:53917`,variant:`Size=Medium, Variant=Primary, State=Default, Style=Fill, Pending=False, Show label=True`,decisions:[]})},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  name: "Show label: False",
  parameters: {
    figma: {
      nodeId: "9308:55592"
    }
  },
  render: () => designOnly({
    "axis": "Show label",
    "value": "False",
    "nodeId": "9308:55592",
    "variant": "Size=Medium, Variant=Primary, State=Default, Style=Fill, Pending=False, Show label=False",
    "decisions": []
  })
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: "Show label: True",
  parameters: {
    figma: {
      nodeId: "9308:53917"
    }
  },
  render: () => designOnly({
    "axis": "Show label",
    "value": "True",
    "nodeId": "9308:53917",
    "variant": "Size=Medium, Variant=Primary, State=Default, Style=Fill, Pending=False, Show label=True",
    "decisions": []
  })
}`,...c.parameters?.docs?.source}}},l=[`ShowLabelFalse`,`ShowLabelTrue`]})))()}u();export{s as ShowLabelFalse,c as ShowLabelTrue,l as __namedExportsOrder,o as default};
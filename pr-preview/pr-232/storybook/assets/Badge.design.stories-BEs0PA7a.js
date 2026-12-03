import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import{c as t,t as n}from"./lit-xqJy_bct.js";function r({axis:e,value:n,nodeId:r,variant:o,decisions:s}){let c=i+r.replace(`:`,`-`)+`.png`;return t`
    <figure class="design-only">
      <img class="design-only__shot" src=${c} alt=${o} @error=${e=>{e.target.replaceWith(Object.assign(document.createElement(`div`),{className:`design-only__missing`,textContent:`No render on disk for `+r+`. Fetch it: npm run goldens:variants -- --slug=spectrum:badge`}))}}>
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
    </style>`}var i,a,o,s,c,l,u,d,f,p,m,h,g,_,v,y,b,x,S,C,w,T,E,D,O;function k(){return(k=e((()=>{n(),i=`/figma-goldens/spectrum:badge/`,a=`@adobe/spectrum-wc/components/badge`,o={title:`Spectrum/Badge (design only)`,parameters:{figma:{fileKey:`xHBWBBIe2eo5vwoCeNrC4Q`,slug:`spectrum:badge`,selector:`.design-only__shot`},controls:{disable:!0}}},s={name:`Color: Blue`,parameters:{figma:{nodeId:`9225:2380`}},render:()=>r({axis:`Color`,value:`Blue`,nodeId:`9225:2380`,variant:`Size=Small, Status=--, Color=Blue, Style=Bold fill, Show label=True`,decisions:[]})},c={name:`Color: Brown`,parameters:{figma:{nodeId:`9225:2422`}},render:()=>r({axis:`Color`,value:`Brown`,nodeId:`9225:2422`,variant:`Size=Small, Status=--, Color=Brown, Style=Bold fill, Show label=True`,decisions:[]})},l={name:`Color: Celery`,parameters:{figma:{nodeId:`9225:2356`}},render:()=>r({axis:`Color`,value:`Celery`,nodeId:`9225:2356`,variant:`Size=Small, Status=--, Color=Celery, Style=Bold fill, Show label=True`,decisions:[]})},u={name:`Color: Chartreuse`,parameters:{figma:{nodeId:`9225:2350`}},render:()=>r({axis:`Color`,value:`Chartreuse`,nodeId:`9225:2350`,variant:`Size=Small, Status=--, Color=Chartreuse, Style=Bold fill, Show label=True`,decisions:[]})},d={name:`Color: Cinnamon`,parameters:{figma:{nodeId:`9225:2428`}},render:()=>r({axis:`Color`,value:`Cinnamon`,nodeId:`9225:2428`,variant:`Size=Small, Status=--, Color=Cinnamon, Style=Bold fill, Show label=True`,decisions:[]})},f={name:`Color: Cyan`,parameters:{figma:{nodeId:`9225:2374`}},render:()=>r({axis:`Color`,value:`Cyan`,nodeId:`9225:2374`,variant:`Size=Small, Status=--, Color=Cyan, Style=Bold fill, Show label=True`,decisions:[]})},p={name:`Color: Fuchsia`,parameters:{figma:{nodeId:`9225:2398`}},render:()=>r({axis:`Color`,value:`Fuchsia`,nodeId:`9225:2398`,variant:`Size=Small, Status=--, Color=Fuchsia, Style=Bold fill, Show label=True`,decisions:[]})},m={name:`Color: Gray`,parameters:{figma:{nodeId:`9225:2326`}},render:()=>r({axis:`Color`,value:`Gray`,nodeId:`9225:2326`,variant:`Size=Small, Status=--, Color=Gray, Style=Bold fill, Show label=True`,decisions:[]})},h={name:`Color: Green`,parameters:{figma:{nodeId:`9225:2362`}},render:()=>r({axis:`Color`,value:`Green`,nodeId:`9225:2362`,variant:`Size=Small, Status=--, Color=Green, Style=Bold fill, Show label=True`,decisions:[]})},g={name:`Color: Indigo`,parameters:{figma:{nodeId:`9225:2386`}},render:()=>r({axis:`Color`,value:`Indigo`,nodeId:`9225:2386`,variant:`Size=Small, Status=--, Color=Indigo, Style=Bold fill, Show label=True`,decisions:[]})},_={name:`Color: Magenta`,parameters:{figma:{nodeId:`9225:2404`}},render:()=>r({axis:`Color`,value:`Magenta`,nodeId:`9225:2404`,variant:`Size=Small, Status=--, Color=Magenta, Style=Bold fill, Show label=True`,decisions:[]})},v={name:`Color: Orange`,parameters:{figma:{nodeId:`9225:2338`}},render:()=>r({axis:`Color`,value:`Orange`,nodeId:`9225:2338`,variant:`Size=Small, Status=--, Color=Orange, Style=Bold fill, Show label=True`,decisions:[]})},y={name:`Color: Pink`,parameters:{figma:{nodeId:`9225:2410`}},render:()=>r({axis:`Color`,value:`Pink`,nodeId:`9225:2410`,variant:`Size=Small, Status=--, Color=Pink, Style=Bold fill, Show label=True`,decisions:[]})},b={name:`Color: Purple`,parameters:{figma:{nodeId:`9225:2392`}},render:()=>r({axis:`Color`,value:`Purple`,nodeId:`9225:2392`,variant:`Size=Small, Status=--, Color=Purple, Style=Bold fill, Show label=True`,decisions:[]})},x={name:`Color: Red`,parameters:{figma:{nodeId:`9225:2332`}},render:()=>r({axis:`Color`,value:`Red`,nodeId:`9225:2332`,variant:`Size=Small, Status=--, Color=Red, Style=Bold fill, Show label=True`,decisions:[]})},S={name:`Color: Seafoam`,parameters:{figma:{nodeId:`9225:2368`}},render:()=>r({axis:`Color`,value:`Seafoam`,nodeId:`9225:2368`,variant:`Size=Small, Status=--, Color=Seafoam, Style=Bold fill, Show label=True`,decisions:[]})},C={name:`Color: Silver`,parameters:{figma:{nodeId:`9225:2434`}},render:()=>r({axis:`Color`,value:`Silver`,nodeId:`9225:2434`,variant:`Size=Small, Status=--, Color=Silver, Style=Bold fill, Show label=True`,decisions:[]})},w={name:`Color: Turquoise`,parameters:{figma:{nodeId:`9225:2416`}},render:()=>r({axis:`Color`,value:`Turquoise`,nodeId:`9225:2416`,variant:`Size=Small, Status=--, Color=Turquoise, Style=Bold fill, Show label=True`,decisions:[]})},T={name:`Color: Yellow`,parameters:{figma:{nodeId:`9225:2344`}},render:()=>r({axis:`Color`,value:`Yellow`,nodeId:`9225:2344`,variant:`Size=Small, Status=--, Color=Yellow, Style=Bold fill, Show label=True`,decisions:[]})},E={name:`Show label: True`,parameters:{figma:{nodeId:`9225:2320`}},render:()=>r({axis:`Show label`,value:`True`,nodeId:`9225:2320`,variant:`Size=Small, Status=Neutral, Color=--, Style=Bold fill, Show label=True`,decisions:[]})},D={name:`Show label: False`,parameters:{figma:{nodeId:`9225:2654`}},render:()=>r({axis:`Show label`,value:`False`,nodeId:`9225:2654`,variant:`Size=Small, Status=Neutral, Color=--, Style=Bold fill, Show label=False`,decisions:[]})},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  name: "Color: Blue",
  parameters: {
    figma: {
      nodeId: "9225:2380"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Blue",
    "nodeId": "9225:2380",
    "variant": "Size=Small, Status=--, Color=Blue, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: "Color: Brown",
  parameters: {
    figma: {
      nodeId: "9225:2422"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Brown",
    "nodeId": "9225:2422",
    "variant": "Size=Small, Status=--, Color=Brown, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  name: "Color: Celery",
  parameters: {
    figma: {
      nodeId: "9225:2356"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Celery",
    "nodeId": "9225:2356",
    "variant": "Size=Small, Status=--, Color=Celery, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  name: "Color: Chartreuse",
  parameters: {
    figma: {
      nodeId: "9225:2350"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Chartreuse",
    "nodeId": "9225:2350",
    "variant": "Size=Small, Status=--, Color=Chartreuse, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  name: "Color: Cinnamon",
  parameters: {
    figma: {
      nodeId: "9225:2428"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Cinnamon",
    "nodeId": "9225:2428",
    "variant": "Size=Small, Status=--, Color=Cinnamon, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  name: "Color: Cyan",
  parameters: {
    figma: {
      nodeId: "9225:2374"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Cyan",
    "nodeId": "9225:2374",
    "variant": "Size=Small, Status=--, Color=Cyan, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  name: "Color: Fuchsia",
  parameters: {
    figma: {
      nodeId: "9225:2398"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Fuchsia",
    "nodeId": "9225:2398",
    "variant": "Size=Small, Status=--, Color=Fuchsia, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: "Color: Gray",
  parameters: {
    figma: {
      nodeId: "9225:2326"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Gray",
    "nodeId": "9225:2326",
    "variant": "Size=Small, Status=--, Color=Gray, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  name: "Color: Green",
  parameters: {
    figma: {
      nodeId: "9225:2362"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Green",
    "nodeId": "9225:2362",
    "variant": "Size=Small, Status=--, Color=Green, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  name: "Color: Indigo",
  parameters: {
    figma: {
      nodeId: "9225:2386"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Indigo",
    "nodeId": "9225:2386",
    "variant": "Size=Small, Status=--, Color=Indigo, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  name: "Color: Magenta",
  parameters: {
    figma: {
      nodeId: "9225:2404"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Magenta",
    "nodeId": "9225:2404",
    "variant": "Size=Small, Status=--, Color=Magenta, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  name: "Color: Orange",
  parameters: {
    figma: {
      nodeId: "9225:2338"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Orange",
    "nodeId": "9225:2338",
    "variant": "Size=Small, Status=--, Color=Orange, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  name: "Color: Pink",
  parameters: {
    figma: {
      nodeId: "9225:2410"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Pink",
    "nodeId": "9225:2410",
    "variant": "Size=Small, Status=--, Color=Pink, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  name: "Color: Purple",
  parameters: {
    figma: {
      nodeId: "9225:2392"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Purple",
    "nodeId": "9225:2392",
    "variant": "Size=Small, Status=--, Color=Purple, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  name: "Color: Red",
  parameters: {
    figma: {
      nodeId: "9225:2332"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Red",
    "nodeId": "9225:2332",
    "variant": "Size=Small, Status=--, Color=Red, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  name: "Color: Seafoam",
  parameters: {
    figma: {
      nodeId: "9225:2368"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Seafoam",
    "nodeId": "9225:2368",
    "variant": "Size=Small, Status=--, Color=Seafoam, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  name: "Color: Silver",
  parameters: {
    figma: {
      nodeId: "9225:2434"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Silver",
    "nodeId": "9225:2434",
    "variant": "Size=Small, Status=--, Color=Silver, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  name: "Color: Turquoise",
  parameters: {
    figma: {
      nodeId: "9225:2416"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Turquoise",
    "nodeId": "9225:2416",
    "variant": "Size=Small, Status=--, Color=Turquoise, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...w.parameters?.docs?.source}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  name: "Color: Yellow",
  parameters: {
    figma: {
      nodeId: "9225:2344"
    }
  },
  render: () => designOnly({
    "axis": "Color",
    "value": "Yellow",
    "nodeId": "9225:2344",
    "variant": "Size=Small, Status=--, Color=Yellow, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  name: "Show label: True",
  parameters: {
    figma: {
      nodeId: "9225:2320"
    }
  },
  render: () => designOnly({
    "axis": "Show label",
    "value": "True",
    "nodeId": "9225:2320",
    "variant": "Size=Small, Status=Neutral, Color=--, Style=Bold fill, Show label=True",
    "decisions": []
  })
}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  name: "Show label: False",
  parameters: {
    figma: {
      nodeId: "9225:2654"
    }
  },
  render: () => designOnly({
    "axis": "Show label",
    "value": "False",
    "nodeId": "9225:2654",
    "variant": "Size=Small, Status=Neutral, Color=--, Style=Bold fill, Show label=False",
    "decisions": []
  })
}`,...D.parameters?.docs?.source}}},O=[`ColorBlue`,`ColorBrown`,`ColorCelery`,`ColorChartreuse`,`ColorCinnamon`,`ColorCyan`,`ColorFuchsia`,`ColorGray`,`ColorGreen`,`ColorIndigo`,`ColorMagenta`,`ColorOrange`,`ColorPink`,`ColorPurple`,`ColorRed`,`ColorSeafoam`,`ColorSilver`,`ColorTurquoise`,`ColorYellow`,`ShowLabelTrue`,`ShowLabelFalse`]})))()}k();export{s as ColorBlue,c as ColorBrown,l as ColorCelery,u as ColorChartreuse,d as ColorCinnamon,f as ColorCyan,p as ColorFuchsia,m as ColorGray,h as ColorGreen,g as ColorIndigo,_ as ColorMagenta,v as ColorOrange,y as ColorPink,b as ColorPurple,x as ColorRed,S as ColorSeafoam,C as ColorSilver,w as ColorTurquoise,T as ColorYellow,D as ShowLabelFalse,E as ShowLabelTrue,O as __namedExportsOrder,o as default};
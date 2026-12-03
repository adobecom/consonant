import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import{c as t,t as n}from"./lit-xqJy_bct.js";import{D as r,a as i,b as a,d as o,g as s,l as c,m as l,n as u,r as d,s as f,w as p,x as m}from"./spectrum-DGJjU6HP.js";import{n as h,t as g}from"./mixins-BOcMmGEm.js";import{n as _,t as v}from"./slot-attribute-propagation-controller-CgMTPxzL.js";var y;function b(){return(b=e((()=>{m(),y=r`:host{display:flex}*{box-sizing:border-box}.swc-ButtonGroup{--_swc-button-group-gap: var(--swc-button-group-gap, 12px);display:flex;flex-direction:row;flex-wrap:wrap;gap:var(--_swc-button-group-gap);justify-content:var(--swc-button-group-justify-content, normal);inline-size:100%}:host([size=\"s\"]){--swc-button-group-gap: 8px}:host([orientation=\"vertical\"]) .swc-ButtonGroup{flex-direction:column}:host([align=\"center\"]){--swc-button-group-justify-content: center}:host([align=\"end\"]){--swc-button-group-justify-content: flex-end}:host([orientation=\"vertical\"][align=\"center\"]) .swc-ButtonGroup{align-items:center;justify-content:normal}:host([orientation=\"vertical\"][align=\"end\"]) .swc-ButtonGroup{align-items:flex-end;justify-content:normal}`})))()}var x,S,C;function w(){return(w=e((()=>{x=[`s`,`m`,`l`,`xl`],S=[`horizontal`,`vertical`],C=[`start`,`center`,`end`]})))()}var T,E;function D(){return(D=e((()=>{_(),w(),l(),u(),g(),c(),E=class extends h(d,{validSizes:x}){constructor(...e){super(...e),this.orientation=`horizontal`,this.disabled=!1,this.align=`start`,this.individuallyDisabled=new WeakSet,this._sizePropagation=new v(this,{attribute:`size`,getValue:()=>this.size})}firstUpdated(e){super.firstUpdated(e),this.setAttribute(`role`,`group`)}update(e){let t=this.constructor;o(this,{prop:`orientation`,value:this.orientation,valid:t.ORIENTATIONS,url:`https://spectrum-web-components.adobe.com/?path=/docs/components-button-group--docs`}),o(this,{prop:`align`,value:this.align,valid:t.ALIGNMENTS,url:`https://spectrum-web-components.adobe.com/?path=/docs/components-button-group--docs`}),super.update(e)}updated(e){if(super.updated(e),e.has(`disabled`)){let t=e.get(`disabled`);(this.disabled||t)&&this.propagateDisabledToChildren()}}handleSlotchange(){this._sizePropagation.propagate(),this.disabled&&this.propagateDisabledToChildren()}propagateDisabledToChildren(){for(let e of this.buttons)this.disabled?(e.disabled&&this.individuallyDisabled.add(e),e.disabled=!0):e.disabled=this.individuallyDisabled.has(e);this.disabled||(this.individuallyDisabled=new WeakSet)}},T=E,T.ORIENTATIONS=S,T.ALIGNMENTS=C,f([a({type:String,reflect:!0})],E.prototype,`orientation`,void 0),f([a({type:Boolean,reflect:!0})],E.prototype,`disabled`,void 0),f([a({type:String,reflect:!0})],E.prototype,`align`,void 0),f([s({flatten:!0})],E.prototype,`buttons`,void 0)})))()}function O(){return(O=e((()=>{w(),D()})))()}var k;function A(){return(A=e((()=>{b(),m(),O(),k=class extends E{static get styles(){return[y]}render(){return p`
      <div class="swc-ButtonGroup">
        <slot @slotchange=${this.handleSlotchange}></slot>
      </div>
    `}}})))()}function j(){return(j=e((()=>{A(),u(),i(`swc-button-group`,k)})))()}function M(e={}){let t={...F,...e},n=document.createElement(N);for(let e of P){let r=t[e.name];if(r!=null&&r!==``){if(e.kind===`prop`){let t=e.type===`boolean`?r===!0||r===`true`:r;try{n[e.prop]=t}catch{t!==!1&&n.setAttribute(e.prop.replace(/[A-Z]/g,e=>`-`+e.toLowerCase()),t===!0?``:String(t))}}else e.kind===`text`&&n.append(document.createTextNode(String(r)))}}return n}var N,P,F,I,L,R,z,B,V,H,U,W,G,K,q,J,Y,X;function Z(){return(Z=e((()=>{n(),j(),N=`swc-button-group`,P=[{name:`size`,kind:`prop`,prop:`size`,type:`enum`},{name:`orientation`,kind:`prop`,prop:`orientation`,type:`enum`},{name:`disabled`,kind:`prop`,prop:`disabled`,type:`boolean`},{name:`align`,kind:`prop`,prop:`align`,type:`enum`},{name:`default`,kind:`text`,type:`string`}],F={size:`m`,disabled:!1},I=e=>e.globals?.theme===`dark`?`dark`:`light`,L={title:`Spectrum/ButtonGroup`,component:N,render:e=>M(e),args:F,argTypes:{ground:{control:`select`,options:[`canvas`,`layer`],description:`What the component sits on: the application canvas, or one layer up.`},size:{control:`select`,options:[`s`,`m`,`l`,`xl`],description:`The size of the button group. Propagated to all slotted button children.`},orientation:{control:`select`,options:[`horizontal`,`vertical`],description:"The layout direction of the button group. Note: this property does NOT set `aria-orientation` on the host because `aria-orientation` is only meaningful for roles that manage arrow-key navigation (e.g. `toolbar`, `listbox`). Since button-group uses sequential Tab navigation (not roving tabindex), the attribute would be invalid."},disabled:{control:`boolean`,description:"Whether all buttons in the group are disabled. When `true`, forces every slotted button child to `disabled`. When `false`, children retain their individual disabled state — a button slotted with `disabled` remains disabled even when the group is enabled."},align:{control:`select`,options:[`start`,`center`,`end`],description:`The alignment of buttons within the group along the main axis.`},default:{control:`text`,description:"One or more `swc-button` elements."}},parameters:{figma:{fileKey:``,slug:`spectrum:button-group`,selector:N}},decorators:[(e,n)=>t`<div class="swc-root swc-theme swc-theme--${I(n)} swc-theme--sizeM" style="display:inline-block; padding:var(--swc-spacing-300, 16px); background: var(${n.args?.ground===`layer`?`--swc-gray-100`:`--swc-gray-25`})">${e()}</div>`]},R={name:`Default`,args:{}},z={name:`size: s`,args:{size:`s`}},B={name:`size: m`,args:{size:`m`}},V={name:`size: l`,args:{size:`l`}},H={name:`size: xl`,args:{size:`xl`}},U={name:`orientation: horizontal`,args:{orientation:`horizontal`}},W={name:`orientation: vertical`,args:{orientation:`vertical`}},G={name:`disabled on`,args:{disabled:!0}},K={name:`disabled off`,args:{disabled:!1}},q={name:`align: start`,args:{align:`start`}},J={name:`align: center`,args:{align:`center`}},Y={name:`align: end`,args:{align:`end`}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  name: "Default",
  args: {}
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  name: "size: s",
  args: {
    "size": "s"
  }
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  name: "size: m",
  args: {
    "size": "m"
  }
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  name: "size: l",
  args: {
    "size": "l"
  }
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  name: "size: xl",
  args: {
    "size": "xl"
  }
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  name: "orientation: horizontal",
  args: {
    "orientation": "horizontal"
  }
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  name: "orientation: vertical",
  args: {
    "orientation": "vertical"
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  name: "disabled on",
  args: {
    "disabled": true
  }
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  name: "disabled off",
  args: {
    "disabled": false
  }
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  name: "align: start",
  args: {
    "align": "start"
  }
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  name: "align: center",
  args: {
    "align": "center"
  }
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  name: "align: end",
  args: {
    "align": "end"
  }
}`,...Y.parameters?.docs?.source}}},X=[`Default`,`SizeS`,`SizeM`,`SizeL`,`SizeXl`,`OrientationHorizontal`,`OrientationVertical`,`DisabledOn`,`DisabledOff`,`AlignStart`,`AlignCenter`,`AlignEnd`]})))()}Z();export{J as AlignCenter,Y as AlignEnd,q as AlignStart,R as Default,K as DisabledOff,G as DisabledOn,U as OrientationHorizontal,W as OrientationVertical,V as SizeL,B as SizeM,z as SizeS,H as SizeXl,X as __namedExportsOrder,L as default};
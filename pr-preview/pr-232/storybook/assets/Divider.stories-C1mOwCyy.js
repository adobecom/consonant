import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import{c as t,t as n}from"./lit-xqJy_bct.js";import{D as r,a as i,b as a,d as o,l as s,m as c,n as l,r as u,s as d,w as f,x as p}from"./spectrum-DGJjU6HP.js";import{d as m,f as h,n as g,t as _}from"./mixins-BOcMmGEm.js";function v(e){return typeof e==`string`?e.charAt(0).toUpperCase()+e.slice(1):``}var y;function b(){return(b=e((()=>{p(),y=r`:host{display:block}*{box-sizing:border-box}.swc-Divider{--_swc-divider-thickness: var(--swc-divider-thickness, 2px);inline-size:100%;block-size:var(--_swc-divider-thickness);background-color:var(--swc-divider-background-color, var(--swc-gray-200));border-radius:var(--_swc-divider-thickness)}:host([size=\"s\"]){--swc-divider-thickness: 1px}:host([size=\"l\"]){--swc-divider-thickness: 4px;--swc-divider-background-color: var(--swc-gray-800)}.swc-Divider:not(.swc-Divider--vertical){min-inline-size:min(100%,200px)}:host([vertical]){align-self:stretch}.swc-Divider--vertical{inline-size:var(--_swc-divider-thickness);block-size:100%;min-block-size:min(100%,200px)}.swc-Divider--staticWhite{--swc-divider-background-color: rgba(255, 255, 255, .16)}.swc-Divider--staticWhite:where(.swc-Divider--sizeL){--swc-divider-background-color: rgba(255, 255, 255, .8)}.swc-Divider--staticBlack{--swc-divider-background-color: rgba(0, 0, 0, .12)}.swc-Divider--staticBlack:where(.swc-Divider--sizeL){--swc-divider-background-color: rgba(0, 0, 0, .8)}@media(forced-colors:active){.swc-Divider{--swc-divider-background-color: CanvasText}}`})))()}var x,S;function C(){return(C=e((()=>{x=[`s`,`m`,`l`],S=[`white`,`black`]})))()}var w,T;function E(){return(E=e((()=>{C(),c(),l(),_(),s(),T=class extends g(u,{validSizes:x}){constructor(...e){super(...e),this.vertical=!1}update(e){if(this.staticColor!==void 0){let e=this.constructor;o(this,{prop:`static-color`,value:this.staticColor,valid:e.STATIC_COLORS,url:`https://spectrum-web-components.adobe.com/?path=/docs/components-divider--docs`})}super.update(e)}firstUpdated(e){super.firstUpdated(e),this.setAttribute(`role`,`separator`)}updated(e){super.updated(e),e.has(`vertical`)&&(this.vertical?this.setAttribute(`aria-orientation`,`vertical`):this.removeAttribute(`aria-orientation`))}},w=T,w.STATIC_COLORS=S,d([a({type:Boolean,reflect:!0})],T.prototype,`vertical`,void 0),d([a({type:String,reflect:!0,attribute:`static-color`})],T.prototype,`staticColor`,void 0)})))()}function D(){return(D=e((()=>{C(),E()})))()}var O;function k(){return(k=e((()=>{b(),p(),m(),s(),D(),O=class extends T{static get styles(){return[y]}render(){return f`
      <div
        class=${h({"swc-Divider":!0,[`swc-Divider--size${this.size?.toUpperCase()}`]:this.size!=null,[`swc-Divider--static${v(this.staticColor)}`]:this.staticColor!=null,"swc-Divider--vertical":this.vertical})}
      ></div>
    `}}})))()}function A(){return(A=e((()=>{k(),l(),i(`swc-divider`,O)})))()}function j(e={}){let t={...P,...e},n=document.createElement(M);for(let e of N){let r=t[e.name];if(r!=null&&r!==``){if(e.kind===`prop`){let t=e.type===`boolean`?r===!0||r===`true`:r;try{n[e.prop]=t}catch{t!==!1&&n.setAttribute(e.prop.replace(/[A-Z]/g,e=>`-`+e.toLowerCase()),t===!0?``:String(t))}}else e.kind===`text`&&n.append(document.createTextNode(String(r)))}}return n}var M,N,P,F,I,L,R,z,B,V,H,U,W,G;function K(){return(K=e((()=>{n(),A(),M=`swc-divider`,N=[{name:`size`,kind:`prop`,prop:`size`,type:`enum`},{name:`vertical`,kind:`prop`,prop:`vertical`,type:`boolean`},{name:`staticColor`,kind:`prop`,prop:`staticColor`,type:`enum`}],P={size:`m`,vertical:!1},F=e=>e.globals?.theme===`dark`?`dark`:`light`,I={title:`Spectrum/Divider`,component:M,render:e=>j(e),args:P,argTypes:{ground:{control:`select`,options:[`canvas`,`layer`],description:`What the component sits on: the application canvas, or one layer up.`},size:{control:`select`,options:[`s`,`m`,`l`],description:`The size of the divider.`},vertical:{control:`boolean`,description:`Whether the divider is vertical. If false, the divider is horizontal. The default is false.`},staticColor:{control:`select`,options:[`white`,`black`],description:`The static color variant to use for the divider.`}},parameters:{figma:{fileKey:``,slug:`spectrum:divider`,selector:M}},decorators:[(e,n)=>t`<div class="swc-root swc-theme swc-theme--${F(n)} swc-theme--sizeM" style="display:inline-block; padding:var(--swc-spacing-300, 16px); background: var(${n.args?.ground===`layer`?`--swc-gray-100`:`--swc-gray-25`})">${e()}</div>`]},L={name:`Default`,args:{}},R={name:`size: s`,args:{size:`s`}},z={name:`size: m`,args:{size:`m`}},B={name:`size: l`,args:{size:`l`}},V={name:`vertical on`,args:{vertical:!0}},H={name:`vertical off`,args:{vertical:!1}},U={name:`staticColor: white`,args:{staticColor:`white`}},W={name:`staticColor: black`,args:{staticColor:`black`}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  name: "Default",
  args: {}
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  name: "size: s",
  args: {
    "size": "s"
  }
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  name: "size: m",
  args: {
    "size": "m"
  }
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  name: "size: l",
  args: {
    "size": "l"
  }
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  name: "vertical on",
  args: {
    "vertical": true
  }
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  name: "vertical off",
  args: {
    "vertical": false
  }
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  name: "staticColor: white",
  args: {
    "staticColor": "white"
  }
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  name: "staticColor: black",
  args: {
    "staticColor": "black"
  }
}`,...W.parameters?.docs?.source}}},G=[`Default`,`SizeS`,`SizeM`,`SizeL`,`VerticalOn`,`VerticalOff`,`StaticcolorWhite`,`StaticcolorBlack`]})))()}K();export{L as Default,B as SizeL,z as SizeM,R as SizeS,W as StaticcolorBlack,U as StaticcolorWhite,H as VerticalOff,V as VerticalOn,G as __namedExportsOrder,I as default};
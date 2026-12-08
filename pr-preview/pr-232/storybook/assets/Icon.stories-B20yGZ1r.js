import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import{c as t,t as n}from"./lit-xqJy_bct.js";import"./spectrum-CoR3mpg0.js";import{n as r,r as i,t as a}from"./spectrum-icons-WKD4HQ9w.js";function o(e,t){let n=r.entries[e];if(!n)return null;let i=document.createElement(`template`);i.innerHTML=n.svg.trim();let a=i.content.firstElementChild;return a?(t&&a.setAttribute(`slot`,t),a):null}function s(e={}){let t={...d,...e},n=document.createElement(c);for(let e of u){let r=t[e.name];if(r!=null&&r!==``){if(e.kind===`prop`){let t=e.type===`boolean`?r===!0||r===`true`:r;try{n[e.prop]=t}catch{t!==!1&&n.setAttribute(e.prop.replace(/[A-Z]/g,e=>`-`+e.toLowerCase()),t===!0?``:String(t))}}else if(e.kind===`text`)n.append(document.createTextNode(String(r)));else if(e.kind===`icon`){let t=o(String(r),e.slot??null);t&&n.append(t)}}}return n}var c,l,u,d,f,p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{n(),i(),a(),c=`swc-icon`,l=[``,...Object.keys(r.entries)],u=[{name:`size`,kind:`prop`,prop:`size`,type:`enum`},{name:`accessibleLabel`,kind:`prop`,prop:`accessibleLabel`,type:`string`},{name:`glyph`,kind:`icon`,type:`string`}],d={size:`m`,glyph:`add-circle`},f=e=>e.globals?.theme===`dark`?`dark`:`light`,p={title:`Spectrum/Icon`,component:c,render:e=>s(e),args:d,argTypes:{ground:{control:`select`,options:[`canvas`,`layer`],description:`What the component sits on: the application canvas, or one layer up.`},size:{control:`select`,options:[`xs`,`s`,`m`,`l`,`xl`],description:`Five rungs, one more than the other components: the icon adds xs.`},accessibleLabel:{control:`text`,description:`When empty the host is marked aria-hidden and the glyph is decorative; when set the host is exposed as an image with that label.`},glyph:{control:`select`,options:l,description:`The glyph itself. Spectrum ships these as a separate package; the manifest is built from it, not authored.`}},parameters:{figma:{fileKey:`xHBWBBIe2eo5vwoCeNrC4Q`,slug:`spectrum:icon`,selector:c}},decorators:[(e,n)=>t`<div class="swc-root swc-theme swc-theme--${f(n)} swc-theme--sizeM" style="display:inline-block; padding:var(--swc-spacing-300, 16px); background: var(${n.args?.ground===`layer`?`--swc-gray-100`:`--swc-gray-25`})">${e()}</div>`]},m={name:`Default`,args:{}},h={name:`size: xs`,args:{size:`xs`}},g={name:`size: s`,args:{size:`s`}},_={name:`size: m`,args:{size:`m`}},v={name:`size: l`,args:{size:`l`}},y={name:`size: xl`,args:{size:`xl`}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  name: "Default",
  args: {}
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  name: "size: xs",
  args: {
    "size": "xs"
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  name: "size: s",
  args: {
    "size": "s"
  }
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  name: "size: m",
  args: {
    "size": "m"
  }
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  name: "size: l",
  args: {
    "size": "l"
  }
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  name: "size: xl",
  args: {
    "size": "xl"
  }
}`,...y.parameters?.docs?.source}}},b=[`Default`,`SizeXs`,`SizeS`,`SizeM`,`SizeL`,`SizeXl`]})))()}x();export{m as Default,v as SizeL,_ as SizeM,g as SizeS,y as SizeXl,h as SizeXs,b as __namedExportsOrder,p as default};
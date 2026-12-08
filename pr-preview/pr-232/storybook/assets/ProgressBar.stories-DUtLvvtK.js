import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import{c as t,t as n}from"./lit-xqJy_bct.js";import{D as r,S as i,a,b as o,m as s,n as c,r as l,s as u,w as d,x as f}from"./spectrum-CoR3mpg0.js";import{r as p,t as m}from"./if-defined-NZ4aIySi.js";import{n as h,o as g,s as _,t as v}from"./mixins-D0NOlE8Y.js";var y;function b(){return(b=e((()=>{f(),y=r`:host{display:inline-block;inline-size:100%;min-inline-size:48px;max-inline-size:768px;vertical-align:top}*{box-sizing:border-box}.swc-LinearProgress{--_swc-linear-progress-corner-radius: calc(var(--swc-linear-progress-thickness, var(--swc-progress-bar-thickness-medium)) / 2);display:grid;position:relative;grid-template-areas:\"label value\" \"track track\" \"description description\";grid-template-columns:1fr auto;inline-size:100%}.swc-LinearProgress-label,.swc-LinearProgress-value{margin-block-start:var(--swc-linear-progress-top-to-text, 7px);margin-block-end:4px;font-size:var(--swc-linear-progress-font-size, var(--swc-font-size-100));line-height:1.3;color:var(--swc-linear-progress-text-color, var(--swc-gray-700));text-align:start;word-wrap:break-word;&:lang(ja),&:lang(zh),&:lang(ko){line-height:1.5}}.swc-LinearProgress-label{grid-area:label}.swc-LinearProgress-value{grid-area:value;justify-self:end;margin-inline-start:12px;font-feature-settings:\"tnum\";font-variant-numeric:tabular-nums;word-break:normal}.swc-LinearProgress-track{grid-area:track;inline-size:100%;block-size:var(--swc-linear-progress-thickness, var(--swc-progress-bar-thickness-medium));background:var(--swc-linear-progress-track-color, var(--swc-gray-300));border-radius:var(--_swc-linear-progress-corner-radius);overflow:hidden}.swc-LinearProgress-fill{min-inline-size:3%;block-size:var(--swc-linear-progress-thickness, var(--swc-progress-bar-thickness-medium));background:var(--swc-linear-progress-fill-color, var(--swc-accent-color-900));border:none;border-radius:var(--_swc-linear-progress-corner-radius);transition:inline-size 1s}.swc-LinearProgress-description{grid-area:description;margin-block-start:4px;font-size:var(--swc-linear-progress-font-size, var(--swc-font-size-100));line-height:1.3;color:var(--swc-linear-progress-text-color, var(--swc-gray-700))}:host([size=\"s\"]){--swc-linear-progress-thickness: var(--swc-progress-bar-thickness-small);--swc-linear-progress-font-size: var(--swc-font-size-75);--swc-linear-progress-top-to-text: 4px}:host([size=\"l\"]){--swc-linear-progress-thickness: var(--swc-progress-bar-thickness-large);--swc-linear-progress-font-size: var(--swc-font-size-200);--swc-linear-progress-top-to-text: 10px}:host([size=\"xl\"]){--swc-linear-progress-thickness: var(--swc-progress-bar-thickness-extra-large);--swc-linear-progress-font-size: var(--swc-font-size-300);--swc-linear-progress-top-to-text: 13px}:host([label-position=\"side\"]) .swc-LinearProgress{grid-template-areas:\"label track value\" \"description description description\";grid-template-columns:auto minmax(30%,1fr) auto;align-items:center}:host([label-position=\"side\"]) .swc-LinearProgress-label{grid-area:label;margin-block:0;margin-inline-end:12px}:host([label-position=\"side\"]) .swc-LinearProgress-value{grid-area:value;margin-block:0;margin-inline-start:12px;text-align:end}:host([static-color=\"white\"]) .swc-LinearProgress-track{background:var(--swc-transparent-static-white-300)}:host([static-color=\"white\"]) .swc-LinearProgress-fill{background:var(--swc-transparent-static-white-950)}:host([static-color=\"white\"]) .swc-LinearProgress-label,:host([static-color=\"white\"]) .swc-LinearProgress-value,:host([static-color=\"white\"]) .swc-LinearProgress-description{color:var(--swc-transparent-static-white-1000)}:host([static-color=\"black\"]) .swc-LinearProgress-track{background:var(--swc-transparent-static-black-300)}:host([static-color=\"black\"]) .swc-LinearProgress-fill{background:var(--swc-transparent-static-black-950)}:host([static-color=\"black\"]) .swc-LinearProgress-label,:host([static-color=\"black\"]) .swc-LinearProgress-value,:host([static-color=\"black\"]) .swc-LinearProgress-description{color:var(--swc-transparent-static-black-1000)}@media(prefers-reduced-motion:reduce){.swc-LinearProgress-fill{transition-duration:0ms}}@media(forced-colors:active){.swc-LinearProgress-track{background:ButtonFace;border:1px solid ButtonText;forced-color-adjust:none}.swc-LinearProgress-fill{background:ButtonText}}`})))()}var x;function S(){return(S=e((()=>{f(),x=r`:host([indeterminate]) .swc-LinearProgress-fill{inline-size:100%;min-inline-size:0;transform-origin:left;transition:none;animation:indeterminate-loop-ltr 1s cubic-bezier(.45,0,.4,1) infinite;will-change:transform;&:dir(rtl){animation-name:indeterminate-loop-rtl}}@keyframes indeterminate-loop-ltr{0%{transform:translate(-70%) scaleX(.7)}to{transform:translate(100%) scaleX(.7)}}@keyframes indeterminate-loop-rtl{0%{transform:translate(100%) scaleX(.7)}to{transform:translate(-70%) scaleX(.7)}}@media(prefers-reduced-motion:reduce){:host([indeterminate]) .swc-LinearProgress-fill{animation-duration:15s;animation-timing-function:linear}}`})))()}var C;function w(){return(w=e((()=>{s(),c(),v(),C=class extends _(h(l,{validSizes:g,defaultSize:`m`})){constructor(...e){super(...e),this.indeterminate=!1}},u([o({type:Boolean,reflect:!0})],C.prototype,`indeterminate`,void 0)})))()}function T(){return(T=e((()=>{w()})))()}var E;function D(){return(D=e((()=>{b(),S(),f(),m(),T(),E=class extends C{static get styles(){return[y,x]}render(){let e=this.hasLabelSlotContent,t=this.hasDescriptionSlotContent,n=this.indeterminate,r=this.sanitizedMin,a=this.sanitizedMax,o=this.clampedValue,s=this.formattedValue,c=this.fillPercent,l=e?this.labelContainerId:void 0,u=!e&&this.accessibleLabel?this.accessibleLabel:void 0,f=t?this.descriptionContainerId:void 0;return d`
      <div
        class="swc-LinearProgress"
        role="progressbar"
        aria-valuemin=${n?i:r}
        aria-valuemax=${n?i:a}
        aria-valuenow=${n?i:o}
        aria-valuetext=${n?i:s}
        aria-labelledby=${p(l)}
        aria-label=${p(u)}
        aria-describedby=${p(f)}
      >
        ${e?d`
              <span
                id=${this.labelContainerId}
                class="swc-LinearProgress-label"
              >
                <slot name="label"></slot>
              </span>
            `:i}
        ${n?i:d`
              <span class="swc-LinearProgress-value">${s}</span>
            `}
        <div class="swc-LinearProgress-track">
          <div
            class="swc-LinearProgress-fill"
            style=${p(n?void 0:`inline-size: ${c}%;`)}
          ></div>
        </div>
        ${t?d`
              <span
                id=${this.descriptionContainerId}
                class="swc-LinearProgress-description"
              >
                <slot name="description"></slot>
              </span>
            `:i}
      </div>
    `}}})))()}function O(){return(O=e((()=>{D(),c(),a(`swc-progress-bar`,E)})))()}function k(e={}){let t={...M,...e},n=document.createElement(A);for(let e of j){let r=t[e.name];if(r!=null&&r!==``){if(e.kind===`prop`){let t=e.type===`boolean`?r===!0||r===`true`:r;try{n[e.prop]=t}catch{t!==!1&&n.setAttribute(e.prop.replace(/[A-Z]/g,e=>`-`+e.toLowerCase()),t===!0?``:String(t))}}else e.kind===`text`&&n.append(document.createTextNode(String(r)))}}return n}var A,j,M,N,P,F,I,L,R,z,B,V,H,U,W,G,K;function q(){return(q=e((()=>{n(),O(),A=`swc-progress-bar`,j=[{name:`size`,kind:`prop`,prop:`size`,type:`enum`},{name:`indeterminate`,kind:`prop`,prop:`indeterminate`,type:`boolean`},{name:`value`,kind:`prop`,prop:`value`,type:`number`},{name:`minValue`,kind:`prop`,prop:`minValue`,type:`number`},{name:`maxValue`,kind:`prop`,prop:`maxValue`,type:`number`},{name:`accessibleLabel`,kind:`prop`,prop:`accessibleLabel`,type:`string`},{name:`valueLabel`,kind:`prop`,prop:`valueLabel`,type:`string`},{name:`formatOptions`,kind:`prop`,prop:`formatOptions`,type:`string`},{name:`labelPosition`,kind:`prop`,prop:`labelPosition`,type:`enum`},{name:`staticColor`,kind:`prop`,prop:`staticColor`,type:`enum`},{name:`sanitizedMin`,kind:`prop`,prop:`sanitizedMin`,type:`number`},{name:`sanitizedMax`,kind:`prop`,prop:`sanitizedMax`,type:`number`},{name:`clampedValue`,kind:`prop`,prop:`clampedValue`,type:`number`},{name:`fillPercent`,kind:`prop`,prop:`fillPercent`,type:`number`},{name:`formattedValue`,kind:`prop`,prop:`formattedValue`,type:`string`},{name:`hasLabelSlotContent`,kind:`prop`,prop:`hasLabelSlotContent`,type:`boolean`},{name:`hasDescriptionSlotContent`,kind:`prop`,prop:`hasDescriptionSlotContent`,type:`boolean`},{name:`labelContainerId`,kind:`prop`,prop:`labelContainerId`,type:`string`},{name:`descriptionContainerId`,kind:`prop`,prop:`descriptionContainerId`,type:`string`},{name:`label`,kind:`prop`,prop:`label`,type:`string`},{name:`description`,kind:`prop`,prop:`description`,type:`string`}],M={size:`m`,indeterminate:!1,value:0,minValue:0,maxValue:100,labelPosition:`top`,hasLabelSlotContent:!1,hasDescriptionSlotContent:!1},N=e=>e.globals?.theme===`dark`?`dark`:`light`,P={title:`Spectrum/ProgressBar`,component:A,render:e=>k(e),args:M,argTypes:{ground:{control:`select`,options:[`canvas`,`layer`],description:`What the component sits on: the application canvas, or one layer up.`},size:{control:`select`,options:[`s`,`m`,`l`,`xl`],description:`The size of the progress bar.`},indeterminate:{control:`boolean`,description:"When true, the bar runs a looping fill animation and all four `aria-value*` attributes are omitted from the DOM. The visible value text is also omitted."},value:{control:`text`},minValue:{control:`text`},maxValue:{control:`text`},accessibleLabel:{control:`text`},valueLabel:{control:`text`},formatOptions:{control:`text`,description:`Internal: computed by the element, not set by an author.`},labelPosition:{control:`select`,options:[`top`,`side`]},staticColor:{control:`select`,options:[`white`,`black`]},sanitizedMin:{control:`text`,description:`Internal: computed by the element, not set by an author.`},sanitizedMax:{control:`text`,description:`Internal: computed by the element, not set by an author.`},clampedValue:{control:`text`,description:`Internal: computed by the element, not set by an author.`},fillPercent:{control:`text`,description:`Internal: computed by the element, not set by an author.`},formattedValue:{control:`text`,description:`Internal: computed by the element, not set by an author.`},hasLabelSlotContent:{control:`boolean`,description:`Internal: computed by the element, not set by an author.`},hasDescriptionSlotContent:{control:`boolean`,description:`Internal: computed by the element, not set by an author.`},labelContainerId:{control:`text`,description:`Internal: computed by the element, not set by an author.`},descriptionContainerId:{control:`text`,description:`Internal: computed by the element, not set by an author.`},label:{control:`text`,description:`Visible label for the progress bar. Referenced via`},description:{control:`text`,description:`Additional description text below the progress bar.`}},parameters:{figma:{fileKey:``,slug:`spectrum:progress-bar`,selector:A}},decorators:[(e,n)=>t`<div class="swc-root swc-theme swc-theme--${N(n)} swc-theme--sizeM" style="display:inline-block; padding:var(--swc-spacing-300, 16px); background: var(${n.args?.ground===`layer`?`--swc-gray-100`:`--swc-gray-25`})">${e()}</div>`]},F={name:`Default`,args:{}},I={name:`size: s`,args:{size:`s`}},L={name:`size: m`,args:{size:`m`}},R={name:`size: l`,args:{size:`l`}},z={name:`size: xl`,args:{size:`xl`}},B={name:`indeterminate on`,args:{indeterminate:!0}},V={name:`indeterminate off`,args:{indeterminate:!1}},H={name:`labelPosition: top`,args:{labelPosition:`top`}},U={name:`labelPosition: side`,args:{labelPosition:`side`}},W={name:`staticColor: white`,args:{staticColor:`white`}},G={name:`staticColor: black`,args:{staticColor:`black`}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  name: "Default",
  args: {}
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  name: "size: s",
  args: {
    "size": "s"
  }
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  name: "size: m",
  args: {
    "size": "m"
  }
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  name: "size: l",
  args: {
    "size": "l"
  }
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  name: "size: xl",
  args: {
    "size": "xl"
  }
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  name: "indeterminate on",
  args: {
    "indeterminate": true
  }
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  name: "indeterminate off",
  args: {
    "indeterminate": false
  }
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  name: "labelPosition: top",
  args: {
    "labelPosition": "top"
  }
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  name: "labelPosition: side",
  args: {
    "labelPosition": "side"
  }
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  name: "staticColor: white",
  args: {
    "staticColor": "white"
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  name: "staticColor: black",
  args: {
    "staticColor": "black"
  }
}`,...G.parameters?.docs?.source}}},K=[`Default`,`SizeS`,`SizeM`,`SizeL`,`SizeXl`,`IndeterminateOn`,`IndeterminateOff`,`LabelpositionTop`,`LabelpositionSide`,`StaticcolorWhite`,`StaticcolorBlack`]})))()}q();export{F as Default,V as IndeterminateOff,B as IndeterminateOn,U as LabelpositionSide,H as LabelpositionTop,R as SizeL,L as SizeM,I as SizeS,z as SizeXl,G as StaticcolorBlack,W as StaticcolorWhite,K as __namedExportsOrder,P as default};
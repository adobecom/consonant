import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import{c as t,t as n}from"./lit-xqJy_bct.js";import{D as r,a as ee,b as i,f as a,l as te,m as ne,n as o,r as s,s as c,w as l,x as u}from"./spectrum-DGJjU6HP.js";var d;function f(){return(f=e((()=>{u(),d=r`:host{display:inline-flex;align-self:start;justify-self:start;place-self:start;vertical-align:middle}*{box-sizing:border-box}:host([size=\"50\"]){--swc-avatar-size: var(--swc-avatar-size-50)}:host([size=\"75\"]){--swc-avatar-size: var(--swc-avatar-size-75)}:host([size=\"100\"]){--swc-avatar-size: var(--swc-avatar-size-100)}:host([size=\"200\"]){--swc-avatar-size: var(--swc-avatar-size-200)}:host([size=\"300\"]){--swc-avatar-size: var(--swc-avatar-size-300)}:host([size=\"400\"]){--swc-avatar-size: var(--swc-avatar-size-400)}:host([size=\"500\"]){--swc-avatar-size: var(--swc-avatar-size-500)}:host([size=\"600\"]){--swc-avatar-size: var(--swc-avatar-size-600)}:host([size=\"700\"]){--swc-avatar-size: var(--swc-avatar-size-700)}:host([size=\"800\"]){--swc-avatar-size: var(--swc-avatar-size-800)}:host([size=\"900\"]){--swc-avatar-size: var(--swc-avatar-size-900)}:host([size=\"1000\"]){--swc-avatar-size: var(--swc-avatar-size-1000)}:host([size=\"1100\"]){--swc-avatar-size: var(--swc-avatar-size-1100)}:host([size=\"1200\"]){--swc-avatar-size: var(--swc-avatar-size-1200)}:host([size=\"1300\"]){--swc-avatar-size: var(--swc-avatar-size-1300)}:host([size=\"1400\"]){--swc-avatar-size: var(--swc-avatar-size-1400)}:host([size=\"1500\"]){--swc-avatar-size: var(--swc-avatar-size-1500)}.swc-Avatar{display:inline-block;inline-size:var(--swc-avatar-size, var(--swc-avatar-size-500));block-size:var(--swc-avatar-size, var(--swc-avatar-size-500));border-radius:50%;-webkit-user-select:none;-moz-user-select:none;user-select:none}.swc-Avatar-image{display:block;inline-size:var(--swc-avatar-size, var(--swc-avatar-size-500));block-size:var(--swc-avatar-size, var(--swc-avatar-size-500));border-radius:50%;-o-object-fit:cover;object-fit:cover}:host([outline]) .swc-Avatar-image{outline:var(--swc-avatar-outline-width, var(--swc-border-width-100)) solid var(--swc-avatar-outline-color, var(--swc-gray-25))}:host([outline][size=\"1000\"]),:host([outline][size=\"1100\"]),:host([outline][size=\"1200\"]),:host([outline][size=\"1300\"]),:host([outline][size=\"1400\"]),:host([outline][size=\"1500\"]){--swc-avatar-outline-width: 2px}:host([disabled]) .swc-Avatar{pointer-events:none;cursor:default;opacity:var(--swc-avatar-opacity-disabled, .3)}`})))()}var p;function m(){return(m=e((()=>{p=[50,75,100,200,300,400,500,600,700,800,900,1e3,1100,1200,1300,1400,1500]})))()}var h,g;function _(){return(_=e((()=>{m(),ne(),o(),te(),g=class extends s{constructor(...e){super(...e),this.src=``,this._size=500,this.outline=!1,this.disabled=!1,this.decorative=!1}get size(){return this._size}set size(e){let t=p.includes(Number(e)),n=t?Number(e):500;if(a(this,!t,`<${this.localName}> expects "size" to be one of: ${p.join(`, `)}. Received "${e}".`,`https://spectrum-web-components.adobe.com/?path=/docs/components-avatar--docs`,{issues:[`size="${e}"`]}),this._size===n)return;let r=this._size;this._size=n,this.requestUpdate(`size`,r)}firstUpdated(e){super.firstUpdated(e),this.hasAttribute(`size`)||this.setAttribute(`size`,String(this.size)),this._syncAriaHidden(),this._warnMissingAlt()}updated(e){super.updated(e),e.has(`decorative`)&&this._syncAriaHidden(),e.has(`alt`)&&this._warnMissingAlt()}_syncAriaHidden(){this.decorative?this.setAttribute(`aria-hidden`,`true`):this.removeAttribute(`aria-hidden`)}_warnMissingAlt(){a(this,this.alt===void 0&&!this.decorative,`<${this.localName}> is missing an \`alt\` attribute. Provide a text description or pass \`alt=""\` and mark it as \`decorative\`.`,`https://spectrum-web-components.adobe.com/?path=/docs/components-avatar--docs`,{type:`accessibility`,issues:["Provide an `alt` attribute with meaningful alternative text, or",'Set `alt=""` and mark the image as `decorative` (hidden from screen readers).']})}},h=g,h.VALID_SIZES=p,c([i({type:String})],g.prototype,`src`,void 0),c([i({type:String})],g.prototype,`alt`,void 0),c([i({type:Number,reflect:!0})],g.prototype,`size`,null),c([i({type:Boolean,reflect:!0})],g.prototype,`outline`,void 0),c([i({type:Boolean,reflect:!0})],g.prototype,`disabled`,void 0),c([i({type:Boolean,reflect:!0})],g.prototype,`decorative`,void 0)})))()}function v(){return(v=e((()=>{m(),_()})))()}var y;function b(){return(b=e((()=>{f(),u(),v(),y=class extends g{static get styles(){return[d]}render(){return l`
      <div class="swc-Avatar">
        <img class="swc-Avatar-image" src=${this.src} alt=${this.alt??``} />
      </div>
    `}}})))()}function x(){return(x=e((()=>{b(),o(),ee(`swc-avatar`,y)})))()}function S(e={}){let t={...T,...e},n=document.createElement(C);for(let e of w){let r=t[e.name];if(r!=null&&r!==``){if(e.kind===`prop`){let t=e.type===`boolean`?r===!0||r===`true`:r;try{n[e.prop]=t}catch{t!==!1&&n.setAttribute(e.prop.replace(/[A-Z]/g,e=>`-`+e.toLowerCase()),t===!0?``:String(t))}}else e.kind===`text`&&n.append(document.createTextNode(String(r)))}}return n}var C,w,T,E,D,O,k,A,j,M,N,P,F,I,L,R,z,B,V,H,U,W,G,K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{n(),x(),C=`swc-avatar`,w=[{name:`size`,kind:`prop`,prop:`size`,type:`enum`},{name:`src`,kind:`prop`,prop:`src`,type:`string`},{name:`alt`,kind:`prop`,prop:`alt`,type:`string`},{name:`outline`,kind:`prop`,prop:`outline`,type:`boolean`},{name:`disabled`,kind:`prop`,prop:`disabled`,type:`boolean`},{name:`decorative`,kind:`prop`,prop:`decorative`,type:`boolean`}],T={size:`500`,src:`/spectrum-assets/avatar-sample.png`,outline:!1,disabled:!1,decorative:!1},E=e=>e.globals?.theme===`dark`?`dark`:`light`,D={title:`Spectrum/Avatar`,component:C,render:e=>S(e),args:T,argTypes:{ground:{control:`select`,options:[`canvas`,`layer`],description:`What the component sits on: the application canvas, or one layer up.`},size:{control:`select`,options:[`50`,`75`,`100`,`200`,`300`,`400`,`500`,`600`,`700`,`800`,`900`,`1000`,`1100`,`1200`,`1300`,`1400`,`1500`],description:`Seventeen rungs. The design file labels each with its pixel box, 50 (16x16); the code value is the rung alone.`},src:{control:`text`,description:`URL of the image. The design file has no counterpart: it draws sample content instead.`},alt:{control:`text`,description:`Describes the person or entity. An empty string marks the image decorative and hides it from assistive technology.`},outline:{control:`boolean`,description:`A ring around the image, for avatars that overlap or sit on a busy ground.`},disabled:{control:`boolean`},decorative:{control:`boolean`,description:`Hides the image from assistive technology without clearing alt.`}},parameters:{figma:{fileKey:`xHBWBBIe2eo5vwoCeNrC4Q`,slug:`spectrum:avatar`,selector:C}},decorators:[(e,n)=>t`<div class="swc-root swc-theme swc-theme--${E(n)} swc-theme--sizeM" style="display:inline-block; padding:var(--swc-spacing-300, 16px); background: var(${n.args?.ground===`layer`?`--swc-gray-100`:`--swc-gray-25`})">${e()}</div>`]},O={name:`Default`,args:{}},k={cols:[`Default`,`Disabled`],rows:[`50 (16x16)`,`75 (20x20)`,`100 (24x24)`,`200 (28x28)`,`300 (32x32)`,`400 (36x36)`,`500 (40x40)`,`600 (44x44)`,`700 (48x48)`,`800 (52x52)`,`900 (56x56)`,`1000 (64x64)`,`1100 (72x72)`,`1200 (80x80)`,`1300 (88x88)`,`1400 (96x96)`,`1500 (104x104)`],cell:{w:128,h:128,pad:12}},A={name:`State matrix`,parameters:{figma:{fileKey:`xHBWBBIe2eo5vwoCeNrC4Q`,sheet:!0,slug:`spectrum:avatar`,selector:`.s2a-matrix`},controls:{disable:!0}},render:()=>t`
    <div class="s2a-matrix-wrap">
      <div class="s2a-matrix-corner"></div>
      <div class="s2a-matrix-cols">
        ${k.cols.map(e=>t`<div class="s2a-matrix-col">${e}</div>`)}
      </div>
      <div class="s2a-matrix-rows">
        ${k.rows.map(e=>t`<div class="s2a-matrix-row">${e}</div>`)}
      </div>
      <div class="s2a-matrix">
        <div class="s2a-matrix__cell">${S({size:`50`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`50`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`75`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`75`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`100`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`100`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`200`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`200`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`300`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`300`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`400`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`400`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`500`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`500`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`600`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`600`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`700`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`700`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`800`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`800`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`900`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`900`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`1000`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`1000`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`1100`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`1100`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`1200`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`1200`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`1300`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`1300`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`1400`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`1400`,disabled:!0})}</div>
        <div class="s2a-matrix__cell">${S({size:`1500`,disabled:!1})}</div>
        <div class="s2a-matrix__cell">${S({size:`1500`,disabled:!0})}</div>
      </div>
    </div>
    <style>
      .s2a-matrix-wrap {
        display: inline-grid;
        grid-template-columns: auto auto;
        gap: var(--s2a-spacing-xs);
        align-items: start;
        font: var(--s2a-font-size-xs)/var(--s2a-font-line-height-xs) var(--s2a-font-family-body);
        color: var(--s2a-color-content-body-subtle);
      }
      .s2a-matrix-cols { display: grid; grid-template-columns: repeat(${k.cols.length}, ${k.cell.w}px); }
      .s2a-matrix-rows { display: grid; grid-auto-rows: ${k.cell.h}px; }
      .s2a-matrix-col { text-align: center; }
      .s2a-matrix-row { display: grid; align-items: center; justify-content: end; white-space: nowrap; padding-right: var(--s2a-spacing-2xs); }
      /* Measured against the sheet: cells only, exact cell size, no gap. */
      .s2a-matrix {
        display: grid;
        grid-template-columns: repeat(${k.cols.length}, ${k.cell.w}px);
        grid-auto-rows: ${k.cell.h}px;
        gap: 0;
      }
      /* The cells are real buttons, and a real pointer passing over one adds a
         genuine :hover on top of whatever state the cell is supposed to be
         showing — so dragging the wipe across the grid silently corrupts every
         cell the cursor crosses. In a matrix the state is SET, never pointed
         at, so nothing here takes pointer input. */
      .s2a-matrix, .s2a-matrix * { pointer-events: none; }
      /* The pad is the cell's padding, so a component that fills its
         container fills the artwork's box, not the cell's. */
      .s2a-matrix__cell { display: grid; place-items: center; padding: ${k.cell.pad}px; box-sizing: border-box; }
    </style>
  `},j={name:`size: 50`,args:{size:`50`}},M={name:`size: 75`,args:{size:`75`}},N={name:`size: 100`,args:{size:`100`}},P={name:`size: 200`,args:{size:`200`}},F={name:`size: 300`,args:{size:`300`}},I={name:`size: 400`,args:{size:`400`}},L={name:`size: 500`,args:{size:`500`}},R={name:`size: 600`,args:{size:`600`}},z={name:`size: 700`,args:{size:`700`}},B={name:`size: 800`,args:{size:`800`}},V={name:`size: 900`,args:{size:`900`}},H={name:`size: 1000`,args:{size:`1000`}},U={name:`size: 1100`,args:{size:`1100`}},W={name:`size: 1200`,args:{size:`1200`}},G={name:`size: 1300`,args:{size:`1300`}},K={name:`size: 1400`,args:{size:`1400`}},q={name:`size: 1500`,args:{size:`1500`}},J={name:`outline on (on a layer)`,args:{outline:!0,ground:`layer`}},Y={name:`outline off`,args:{outline:!1}},X={name:`disabled on`,args:{disabled:!0}},Z={name:`disabled off`,args:{disabled:!1}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  name: "Default",
  args: {}
}`,...O.parameters?.docs?.source}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  name: 'State matrix',
  parameters: {
    // \`sheet\` points the overlay at the composited golden for the whole set
    // rather than one variant's artwork.
    figma: {
      fileKey: "xHBWBBIe2eo5vwoCeNrC4Q",
      sheet: true,
      slug: "spectrum:avatar",
      selector: '.s2a-matrix'
    },
    controls: {
      disable: true
    }
  },
  render: () => html\`
    <div class="s2a-matrix-wrap">
      <div class="s2a-matrix-corner"></div>
      <div class="s2a-matrix-cols">
        \${MATRIX.cols.map(c => html\`<div class="s2a-matrix-col">\${c}</div>\`)}
      </div>
      <div class="s2a-matrix-rows">
        \${MATRIX.rows.map(r => html\`<div class="s2a-matrix-row">\${r}</div>\`)}
      </div>
      <div class="s2a-matrix">
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "50",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "50",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "75",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "75",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "100",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "100",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "200",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "200",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "300",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "300",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "400",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "400",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "500",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "500",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "600",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "600",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "700",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "700",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "800",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "800",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "900",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "900",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1000",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1000",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1100",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1100",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1200",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1200",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1300",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1300",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1400",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1400",
    "disabled": true
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1500",
    "disabled": false
  })}</div>
        <div class="s2a-matrix__cell">\${Avatar({
    "size": "1500",
    "disabled": true
  })}</div>
      </div>
    </div>
    <style>
      .s2a-matrix-wrap {
        display: inline-grid;
        grid-template-columns: auto auto;
        gap: var(--s2a-spacing-xs);
        align-items: start;
        font: var(--s2a-font-size-xs)/var(--s2a-font-line-height-xs) var(--s2a-font-family-body);
        color: var(--s2a-color-content-body-subtle);
      }
      .s2a-matrix-cols { display: grid; grid-template-columns: repeat(\${MATRIX.cols.length}, \${MATRIX.cell.w}px); }
      .s2a-matrix-rows { display: grid; grid-auto-rows: \${MATRIX.cell.h}px; }
      .s2a-matrix-col { text-align: center; }
      .s2a-matrix-row { display: grid; align-items: center; justify-content: end; white-space: nowrap; padding-right: var(--s2a-spacing-2xs); }
      /* Measured against the sheet: cells only, exact cell size, no gap. */
      .s2a-matrix {
        display: grid;
        grid-template-columns: repeat(\${MATRIX.cols.length}, \${MATRIX.cell.w}px);
        grid-auto-rows: \${MATRIX.cell.h}px;
        gap: 0;
      }
      /* The cells are real buttons, and a real pointer passing over one adds a
         genuine :hover on top of whatever state the cell is supposed to be
         showing — so dragging the wipe across the grid silently corrupts every
         cell the cursor crosses. In a matrix the state is SET, never pointed
         at, so nothing here takes pointer input. */
      .s2a-matrix, .s2a-matrix * { pointer-events: none; }
      /* The pad is the cell's padding, so a component that fills its
         container fills the artwork's box, not the cell's. */
      .s2a-matrix__cell { display: grid; place-items: center; padding: \${MATRIX.cell.pad}px; box-sizing: border-box; }
    </style>
  \`
}`,...A.parameters?.docs?.source},description:{story:`Every variant at once. Turn on the Design overlay to wipe this whole grid
against the Figma set in a single comparison.`,...A.parameters?.docs?.description}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  name: "size: 50",
  args: {
    "size": "50"
  }
}`,...j.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  name: "size: 75",
  args: {
    "size": "75"
  }
}`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  name: "size: 100",
  args: {
    "size": "100"
  }
}`,...N.parameters?.docs?.source}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  name: "size: 200",
  args: {
    "size": "200"
  }
}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  name: "size: 300",
  args: {
    "size": "300"
  }
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  name: "size: 400",
  args: {
    "size": "400"
  }
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  name: "size: 500",
  args: {
    "size": "500"
  }
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  name: "size: 600",
  args: {
    "size": "600"
  }
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  name: "size: 700",
  args: {
    "size": "700"
  }
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  name: "size: 800",
  args: {
    "size": "800"
  }
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  name: "size: 900",
  args: {
    "size": "900"
  }
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  name: "size: 1000",
  args: {
    "size": "1000"
  }
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  name: "size: 1100",
  args: {
    "size": "1100"
  }
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  name: "size: 1200",
  args: {
    "size": "1200"
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  name: "size: 1300",
  args: {
    "size": "1300"
  }
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  name: "size: 1400",
  args: {
    "size": "1400"
  }
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  name: "size: 1500",
  args: {
    "size": "1500"
  }
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  name: "outline on (on a layer)",
  args: {
    "outline": true,
    "ground": "layer"
  }
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  name: "outline off",
  args: {
    "outline": false
  }
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  name: "disabled on",
  args: {
    "disabled": true
  }
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  name: "disabled off",
  args: {
    "disabled": false
  }
}`,...Z.parameters?.docs?.source}}},Q=[`Default`,`StateMatrix`,`Size50`,`Size75`,`Size100`,`Size200`,`Size300`,`Size400`,`Size500`,`Size600`,`Size700`,`Size800`,`Size900`,`Size1000`,`Size1100`,`Size1200`,`Size1300`,`Size1400`,`Size1500`,`OutlineOn`,`OutlineOff`,`DisabledOn`,`DisabledOff`]})))()}$();export{O as Default,Z as DisabledOff,X as DisabledOn,Y as OutlineOff,J as OutlineOn,N as Size100,H as Size1000,U as Size1100,W as Size1200,G as Size1300,K as Size1400,q as Size1500,P as Size200,F as Size300,I as Size400,j as Size50,L as Size500,R as Size600,z as Size700,M as Size75,B as Size800,V as Size900,A as StateMatrix,Q as __namedExportsOrder,D as default};
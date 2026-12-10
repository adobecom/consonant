var z="strong > a, em > a, a.button, button",L={STRONG:"primary",EM:"secondary"};function f(a,r={}){let e=a.matches?.(z)?[a]:[...a.querySelectorAll(z)];for(let t of e){let i=t.parentElement?.nodeName;(i==="STRONG"||i==="EM")&&t.parentElement.replaceWith(t);let d={...r,...r.cues?.[i]};t.classList.add("s2a-button"),t.dataset.variant=d.variant??L[i]??"primary",d.fillStyle&&(t.dataset.fillStyle=d.fillStyle),d.staticColor&&(t.dataset.staticColor=d.staticColor),d.size&&(t.dataset.size=d.size);let l=document.createElement("span");l.className="label";let m=[...t.childNodes].filter(c=>c.nodeType===3&&c.textContent.trim());m.length&&(m[0].before(l),m.forEach(c=>l.append(c)));for(let c of t.querySelectorAll(":scope > img, :scope > svg, :scope > picture, :scope > span.icon")){let o=l.compareDocumentPosition(c)&Node.DOCUMENT_POSITION_FOLLOWING;c.classList.add("icon")}t.classList.add("s2a-button--ready")}return e}var O='<svg aria-hidden="true" width="5" height="8" viewBox="0 0 5 8" fill="none"><path d="M.75 6.75l3-3-3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',T={vertical:["orientation","vertical"],"vertical-xl":["orientationXl","vertical"]};function y(a,{chevron:r=O,orientation:e,orientationXl:t}={}){if(a.querySelector(":scope > .acom-product-lockup-label-row"))return a;for(let o of[...a.classList]){let s=T[o];s&&(a.dataset[s[0]]=s[1],a.classList.remove(o))}e&&(a.dataset.orientation=e),t&&(a.dataset.orientationXl=t);let i=a.querySelector("img"),d=a.textContent.trim(),l=(o,s="")=>{let p=document.createElement("span");return p.className=o,p.innerHTML=s,p};a.replaceChildren(),a.classList.add("acom-product-lockup"),i&&(i.classList.add("acom-product-lockup-icon"),i.alt="",a.append(i));let m=l("acom-product-lockup-label-row"),c=l("acom-product-lockup-label");return c.textContent=d,m.append(c,l("acom-product-lockup-chevron",r)),a.append(m),a}var N='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20"><path fill="currentColor" d="M11.25 11.5c0-.69-.56-1.25-1.25-1.25s-1.25.56-1.25 1.25c0 .4.2.74.5.97v.78c0 .41.34.75.75.75s.75-.34.75-.75v-.78c.3-.23.5-.57.5-.97Z"/><path fill="currentColor" d="M15 7.03V6.5c0-2.76-2.24-5-5-5s-5 2.24-5 5v.53c-1.12.12-2 1.07-2 2.22v6.5c0 1.24 1.01 2.25 2.25 2.25h9.5c1.24 0 2.25-1.01 2.25-2.25v-6.5c0-1.15-.88-2.1-2-2.22ZM10 3c1.93 0 3.5 1.57 3.5 3.5V7h-7v-.5C6.5 4.57 8.07 3 10 3Zm5.5 12.75c0 .41-.34.75-.75.75h-9.5a.75.75 0 0 1-.75-.75v-6.5c0-.41.34-.75.75-.75h9.5c.41 0 .75.34.75.75v6.5Z"/></svg>',M='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path fill="currentColor" d="M3.75 7.24a.75.75 0 0 1 1.06-.02l5.19 4.99 5.2-5a.75.75 0 0 1 1.04 1.08l-5.72 5.5a.75.75 0 0 1-1.04 0L3.77 8.3a.75.75 0 0 1-.02-1.06Z"/></svg>',j="Secure transaction",H="See what's included",k={accent:{variant:"accent"},"primary-outline":{variant:"secondary",fillStyle:"outline"},primary:{variant:"primary"},secondary:{variant:"secondary"}},n=(a,r,e)=>{let t=document.createElement(a);return r&&(t.className=r),e&&(t.dataset.slot=e),t},u=a=>{let r=document.createElement("template");return r.innerHTML=(typeof a=="string"?a:a?.value)??"",r.content},P=a=>u(a).textContent.replace(/\s+/g," ").trim();function C(a){let r=u(a.addon).querySelector("merch-addon"),e=[...u(a.whatsIncluded).querySelectorAll(".section")].map(t=>({icon:t.querySelector("merch-icon")?.getAttribute("src")??null,title:t.querySelector("h4")?.textContent.trim()??"",items:[...t.querySelectorAll("li")].map(i=>i.innerHTML.replace(/^<p>|<\/p>$/g,"").trim())}));return{variant:a.variant,icon:a.mnemonicIcon?.[0]??null,label:a.subtitle??"",name:a.cardTitle??"",description:u(a.description),prices:u(a.prices),addon:r?{label:r.querySelector("p")?.textContent.trim()??"",prices:[...r.querySelectorAll('[is="inline-price"]')]}:null,ctas:[...u(a.ctas).querySelectorAll("a")].map(t=>({a:t,look:k[[...t.classList].find(i=>k[i])]??k.primary})),secure:a.showSecureLabel===!0,badge:P(a.badge),features:e}}var R=0;function S(a){let r=`acom-merch-card-${R+=1}`,e=n("div","acom-merch-card-item");e.dataset.variant=a.variant;let t=n("div","acom-merch-card-top","top-card");if(a.icon||a.label){let o=n("div","","icons");a.icon&&o.append(Object.assign(n("img"),{src:a.icon,alt:"",width:24,height:24,loading:"lazy"})),o.append(a.label),y(o,{chevron:""}),t.append(o)}let i=n("div","acom-merch-card-copy"),d=Object.assign(n("h3","acom-merch-card-name","heading-xs"),{id:r,textContent:a.name}),l=n("div","acom-merch-card-description","body-xs");l.append(a.description),l.querySelectorAll("a").forEach(o=>o.classList.add("acom-merch-card-link")),i.append(d,l),t.append(i);let m=n("div","acom-merch-card-buy"),c=n("div","acom-price-group","heading-m");if(c.append(a.prices),m.append(c),a.addon){let o=n("label","s2a-checkbox","addon"),s=Object.assign(n("input"),{type:"checkbox"}),p=Object.assign(n("span","label"),{textContent:a.addon.label});o.append(s,p,...a.addon.prices),m.append(o)}if(a.ctas.length){let o=n("div","acom-merch-card-ctas","footer");for(let{a:s,look:p}of a.ctas)s.classList.add("button"),s.removeAttribute("aria-label"),s.setAttribute("aria-describedby",r),o.append(s),f(s,{...p,size:"l"});m.append(o)}if(t.append(m),a.secure){let o=n("p","acom-merch-card-secure");o.innerHTML=N,o.append(j),t.append(o)}if(e.append(t),a.features.length){let o=n("details","acom-merch-card-included","whats-included"),s=n("summary","acom-merch-card-included-toggle");s.append(H),s.insertAdjacentHTML("beforeend",M);let p=n("div","acom-merch-card-features");for(let g of a.features){let w=n("section","acom-feature-section"),v=n("h4","acom-feature-section-title");g.icon&&v.append(Object.assign(n("img","acom-feature-section-icon"),{src:g.icon,alt:"",width:16,height:16,loading:"lazy"})),v.append(g.title);let b=n("ul","acom-feature-section-items");b.setAttribute("role","list");for(let h of g.items)b.append(Object.assign(n("li"),{innerHTML:h}));b.querySelectorAll("a").forEach(h=>{h.className="acom-merch-card-link"}),w.append(v,b),p.append(w)}o.append(s,p),e.append(o)}return e}function E(a){let r=a.querySelector('.acom-price-group [is="inline-price"]');return!r||!globalThis.customElements?.get("inline-price")||!r.onceSettled?Promise.resolve():r.onceSettled().then(()=>{r.options?.displayPlanType&&(r.dataset.displayPlanType="false");let e=r.cloneNode(!0);e.setAttribute("data-template","legal"),e.dataset.displayPlanType="true",r.after(e)})}var A=`:root { --acom-shared: 1; }
:root {
  --s2-corner-radius-800: 16px;
  --s2-gray-1000: light-dark(rgb(0, 0, 0), rgb(255, 255, 255));
  --s2-gray-25: light-dark(rgb(255, 255, 255), rgb(17, 17, 17));
  --s2-spacing-900: 80px;
  --acom-panel-radius: 32px;
  --acom-panel-radius-phone: var(--s2-corner-radius-800);
  --acom-panel-background: var(--s2-gray-25);
  --acom-panel-padding: 128px;
  --acom-panel-hero-dim: var(--s2-gray-1000);
  --acom-motion-easing-hero-exit: ease-out;
  --s2-animation-duration-600: 300ms;
  --s2-background-layer-1-color: var(--s2-gray-50);
  --s2-black-font-weight: 900;
  --s2-bold-font-weight: 700;
  --s2-font-size-100: 14px;
  --s2-font-size-200: 16px;
  --s2-font-size-300: 18px;
  --s2-font-size-400: 20px;
  --s2-font-size-800: 32px;
  --s2-gray-50: light-dark(rgb(248, 248, 248), rgb(27, 27, 27));
  --s2-gray-500: light-dark(rgb(143, 143, 143), rgb(109, 109, 109));
  --s2-gray-900: light-dark(rgb(19, 19, 19), rgb(242, 242, 242));
  --s2-line-height-font-size-100: 18px;
  --s2-line-height-font-size-200: 20px;
  --s2-line-height-font-size-400: 24px;
  --s2-opacity-350: 0.2;
  --s2-opacity-800: 0.64;
  --s2-regular-font-weight: 400;
  --s2-spacing-100: 8px;
  --s2-spacing-200: 12px;
  --s2-spacing-300: 16px;
  --s2-spacing-400: 24px;
  --s2-spacing-500: 32px;
  --s2-spacing-600: 40px;
  --s2-spacing-800: 64px;
  --acom-focus-ring: light-dark(rgb(59, 99, 251), rgb(142, 185, 252));
  --acom-display-font-family: "Adobe Clean Display", adobe-clean-display, "Adobe Clean", sans-serif;
  --acom-type-eyebrow-family: var(--s2-default-font-family);
  --acom-type-eyebrow-size: var(--s2-font-size-200);
  --acom-type-eyebrow-line: var(--s2-line-height-font-size-200);
  --acom-type-eyebrow-weight: var(--s2-bold-font-weight);
  --acom-type-heading-2-family: var(--acom-display-font-family);
  --acom-type-heading-2-size: 56px;
  --acom-type-heading-2-line: 56px;
  --acom-type-heading-2-weight: var(--s2-black-font-weight);
  --acom-type-body-lg-family: var(--s2-default-font-family);
  --acom-type-body-lg-size: var(--s2-font-size-400);
  --acom-type-body-lg-line: var(--s2-line-height-font-size-400);
  --acom-type-body-lg-weight: var(--s2-regular-font-weight);
  --acom-type-body-md-family: var(--s2-default-font-family);
  --acom-type-body-md-size: var(--s2-font-size-200);
  --acom-type-body-md-line: var(--s2-line-height-font-size-200);
  --acom-type-body-md-weight: var(--s2-regular-font-weight);
  --acom-type-label-family: var(--s2-default-font-family);
  --acom-type-label-size: var(--s2-font-size-100);
  --acom-type-label-line: var(--s2-line-height-font-size-100);
  --acom-type-label-weight: var(--s2-bold-font-weight);
  --acom-type-heading-2-tracking: -1.68px;
  --acom-product-lockup-gap-inline-start: var(--s2-spacing-200);
  --acom-product-lockup-gap-inline: var(--s2-spacing-200);
  --s2-focus-indicator-color: var(--acom-focus-ring);
  --s2-default-font-family: "Adobe Clean", adobe-clean, "Trebuchet MS", sans-serif;
  --acom-motion-duration-control: var(--s2-animation-duration-600);
  --acom-motion-easing-expressive: cubic-bezier(0.42, 0, 0, 1);
  --s2-corner-radius-full: 50%;
  --s2-focus-indicator-thickness: 2px;
  --s2-spacing-75: 4px;
  --acom-type-heading-5-family: var(--acom-display-font-family);
  --acom-type-heading-5-size: 24px;
  --acom-type-heading-5-line: var(--s2-line-height-font-size-400);
  --acom-type-heading-5-weight: var(--s2-black-font-weight);
  --acom-type-heading-5-tracking: -0.48px;
  --s2-animation-duration-1000: 500ms;
  --s2-transparent-static-white-1000: rgb(255, 255, 255);
  --acom-surface-glass: rgb(255 255 255 / 8%);
  --acom-surface-glass-blur: 16.5px;
  --acom-motion-duration-reveal: var(--s2-animation-duration-1000);
  --s2-base-gap-large: 6px;
  --s2-base-gap-medium: 6px;
  --s2-base-padding-horizontal-large: 16px;
  --s2-base-padding-horizontal-medium: 12px;
  --s2-base-padding-vertical-large: 10px;
  --s2-base-padding-vertical-medium: 7px;
  --s2-blue-800: light-dark(rgb(75, 117, 255), rgb(64, 105, 253));
  --s2-border-width-200: 2px;
  --s2-button-corner-radius-l: calc(var(--s2-component-height-200) / 2);
  --s2-button-corner-radius-m: calc(var(--s2-component-height-100) / 2);
  --s2-component-height-100: 32px;
  --s2-component-height-200: 40px;
  --s2-disabled-background-color: var(--s2-gray-100);
  --s2-disabled-content-color: var(--s2-gray-400);
  --s2-gray-100: light-dark(rgb(233, 233, 233), rgb(44, 44, 44));
  --s2-gray-400: light-dark(rgb(198, 198, 198), rgb(68, 68, 68));
  --s2-gray-800: light-dark(rgb(41, 41, 41), rgb(219, 219, 219));
  --s2-transparent-static-white-200: rgba(255, 255, 255, 0.12);
  --s2-transparent-static-white-350: rgba(255, 255, 255, 0.2);
  --s2-transparent-static-white-900: rgba(255, 255, 255, 0.8);
  --s2-transparent-static-white-950: rgba(255, 255, 255, 0.96);
  --s2-transparent-neutral-800: light-dark( rgba(0, 0, 0, 0.64), rgba(255, 255, 255, 0.64) );
  --s2-transparent-static-black-1000: rgb(0, 0, 0);
  --acom-button-padding-inline: var(--s2-spacing-400);
  --s2-neutral-background-color-default: var(--s2-gray-1000);
  --s2-neutral-background-color-down: var(--s2-gray-1000);
  --s2-neutral-background-color-hover: var(--s2-transparent-neutral-800);
  --s2-sans-font-family-stack: "Adobe Clean", adobe-clean, "Trebuchet MS", sans-serif;
  --s2-transparent-static-white-0: rgba(255, 255, 255, 0);
  --s2-animation-duration-100: 130ms;
  --s2-animation-ease-in-out: cubic-bezier(0.45, 0, 0.4, 1);
  --s2-corner-radius-medium-size-large: 9px;
  --s2-corner-radius-medium-size-medium: 8px;
  --s2-gray-200: light-dark(rgb(225, 225, 225), rgb(50, 50, 50));
  --s2-workflow-icon-large: 20px;
  --s2-workflow-icon-medium: 18px;
  --s2-accent-color-900: var(--s2-blue-900);
  --s2-animation-duration-2000: 1000ms;
  --s2-blue-900: light-dark(rgb(59, 99, 251), rgb(86, 129, 255));
  --s2-gray-300: light-dark(rgb(218, 218, 218), rgb(57, 57, 57));
  --s2-progress-bar-thickness-medium: 6px;
  --s2-progress-bar-thickness-small: 4px;
  --s2-transparent-static-white-300: rgba(255, 255, 255, 0.16);
  --s2-font-size-1000: 40px;
  --acom-media-control-background: rgba(0, 0, 0, 0.44);
  --acom-media-control-background-hover: rgba(0, 0, 0, 0.6);
  --acom-media-control-border-color: rgba(255, 255, 255, 0.11);
  --acom-media-control-blur: 12px;
  --acom-brand-red: #eb1000;
  --acom-product-lockup-gap-block: var(--s2-spacing-200);
  --acom-product-lockup-gap-label: var(--s2-spacing-100);
  --acom-motion-duration-enter: var(--s2-animation-duration-2000);
  --acom-motion-duration-dwell: 5000ms;
  --acom-motion-primitive-easing-linear: cubic-bezier(0, 0, 1, 1);
  --acom-motion-easing-linear: var(--acom-motion-primitive-easing-linear);
  --acom-motion-use-marquee-slide: var(--acom-motion-duration-control) var(--acom-motion-easing-expressive);
  --acom-motion-use-marquee-copy-in: var(--acom-motion-duration-enter) var(--acom-motion-easing-expressive);
  --acom-motion-use-marquee-timer: var(--acom-motion-duration-dwell) var(--acom-motion-easing-linear);
  --acom-motion-use-marquee-track: var(--acom-motion-duration-control) var(--acom-motion-easing-expressive);
  --s2-border-width-100: 1px;
  --s2-corner-radius-500: 8px;
  --s2-transparent-static-white-800: rgba(255, 255, 255, 0.64);
  --acom-type-title-2-family: var(--acom-display-font-family);
  --acom-type-title-2-size: 56px;
  --acom-type-title-2-line: 56px;
  --acom-type-title-2-weight: var(--s2-black-font-weight);
  --acom-type-title-2-tracking: -1.68px;
  --acom-motion-duration-move: var(--s2-animation-duration-1000);
  --acom-motion-primitive-easing-standard: cubic-bezier(0.45, 0.05, 0.25, 0.95);
  --acom-motion-easing-standard: var(--acom-motion-primitive-easing-standard);
  --acom-motion-duration-media: 750ms;
  --acom-motion-easing-media-hover: ease;
}
@media (768px <= width < 1280px) {
:root {
    --acom-panel-padding: var(--s2-spacing-900);
  }
}
@media (width < 768px) {
:root {
    --acom-panel-padding: var(--s2-spacing-900);
  }
}
@supports (animation-timeline: view()) {
@keyframes acom-parallax { from { opacity: var(--acom-parallax-opacity-from); transform: translate3d(var(--acom-parallax-translate-x), var(--acom-parallax-translate-y), 0) scale(var(--acom-parallax-scale)); filter: blur(var(--acom-parallax-blur)); } to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0); } }
@keyframes acom-stagger { from { transform: translate3d(0, calc(var(--acom-stagger-index) * var(--acom-stagger-drift)), 0); } to { transform: translate3d(0, 0, 0); } }
@keyframes acom-hero-move-up { from { transform: translateY(0); } to { transform: translateY(var(--acom-hero-move-up-to)); } }
@keyframes acom-hero-fade-to-dark { from { opacity: 0; } to { opacity: var(--acom-hero-fade-to-dark-to); } }
@keyframes acom-grid-scale-down { from { scale: var(--acom-grid-scale-down-from); } to { scale: 1; } }
}
.acom-product-lockup {
  display: flex;
  min-inline-size: 0;
}
.acom-product-lockup-icon {
  display: block;
  flex-shrink: 0;
}
.acom-product-lockup-label-row {
  display: flex;
  min-inline-size: 0;
  align-items: center;
}
.acom-product-lockup-label {
  flex: 1;
  min-inline-size: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.acom-product-lockup-chevron {
  display: flex;
  flex-shrink: 0;
}
.acom-product-lockup:dir(rtl) .acom-product-lockup-chevron {
  transform: scaleX(-1);
}
.acom-product-lockup {
  flex-direction: row;
  align-items: center;
  gap: var(--acom-product-lockup-gap-inline-start);
}
.acom-product-lockup .acom-product-lockup-label-row {
  gap: var(--acom-product-lockup-gap-inline);
}
@media (768px <= width < 1280px) {
:root {
    --acom-type-heading-2-size: 48px;
    --acom-type-heading-2-line: 48px;
    --acom-type-body-lg-size: var(--s2-font-size-300);
    --acom-type-body-lg-line: var(--s2-line-height-font-size-400);
    --acom-type-heading-2-tracking: -1.44px;
  }
}
@media (width < 768px) {
:root {
    --acom-type-heading-2-size: var(--s2-font-size-800);
    --acom-type-heading-2-line: 32px;
    --acom-type-body-lg-size: var(--s2-font-size-200);
    --acom-type-body-lg-line: var(--s2-line-height-font-size-200);
    --acom-type-heading-2-tracking: -0.96px;
  }
}
@media (768px <= width < 1280px) {
:root {
    --acom-type-heading-5-size: var(--s2-font-size-400);
    --acom-type-heading-5-line: var(--s2-line-height-font-size-200);
  }
}
@media (width < 768px) {
:root {
    --acom-type-heading-5-size: var(--s2-font-size-300);
    --acom-type-heading-5-line: var(--s2-line-height-font-size-200);
  }
}
.s2a-button [hidden],
.s2a-button[hidden] {
  display: none !important;
}
.s2a-button {
  box-sizing: border-box;
  border: 0;
  cursor: pointer;
  text-align: center;
  text-decoration: none;
  white-space: nowrap;
  position: relative;
  min-width: 0;
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-block-size: var(--s2-component-height-100);
  font-size: var(--s2-font-size-100);
  font-weight: var(--s2-bold-font-weight);
  font-family: var(--s2-sans-font-family-stack);
  padding-inline: var(--s2-base-padding-horizontal-medium);
  padding-block: var(--s2-base-padding-vertical-medium);
  gap: var(--s2-base-gap-medium);
  --s2a-button-bw: var(--s2-border-width-200);
  border-radius: var(--s2-button-corner-radius-m);
  background-color: var(--s2-neutral-background-color-default);
  color: var(--s2-gray-25);
  line-height: var(--s2-line-height-font-size-100);
  box-shadow: inset 0 0 0 var(--s2a-button-bw, 0) var(--s2a-button-bc, transparent);
}
.s2a-button:hover {
  background-color: var(--s2-neutral-background-color-hover);
  color: var(--s2-gray-25);
}
.s2a-button:active {
  background-color: var(--s2-neutral-background-color-down);
  color: var(--s2-gray-25);
}
.s2a-button:focus-visible {
  outline-color: var(--s2-focus-indicator-color);
  outline-width: var(--s2-focus-indicator-thickness);
  outline-style: solid;
  outline-offset: var(--s2-border-width-200);
}
.s2a-button:disabled {
  background-color: var(--s2-disabled-background-color);
  color: var(--s2-disabled-content-color);
}
.s2a-button[data-size="l"] {
  min-block-size: var(--s2-component-height-200);
  font-size: var(--s2-font-size-200);
  padding-inline: var(--s2-base-padding-horizontal-large);
  padding-block: var(--s2-base-padding-vertical-large);
  gap: var(--s2-base-gap-large);
  border-radius: var(--s2-button-corner-radius-l);
  line-height: var(--s2-line-height-font-size-200);
}
.s2a-button[data-variant="primary"] {
  background-color: var(--s2-neutral-background-color-default);
  color: var(--s2-gray-25);
}
.s2a-button[data-variant="primary"] {
  background-color: var(--s2-gray-800);
  color: var(--s2-gray-25);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="primary"][data-static-color="white"] {
  background-color: var(--s2-transparent-static-white-900);
  color: var(--s2-transparent-static-black-1000);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="primary"]:hover {
  background-color: var(--s2-gray-900);
  color: var(--s2-gray-25);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="primary"]:active {
  background-color: var(--s2-gray-900);
  color: var(--s2-gray-25);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="primary"]:focus-visible {
  background-color: var(--s2-gray-900);
  color: var(--s2-gray-25);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="primary"]:disabled {
  background-color: var(--s2-gray-100);
  color: var(--s2-gray-400);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="primary"][data-static-color="white"]:hover {
  background-color: var(--s2-transparent-static-white-950);
  color: var(--s2-transparent-static-black-1000);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="primary"][data-static-color="white"]:active {
  background-color: var(--s2-transparent-static-white-950);
  color: var(--s2-transparent-static-black-1000);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="primary"][data-static-color="white"]:focus-visible {
  background-color: var(--s2-transparent-static-white-950);
  color: var(--s2-transparent-static-black-1000);
  --s2a-button-bc: transparent;
  outline-color: var(--s2-transparent-static-white-1000);
}
.s2a-button[data-variant="primary"][data-static-color="white"]:disabled {
  background-color: var(--s2-transparent-static-white-200);
  color: var(--s2-transparent-static-white-350);
  --s2a-button-bc: transparent;
}
.s2a-button[data-size="l"][data-treatment="cta"] {
  font-family: var(--s2-default-font-family);
  font-size: var(--s2-font-size-100);
  line-height: var(--s2-line-height-font-size-100);
  padding-inline: var(--acom-button-padding-inline);
}
.s2a-button[data-variant="primary"][data-size="l"][data-static-color="white"][data-treatment="cta-solid"] {
  font-family: var(--s2-default-font-family);
  font-size: var(--s2-font-size-100);
  line-height: var(--s2-line-height-font-size-100);
  padding-inline: var(--acom-button-padding-inline);
  background-color: var(--s2-transparent-static-white-1000);
}
.s2a-button[data-fill-style="outline"] {
  background-color: transparent;
  --s2a-button-bc: var(--s2-gray-800);
}
.s2a-button[data-variant="primary"][data-fill-style="outline"] {
  background-color: transparent;
  color: var(--s2-gray-800);
  --s2a-button-bc: var(--s2-gray-800);
}
.s2a-button[data-variant="primary"][data-fill-style="outline"][data-static-color="white"] {
  background-color: var(--s2-transparent-static-white-0);
  color: var(--s2-transparent-static-white-900);
  --s2a-button-bc: var(--s2-transparent-static-white-900);
}
.s2a-button[data-variant="primary"][data-fill-style="outline"]:hover {
  background-color: var(--s2-gray-100);
  color: var(--s2-gray-900);
  --s2a-button-bc: var(--s2-gray-900);
}
.s2a-button[data-variant="primary"][data-fill-style="outline"]:active {
  background-color: var(--s2-gray-100);
  color: var(--s2-gray-900);
  --s2a-button-bc: var(--s2-gray-900);
}
.s2a-button[data-variant="primary"][data-fill-style="outline"]:focus-visible {
  background-color: var(--s2-gray-100);
  color: var(--s2-gray-900);
  --s2a-button-bc: var(--s2-gray-900);
}
.s2a-button[data-variant="primary"][data-fill-style="outline"]:disabled {
  background-color: transparent;
  color: var(--s2-gray-400);
  --s2a-button-bc: var(--s2-gray-300);
}
.s2a-button[data-variant="primary"][data-fill-style="outline"][data-static-color="white"]:hover {
  background-color: var(--s2-transparent-static-white-200);
  color: var(--s2-transparent-static-white-950);
  --s2a-button-bc: var(--s2-transparent-static-white-950);
}
.s2a-button[data-variant="primary"][data-fill-style="outline"][data-static-color="white"]:active {
  background-color: var(--s2-transparent-static-white-200);
  color: var(--s2-transparent-static-white-950);
  --s2a-button-bc: var(--s2-transparent-static-white-950);
}
.s2a-button[data-variant="primary"][data-fill-style="outline"][data-static-color="white"]:focus-visible {
  background-color: var(--s2-transparent-static-white-200);
  color: var(--s2-transparent-static-white-950);
  --s2a-button-bc: var(--s2-transparent-static-white-950);
  outline-color: var(--s2-transparent-static-white-1000);
}
.s2a-button[data-variant="primary"][data-fill-style="outline"][data-static-color="white"]:disabled {
  background-color: var(--s2-transparent-static-white-0);
  color: var(--s2-transparent-static-white-350);
  --s2a-button-bc: var(--s2-transparent-static-white-300);
}
.s2a-button .label {
  display: inline-flex;
  align-items: center;
  min-width: 0;
}
.s2a-action-button [hidden],
.s2a-action-button[hidden] {
  display: none !important;
}
.s2a-action-button {
  border: 0;
  text-align: center;
  white-space: nowrap;
  min-width: 0;
  appearance: none;
  display: inline-flex;
  vertical-align: top;
  box-sizing: border-box;
  position: relative;
  row-gap: 0;
  column-gap: 0;
  align-items: center;
  justify-content: center;
  min-block-size: var(--s2-component-height-100);
  padding-inline: calc(var(--s2-base-padding-horizontal-medium) - 1px);
  margin-top: 0;
  margin-right: 0;
  margin-bottom: 0;
  margin-left: 0;
  font-family: var(--s2-sans-font-family-stack);
  font-size: var(--s2-font-size-100);
  font-weight: 500;
  line-height: round(down,1.3em,1px);
  color: var(--s2-gray-800);
  text-transform: none;
  text-decoration: none;
  background-color: var(--s2-gray-100);
  --s2a-action-button-bw: 1px;
  border-style: solid;
  --s2a-action-button-bc: transparent;
  border-start-start-radius: var(--s2-corner-radius-medium-size-medium);
  border-start-end-radius: var(--s2-corner-radius-medium-size-medium);
  border-end-start-radius: var(--s2-corner-radius-medium-size-medium);
  border-end-end-radius: var(--s2-corner-radius-medium-size-medium);
  overflow: visible;
  cursor: default;
  user-select: none;
  transition-timing-function: var(--s2-animation-ease-in-out);
  transition-duration: var(--s2-animation-duration-100);
  transition-property: border-color,color,background-color,transform;
  box-shadow: inset 0 0 0 var(--s2a-action-button-bw, 0) var(--s2a-action-button-bc, transparent);
}
.s2a-action-button:hover {
  color: var(--s2-gray-900);
  background-color: var(--s2-gray-200);
  --s2a-action-button-bc: transparent;
}
.s2a-action-button:focus-visible {
  color: var(--s2-gray-900);
  background-color: var(--s2-gray-200);
  --s2a-action-button-bc: transparent;
  outline-width: 2px;
  outline-style: solid;
  outline-color: var(--s2-blue-800);
  outline-offset: 2px;
}
.s2a-action-button:active {
  color: var(--s2-gray-900);
  background-color: var(--s2-gray-200);
  --s2a-action-button-bc: transparent;
  transform: perspective(var(--s2-component-height-100)) translate3d(0, 0, -2px);
  will-change: transform;
}
.s2a-action-button:disabled {
  color: var(--s2-gray-400);
  background-color: var(--s2-gray-100);
  --s2a-action-button-bc: transparent;
  cursor: default;
  transform: none;
}
.s2a-action-button[data-size="l"] {
  row-gap: 6px;
  column-gap: 6px;
  font-size: var(--s2-font-size-200);
  min-block-size: var(--s2-component-height-200);
  padding-inline: calc(var(--s2-base-padding-horizontal-large) - 1px);
  border-start-start-radius: var(--s2-corner-radius-medium-size-large);
  border-start-end-radius: var(--s2-corner-radius-medium-size-large);
  border-end-start-radius: var(--s2-corner-radius-medium-size-large);
  border-end-end-radius: var(--s2-corner-radius-medium-size-large);
}
.s2a-action-button[data-static-color="white"] {
  color: var(--s2-transparent-static-white-900);
  background-color: var(--s2-transparent-static-white-200);
}
.s2a-action-button[data-static-color="white"]:hover {
  color: var(--s2-transparent-static-white-950);
  background-color: var(--s2-transparent-static-white-300);
}
.s2a-action-button[data-static-color="white"]:focus-visible {
  color: var(--s2-transparent-static-white-950);
  background-color: var(--s2-transparent-static-white-300);
  outline-color: var(--s2-transparent-static-white-1000);
}
.s2a-action-button[data-static-color="white"]:active {
  color: var(--s2-transparent-static-white-950);
  background-color: var(--s2-transparent-static-white-300);
}
.s2a-action-button[data-static-color="white"]:disabled {
  color: var(--s2-transparent-static-white-350);
  background-color: var(--s2-transparent-static-white-200);
}
.s2a-action-button .icon {
  display: inline-flex;
  flex-shrink: 0;
  align-self: center;
  inline-size: var(--s2-workflow-icon-medium);
  block-size: var(--s2-workflow-icon-medium);
}
.s2a-action-button .icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.s2a-action-button .icon > svg {
  width: 100%;
  height: 100%;
  display: block;
}
.s2a-action-button[data-size="l"] .icon {
  inline-size: var(--s2-workflow-icon-large);
  block-size: var(--s2-workflow-icon-large);
}
.s2a-progress-bar [hidden],
.s2a-progress-bar[hidden] {
  display: none !important;
}
.s2a-progress-bar {
  display: grid;
  inline-size: 100%;
  min-inline-size: 48px;
  max-inline-size: 768px;
  vertical-align: top;
  box-sizing: border-box;
  position: relative;
  grid-template-areas: "label value" "track track" "description description";
  grid-template-columns: 1fr auto;
}
.s2a-progress-bar .track {
  box-sizing: border-box;
  grid-area: track;
  inline-size: 100%;
  block-size: var(--s2-progress-bar-thickness-medium);
  border-radius: calc(var(--s2-progress-bar-thickness-medium) / 2);
  overflow: hidden;
  background-color: var(--s2-gray-300);
}
.s2a-progress-bar[data-size="s"] .track {
  block-size: var(--s2-progress-bar-thickness-small);
  border-radius: calc(var(--s2-progress-bar-thickness-small) / 2);
}
.s2a-progress-bar .fill {
  box-sizing: border-box;
  min-inline-size: 3%;
  block-size: var(--s2-progress-bar-thickness-medium);
  border-style: none;
  border-radius: calc(var(--s2-progress-bar-thickness-medium) / 2);
  transition-property: inline-size;
  transition-duration: var(--s2-animation-duration-2000);
  inline-size: var(--progress-bar-value, 0%);
  background-color: var(--s2-accent-color-900);
}
.s2a-progress-bar[data-size="s"] .fill {
  block-size: var(--s2-progress-bar-thickness-small);
  border-radius: calc(var(--s2-progress-bar-thickness-small) / 2);
}
@media (width >= 1280px) {
.acom-product-lockup[data-orientation-xl="vertical"] {
    flex-direction: column;
    align-items: stretch;
    gap: var(--acom-product-lockup-gap-block);
  }
.acom-product-lockup[data-orientation-xl="vertical"] .acom-product-lockup-label-row {
    gap: var(--acom-product-lockup-gap-label);
  }
}
.s2a-action-button[data-size="l"][data-static-color="white"][data-treatment="media-control"] {
  inline-size: var(--s2-component-height-200);
  padding-inline: 0;
  border-radius: var(--s2-corner-radius-full);
  background-color: var(--acom-media-control-background);
  --s2a-action-button-bc: var(--acom-media-control-border-color);
  backdrop-filter: blur(var(--acom-media-control-blur));
  color: var(--s2-transparent-static-white-1000);
}
.s2a-action-button[data-size="l"][data-static-color="white"][data-treatment="media-control"]:hover {
  background-color: var(--acom-media-control-background-hover);
}
.s2a-action-button[data-size="l"][data-static-color="white"][data-treatment="media-control"]:focus-visible {
  background-color: var(--acom-media-control-background);
}
.s2a-action-button[data-size="l"][data-static-color="white"][data-treatment="media-control"]:active {
  background-color: var(--acom-media-control-background-hover);
}
.s2a-progress-bar[data-size="s"][data-treatment="marquee-timer"] {
  min-inline-size: 0;
}
.s2a-progress-bar[data-size="s"][data-treatment="marquee-timer"] .track {
  background-color: transparent;
}
.s2a-progress-bar[data-size="s"][data-treatment="marquee-timer"] .fill {
  background-color: var(--acom-brand-red);
  inline-size: 100%;
  min-inline-size: 0;
  transform: translateX(calc(var(--progress-bar-value, 0%) - 100%));
}
.s2a-progress-bar[data-size="s"][data-treatment="marquee-timer"]:dir(rtl) .fill {
  transform: translateX(calc(100% - var(--progress-bar-value, 0%)));
}
@media (768px <= width < 1280px) {
:root {
    --acom-type-title-2-size: var(--s2-font-size-1000);
    --acom-type-title-2-line: 40px;
    --acom-type-title-2-tracking: -1.2px;
  }
}
@media (width < 768px) {
:root {
    --acom-type-title-2-size: var(--s2-font-size-800);
    --acom-type-title-2-line: 32px;
    --acom-type-title-2-tracking: -0.96px;
  }
}
.s2a-action-button[data-size="l"][data-treatment="carousel-arrow"] {
  inline-size: var(--s2-component-height-200);
  padding-inline: 0;
  border-radius: var(--s2-corner-radius-full);
  background-color: var(--s2-transparent-static-white-1000);
  color: var(--s2-transparent-static-black-1000);
}
.s2a-action-button[data-size="l"][data-treatment="carousel-arrow"]:hover {
  background-color: var(--s2-transparent-static-black-1000);
  color: var(--s2-transparent-static-white-1000);
}
.s2a-action-button[data-size="l"][data-treatment="carousel-arrow"]:focus-visible {
  background-color: var(--s2-transparent-static-black-1000);
  color: var(--s2-transparent-static-white-1000);
}
.s2a-action-button[data-size="l"][data-treatment="carousel-arrow"]:active {
  background-color: var(--s2-transparent-static-black-1000);
  color: var(--s2-transparent-static-white-1000);
}`;var q=`/* Built by acom/scripts/build-blocks.mjs. Do not edit. acom-merch-card's own styles and component tokens; Spectrum 2, the shared parts and the semantic layer are in /styles/acom-shared.css. */
/* Shared parts only merch-card uses (not in acom-shared.css): */
:root {
  --s2-accent-color-700: var(--s2-blue-700);
  --s2-accent-color-800: var(--s2-blue-800);
  --s2-blue-700: light-dark(rgb(93, 137, 255), rgb(52, 91, 248));
  --s2-line-height-font-size-300: 22px;
  --s2-accent-color-1000: var(--s2-blue-1000);
  --s2-blue-1000: light-dark(rgb(39, 77, 234), rgb(105, 149, 254));
  --s2-static-blue-1000: rgb(39, 77, 234);
  --s2-static-blue-900: rgb(59, 99, 251);
  --acom-static-blue-1100: rgb(29, 62, 207);
  --acom-type-body-sm-family: var(--s2-default-font-family);
  --acom-type-body-sm-size: var(--s2-font-size-100);
  --acom-type-body-sm-line: var(--s2-line-height-font-size-100);
  --acom-type-body-sm-weight: var(--s2-regular-font-weight);
  --s2-accent-background-color-default: light-dark(var(--s2-accent-color-900), var(--s2-static-blue-900));
  --s2-accent-background-color-hover: light-dark(var(--s2-accent-color-1000), var(--s2-static-blue-1000));
  --s2-accent-background-color-down: var(--acom-static-blue-1100);
  --s2-accent-background-color-key-focus: var(--acom-static-blue-1100);
  --s2-accent-content-color-default: var(--s2-accent-color-900);
  --s2-checkbox-control-size-medium: 16px;
  --s2-divider-thickness-small: 1px;
  --s2-focus-ring-gap: 2px;
  --s2-gray-700: light-dark(rgb(80, 80, 80), rgb(175, 175, 175));
  --s2-neutral-subdued-content-color-default: var(--s2-gray-700);
  --s2-spacing-25: 1px;
  --s2-spacing-50: 2px;
}
.s2a-button[data-variant="accent"] {
  background-color: var(--s2-accent-background-color-default);
  color: var(--s2-transparent-static-white-1000);
}
.s2a-button[data-variant="secondary"] {
  background-color: var(--s2-gray-100);
  color: var(--s2-gray-800);
}
.s2a-button[data-variant="accent"]:hover {
  color: var(--s2-transparent-static-white-1000);
}
.s2a-button[data-variant="accent"]:active {
  color: var(--s2-transparent-static-white-1000);
}
.s2a-button[data-variant="secondary"] {
  background-color: var(--s2-gray-100);
  color: var(--s2-gray-800);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="accent"] {
  background-color: var(--s2-accent-background-color-default);
  color: var(--s2-transparent-static-white-1000);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="secondary"][data-fill-style="outline"] {
  background-color: transparent;
  color: var(--s2-gray-800);
  --s2a-button-bc: var(--s2-gray-300);
}
.s2a-button[data-variant="secondary"]:hover {
  background-color: var(--s2-gray-200);
  color: var(--s2-gray-900);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="secondary"]:active {
  background-color: var(--s2-gray-200);
  color: var(--s2-gray-900);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="secondary"]:focus-visible {
  background-color: var(--s2-gray-200);
  color: var(--s2-gray-900);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="secondary"]:disabled {
  background-color: var(--s2-gray-100);
  color: var(--s2-gray-400);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="accent"]:hover {
  background-color: var(--s2-accent-background-color-hover);
  color: var(--s2-transparent-static-white-1000);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="accent"]:active {
  background-color: var(--s2-accent-background-color-down);
  color: var(--s2-transparent-static-white-1000);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="accent"]:focus-visible {
  background-color: var(--s2-accent-background-color-key-focus);
  color: var(--s2-transparent-static-white-1000);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="accent"]:disabled {
  background-color: var(--s2-gray-100);
  color: var(--s2-gray-400);
  --s2a-button-bc: transparent;
}
.s2a-button[data-variant="secondary"][data-fill-style="outline"]:hover {
  background-color: var(--s2-gray-100);
  color: var(--s2-gray-900);
  --s2a-button-bc: var(--s2-gray-400);
}
.s2a-button[data-variant="secondary"][data-fill-style="outline"]:active {
  background-color: var(--s2-gray-100);
  color: var(--s2-gray-900);
  --s2a-button-bc: var(--s2-gray-400);
}
.s2a-button[data-variant="secondary"][data-fill-style="outline"]:focus-visible {
  background-color: var(--s2-gray-100);
  color: var(--s2-gray-900);
  --s2a-button-bc: var(--s2-gray-400);
}
.s2a-button[data-variant="secondary"][data-fill-style="outline"]:disabled {
  background-color: transparent;
  color: var(--s2-gray-400);
  --s2a-button-bc: var(--s2-gray-300);
}
.s2a-button .icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.s2a-button .icon > svg {
  width: 100%;
  height: 100%;
  display: block;
}
/* merch-card's own: */
.acom-merch-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2-spacing-100);
  color: var(--s2-gray-1000);
}

@media (width >= 768px) {
  .acom-merch-card {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (width >= 1280px) {
  .acom-merch-card {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.acom-merch-card-item {
  display: flex;
  flex-direction: column;
  padding: var(--s2-spacing-75);
  border-radius: var(--s2-corner-radius-800);
  background: var(--s2-gray-50);
}

.acom-merch-card-top {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--s2-spacing-400);
  padding: var(--s2-spacing-400);
  border-radius: 12px;
  background: var(--s2-gray-25);
}

.acom-merch-card .acom-product-lockup-icon {
  inline-size: var(--s2-spacing-400);
  block-size: var(--s2-spacing-400);
}

.acom-merch-card .acom-product-lockup-label {
  font-family: var(--acom-type-label-family);
  font-size: var(--acom-type-label-size);
  line-height: var(--acom-type-label-line);
  font-weight: var(--acom-type-label-weight);
  color: var(--s2-neutral-subdued-content-color-default);
}

.acom-merch-card-copy {
  display: flex;
  flex-direction: column;
  gap: var(--s2-spacing-100);
}

.acom-merch-card-name {
  margin: 0;
  font-family: var(--acom-type-heading-5-family);
  font-size: var(--acom-type-heading-5-size);
  line-height: var(--acom-type-heading-5-line);
  font-weight: var(--acom-type-heading-5-weight);
  letter-spacing: var(--acom-type-heading-5-tracking);
}

.acom-merch-card-description,
.acom-merch-card .s2a-checkbox,
.acom-merch-card-secure,
.acom-merch-card-included-toggle,
.acom-feature-section {
  font-family: var(--acom-type-body-sm-family);
  font-size: var(--acom-type-body-sm-size);
  line-height: var(--acom-type-body-sm-line);
  font-weight: var(--acom-type-body-sm-weight);
}

.acom-merch-card-description p {
  margin: 0;
}

.acom-merch-card-link {
  color: var(--s2-accent-content-color-default);
  text-decoration: underline;
}

.acom-feature-section .acom-merch-card-link {
  color: inherit;
}

.acom-merch-card-link:focus-visible,
.acom-merch-card-included-toggle:focus-visible {
  outline: var(--s2-focus-indicator-thickness) solid var(--s2-focus-indicator-color);
  outline-offset: var(--s2-focus-ring-gap);
}

.acom-merch-card-buy {
  display: flex;
  flex-direction: column;
  gap: var(--s2-spacing-400);
  margin-block-start: auto;
}

.acom-price-group p {
  margin: 0;
}

.acom-price-group {
  font-family: var(--acom-display-font-family);
  font-size: var(--s2-font-size-300);
  line-height: var(--s2-line-height-font-size-300);
  font-weight: var(--s2-black-font-weight);
  letter-spacing: var(--acom-type-heading-5-tracking);
  min-block-size: calc(var(--s2-line-height-font-size-300) + var(--acom-type-body-sm-line));
}

.acom-price-group .price-strikethrough,
.acom-price-group .price-plan-type,
.acom-price-group .price-tax-inclusivity {
  font-family: var(--acom-type-body-sm-family);
  font-size: var(--acom-type-body-sm-size);
  line-height: var(--acom-type-body-sm-line);
  font-weight: var(--acom-type-body-sm-weight);
  color: var(--s2-neutral-subdued-content-color-default);
}

.acom-price-group .price-plan-type {
  display: block;
}

.acom-merch-card .s2a-checkbox {
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  gap: var(--s2-spacing-100);
  cursor: pointer;
}

.acom-merch-card .s2a-checkbox input {
  inline-size: var(--s2-checkbox-control-size-medium);
  block-size: var(--s2-checkbox-control-size-medium);
  margin: var(--s2-spacing-50);
  accent-color: var(--s2-accent-background-color-default);
  flex-shrink: 0;
}

.acom-merch-card .s2a-checkbox .label {
  flex: 1;
  padding-block-start: var(--s2-spacing-25);
  font-family: var(--acom-type-label-family);
  font-size: var(--acom-type-label-size);
  line-height: var(--acom-type-label-line);
  font-weight: var(--acom-type-label-weight);
}

.acom-merch-card .s2a-checkbox [is="inline-price"] {
  display: none;
}

.acom-merch-card-ctas {
  display: flex;
  gap: var(--s2-spacing-100);
}

.acom-merch-card-ctas .s2a-button {
  flex: 1;
}

.acom-merch-card-secure {
  display: flex;
  align-items: center;
  gap: var(--s2-spacing-100);
  inline-size: fit-content;
  margin: 0;
  color: var(--s2-neutral-subdued-content-color-default);
}

.acom-merch-card-secure svg {
  flex-shrink: 0;
}

.acom-merch-card-included-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2-spacing-200);
  padding: var(--s2-spacing-400);
  list-style: none;
  cursor: pointer;
}

.acom-merch-card-included-toggle::-webkit-details-marker {
  display: none;
}

.acom-merch-card-included[open] .acom-merch-card-included-toggle svg {
  transform: scaleY(-1);
}

.acom-merch-card-features {
  display: flex;
  flex-direction: column;
  gap: var(--s2-spacing-400);
  padding: 0 var(--s2-spacing-400) var(--s2-spacing-400);
}

.acom-feature-section {
  display: flex;
  flex-direction: column;
  gap: var(--s2-spacing-200);
}

.acom-feature-section + .acom-feature-section {
  padding-block-start: var(--s2-spacing-400);
  border-block-start: var(--s2-divider-thickness-small) solid var(--s2-gray-200);
}

.acom-feature-section-title {
  display: flex;
  align-items: center;
  gap: var(--s2-spacing-75);
  margin: 0;
  font: inherit;
}

.acom-feature-section-icon {
  flex-shrink: 0;
}

.acom-feature-section-items {
  display: flex;
  flex-direction: column;
  gap: var(--s2-spacing-200);
  margin: 0;
  padding-inline-start: var(--s2-spacing-400);
  list-style: none;
  color: var(--s2-neutral-subdued-content-color-default);
}

.acom-feature-section-items p {
  margin: 0;
}

.acom-merch-card > merch-card {
  display: flex;
  flex-direction: column;
}

.acom-merch-card > merch-card > .acom-merch-card-item {
  flex: 1;
}
`;function I(){if(document.getElementById("acom-merch-card-styles"))return;let a=Object.assign(document.createElement("style"),{id:"acom-merch-card-styles",textContent:`${A}
${q}`});document.head.append(a)}function U(a){for(let r of a.querySelectorAll("a[data-wcs-osi]:not([is])")){let e=document.createElement("a",{is:"checkout-link"});for(let{name:t,value:i}of r.attributes)e.setAttribute(t,i);e.setAttribute("is","checkout-link"),e.append(...r.childNodes),r.replaceWith(e)}for(let r of a.querySelectorAll('span[is="inline-price"]')){let e=document.createElement("span",{is:"inline-price"});for(let{name:t,value:i}of r.attributes)e.setAttribute(t,i);r.replaceWith(e)}}var x=class extends HTMLElement{constructor(){super(),this.filters={},this.size=void 0,this.addEventListener("aem:load",r=>this.hydrate(r)),this.addEventListener("aem:error",()=>{this.failed=!0})}static getFragmentMapping(){}static getCollectionOptions(){}get aemFragment(){return this.querySelector("aem-fragment")}connectedCallback(){I(),this.closest("merch-card-collection")?.classList.add("acom-merch-card")}requestUpdate(){}hydrate(r){if(r.target.nodeName!=="AEM-FRAGMENT")return;let e={id:r.detail.id,...r.detail.fields};if(this.setAttribute("variant",e.variant??""),e.variant!=="pro")return;let t=S(C(e));U(t),this.querySelector(":scope > .acom-merch-card-item")?.remove(),this.append(t),E(t),this.dispatchEvent(new CustomEvent("mas:ready",{bubbles:!0,composed:!0}))}};customElements.get("merch-card")||customElements.define("merch-card",x);export{x as MerchCard};

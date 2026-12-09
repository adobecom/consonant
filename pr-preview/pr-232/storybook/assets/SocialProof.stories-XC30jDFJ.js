import{n as e,r as t}from"./rolldown-runtime-BCiCTKAo.js";import{n,t as r}from"./action-button-e_aF-i2H.js";import"./tokens-B-h0Ygy8.js";import{a as i,o as a}from"./firefly-appicon-256-CR8xYcrx.js";import{n as o,r as s}from"./WhatsNew.stories-BDvTpsTh.js";import"./button.overrides-DqESAf77.js";function c(e){let t=[...e.querySelectorAll(`:scope > div > div`)];return{name:t[0]?.textContent.trim()??``,label:t[1]?.textContent.trim()??``}}function l(e,t){return[...e.querySelectorAll(`.section-metadata > div > div:first-child`)].filter(e=>e.textContent.trim()===`carousel`&&e.nextElementSibling?.textContent.trim()===t).map(e=>e.closest(`.section`)).filter(Boolean)}function u(e){let t=e.querySelector(`blockquote :is(h1, h2, h3, h4, h5, h6, p)`)??e.querySelector(`blockquote`),n=[...e.querySelectorAll(`p`)].filter(e=>!t?.contains(e)),r=e.querySelector(`a`);return{quote:t,name:n.find(e=>e.querySelector(`strong`)&&!e.querySelector(`a`))??null,title:n.find(e=>!e.querySelector(`strong, a`)&&e.textContent.trim())??null,link:r,solid:/#_button-fill\b/.test(r?.getAttribute(`href`)??``)}}function d(e){let t=e?.firstChild,n=t?.nodeType===3&&/^\s*(\p{Pi}|["„‚「『｢﹁﹃＂⹂])/u.exec(t.textContent);n&&(t.textContent=t.textContent.slice(n[0].length),e.prepend(g(`span`,`acom-sp-open-quote`,n[1])))}function f(e){let{quote:t,name:n,title:r,link:a,solid:o}=u(e),s=g(`div`,`acom-sp-said`);if(t){let e=g(`blockquote`,`acom-sp-quote`);t.classList.add(`acom-sp-quote-text`),d(t),e.append(t),s.append(e)}let c=g(`div`,`acom-sp-who`);n&&(n.className=`acom-sp-name`,n.replaceChildren(n.textContent.trim()),c.append(n)),r&&(r.className=`acom-sp-title`,c.append(r)),c.childElementCount&&s.append(c);let l=g(`div`,`acom-sp-copy`);if(l.append(s),a){a.setAttribute(`href`,a.getAttribute(`href`).replace(/#_button-fill\b/,``));let e=g(`p`,`acom-sp-cta`);e.append(a.closest(`em`)??a),l.append(e);let[t]=i(e,{size:`l`,staticColor:`white`,variant:`primary`,cues:{EM:{fillStyle:o?`fill`:`outline`}}});t&&(t.parentElement.nodeName===`EM`&&t.parentElement.replaceWith(t),t.dataset.treatment=o?`cta-solid`:`cta`)}e.replaceChildren(l),e.dataset.acomBuilt=`social-proof`}function p(e){let{name:t,label:n}=c(e),i=l(e.closest(`.fragment, main`)??document,t);if(e.replaceChildren(),i.length<2)return e;let a=i.length;e.setAttribute(`role`,`group`),e.setAttribute(`aria-roledescription`,`carousel`),n&&e.setAttribute(`aria-label`,n),i.forEach((e,t)=>{e.classList.add(`acom-sp-slide`),e.setAttribute(`role`,`group`),e.setAttribute(`aria-roledescription`,`slide`),e.setAttribute(`aria-label`,`${t+1} of ${a}`);let n=e.querySelector(`:scope > .rich-content`);n&&f(n)});let o=g(`div`,`acom-sp-sr`);o.setAttribute(`aria-live`,`polite`),o.setAttribute(`aria-atomic`,`true`);let s=g(`div`,`acom-sp-track`);s.append(i[a-1],...i.slice(0,-1));let u=[`prev`,`next`].map(e=>{let t=g(`button`,`acom-sp-arrow acom-sp-${e}`,m);return t.type=`button`,t.setAttribute(`aria-label`,e===`prev`?`Previous slide`:`Next slide`),r(t,{size:`l`,staticColor:`white`}),t.dataset.treatment=`carousel-arrow`,t}),d=g(`ul`,`acom-dot-pagination`);d.append(...i.map((e,t)=>g(`li`,`acom-dot-pagination-dot`,`<span class="acom-sp-sr">Slide ${t+1} of ${a}</span>`))),e.append(o,u[0],s,u[1],d);let p=0,_=!1,v=()=>getComputedStyle(e).direction===`rtl`,y=()=>{let e=v()?-1:1;[...s.children].forEach((t,n)=>{t.inert=n!==1,t.style.setProperty(`--acom-sp-side`,(n-1)*e)}),[...d.children].forEach((e,t)=>{e.dataset.state=t===p?`active`:`inactive`,e.toggleAttribute(`aria-current`,t===p)})},b=e=>{_||(s.childElementCount<4&&s.append(...[...s.children].map(e=>{let t=e.cloneNode(!0);return t.removeAttribute(`aria-label`),t.setAttribute(`aria-hidden`,`true`),t.querySelectorAll(`[id]`).forEach(e=>e.removeAttribute(`id`)),t})),e>0?s.append(s.firstElementChild):s.prepend(s.lastElementChild),p=(p+e+a)%a,y(),o.textContent=`Slide ${p+1} of ${a}`,!h()&&s.offsetWidth&&(_=!0,s.classList.add(`acom-sp-jump`),s.style.setProperty(`--acom-sp-shift`,e),s.getBoundingClientRect(),s.classList.remove(`acom-sp-jump`),s.style.setProperty(`--acom-sp-shift`,0)))};s.addEventListener(`transitionend`,e=>{e.target===s&&(_=!1)}),s.addEventListener(`transitioncancel`,e=>{e.target===s&&(_=!1)}),u[0].addEventListener(`click`,()=>b(-1)),u[1].addEventListener(`click`,()=>b(1)),e.addEventListener(`keydown`,e=>{e.key===`ArrowLeft`&&b(v()?1:-1),e.key===`ArrowRight`&&b(v()?-1:1)});let x=null;return s.addEventListener(`pointerdown`,e=>{e.target.closest(`a`)||(x=e.clientX)}),s.addEventListener(`pointerup`,e=>{if(x==null)return;let t=e.clientX-x;x=null,Math.abs(t)>100&&b(t<0===v()?-1:1)}),new ResizeObserver(()=>{let t=s.children[1];t?.offsetWidth&&e.style.setProperty(`--acom-sp-grow`,e.offsetWidth/t.offsetWidth)}).observe(e),y(),e}var m,h,g;function _(){return(_=e((()=>{a(),n(),m=`<svg aria-hidden="true" width="11" height="9" viewBox="0 0 11 9"><path fill="currentColor" d="M0 4.44c0-.4.32-.71.71-.71h7.75L5.94 1.21a.71.71 0 0 1 1-1l3.73 3.73c.28.27.28.72 0 1L6.95 8.67a.71.71 0 0 1-1-1l2.51-2.52H.71A.71.71 0 0 1 0 4.44Z"/></svg>`,h=()=>matchMedia(`(prefers-reduced-motion: reduce)`).matches,g=(e,t,n=``)=>Object.assign(document.createElement(e),{className:t,innerHTML:n})})))()}var v;function y(){return(y=e((()=>{v=`
<div>
  <div class="carousel-c2">
    <div>
      <div>homepage-carousel</div>
      <div>Customer testimonials</div>
    </div>
  </div>
  <div class="section-metadata">
    <div>
      <div>style</div>
      <div>spacing-3xl-bottom</div>
    </div>
    <div>
      <div>background</div>
      <div>white</div>
    </div>
  </div>
</div>
<div>
  <div class="rich-content dark button-lg">
    <div>
      <div>
        <blockquote>
          <h3 id="what-i-love-about-firefly-is-being-able-to-move-between-image-video-and-audio-without-breaking-the-creative-flow">"What I love about Firefly is being able to move between image, video, and audio without breaking the creative flow."</h3>
        </blockquote>
        <p><strong>Magdiel Lopez</strong></p>
        <p>Visual artist</p>
        <p><em><a href="https://www.adobe.com/products/firefly.html#_button-fill">Explore Firefly</a></em></p>
      </div>
    </div>
  </div>
  <div class="section-metadata">
    <div>
      <div>background</div>
      <div>
        <picture>
          <source type="image/webp" srcset="./media_151d8ffdc9f72d7f883772918f65a3e699c2c450f.png?width=2000&#x26;format=webply&#x26;optimize=medium" media="(min-width: 600px)">
          <source type="image/webp" srcset="./media_151d8ffdc9f72d7f883772918f65a3e699c2c450f.png?width=750&#x26;format=webply&#x26;optimize=medium">
          <source type="image/png" srcset="./media_151d8ffdc9f72d7f883772918f65a3e699c2c450f.png?width=2000&#x26;format=png&#x26;optimize=medium" media="(min-width: 600px)">
          <img loading="lazy" alt="" src="./media_151d8ffdc9f72d7f883772918f65a3e699c2c450f.png?width=750&#x26;format=png&#x26;optimize=medium" width="654" height="1084">
        </picture>
      </div>
      <div>
        <picture>
          <source type="image/webp" srcset="./media_119f9c4cc1c2ed92b20f9b5d09bdb45a5f9f4e3d1.png?width=2000&#x26;format=webply&#x26;optimize=medium" media="(min-width: 600px)">
          <source type="image/webp" srcset="./media_119f9c4cc1c2ed92b20f9b5d09bdb45a5f9f4e3d1.png?width=750&#x26;format=webply&#x26;optimize=medium">
          <source type="image/png" srcset="./media_119f9c4cc1c2ed92b20f9b5d09bdb45a5f9f4e3d1.png?width=2000&#x26;format=png&#x26;optimize=medium" media="(min-width: 600px)">
          <img loading="lazy" alt="" src="./media_119f9c4cc1c2ed92b20f9b5d09bdb45a5f9f4e3d1.png?width=750&#x26;format=png&#x26;optimize=medium" width="2960" height="1648">
        </picture>
      </div>
    </div>
    <div>
      <div>carousel</div>
      <div>homepage-carousel</div>
    </div>
  </div>
</div>
<div>
  <div class="rich-content dark button-lg">
    <div>
      <div>
        <blockquote>
          <h3 id="creative-cloud-lets-me-create-effortlessly-and-allows-me-to-focus-on-whats-important">"Creative Cloud lets me create effortlessly and allows me to focus on what's important."</h3>
        </blockquote>
        <p><strong>Antoni Sendra</strong></p>
        <p>Filmmaker</p>
        <p><em><a href="https://www.adobe.com/creativecloud/plans.html#_button-fill">See all plans</a></em></p>
      </div>
    </div>
  </div>
  <div class="section-metadata">
    <div>
      <div>background</div>
      <div>
        <picture>
          <source type="image/webp" srcset="./media_127b44845b27211a3891163fd7c9bac8b3a315041.png?width=2000&#x26;format=webply&#x26;optimize=medium" media="(min-width: 600px)">
          <source type="image/webp" srcset="./media_127b44845b27211a3891163fd7c9bac8b3a315041.png?width=750&#x26;format=webply&#x26;optimize=medium">
          <source type="image/png" srcset="./media_127b44845b27211a3891163fd7c9bac8b3a315041.png?width=2000&#x26;format=png&#x26;optimize=medium" media="(min-width: 600px)">
          <img loading="lazy" alt="" src="./media_127b44845b27211a3891163fd7c9bac8b3a315041.png?width=750&#x26;format=png&#x26;optimize=medium" width="654" height="1084">
        </picture>
      </div>
      <div>
        <picture>
          <source type="image/webp" srcset="./media_1772795b42db5e5242745f598cdf4d4140caca502.png?width=2000&#x26;format=webply&#x26;optimize=medium" media="(min-width: 600px)">
          <source type="image/webp" srcset="./media_1772795b42db5e5242745f598cdf4d4140caca502.png?width=750&#x26;format=webply&#x26;optimize=medium">
          <source type="image/png" srcset="./media_1772795b42db5e5242745f598cdf4d4140caca502.png?width=2000&#x26;format=png&#x26;optimize=medium" media="(min-width: 600px)">
          <img loading="lazy" alt="" src="./media_1772795b42db5e5242745f598cdf4d4140caca502.png?width=750&#x26;format=png&#x26;optimize=medium" width="2960" height="1648">
        </picture>
      </div>
    </div>
    <div>
      <div>carousel</div>
      <div>homepage-carousel</div>
    </div>
  </div>
</div>
<div>
  <div class="rich-content dark button-lg">
    <div>
      <div>
        <blockquote>
          <h4 id="with-acrobat-i-can-summarize-key-contract-details-in-seconds">“With Acrobat, I can summarize key contract details in seconds.”</h4>
        </blockquote>
        <p><strong>Angi Ciccarelli</strong></p>
        <p>Real Estate Agent</p>
        <p><em><a href="https://www.adobe.com/creativecloud/plans.html#filter=acrobat#_button-fill">See all plans</a></em></p>
      </div>
    </div>
  </div>
  <div class="section-metadata">
    <div>
      <div>background</div>
      <div>
        <picture>
          <source type="image/webp" srcset="./media_138ec8409385ca8acf9a868d2f5a3f1c508ffab55.png?width=2000&#x26;format=webply&#x26;optimize=medium" media="(min-width: 600px)">
          <source type="image/webp" srcset="./media_138ec8409385ca8acf9a868d2f5a3f1c508ffab55.png?width=750&#x26;format=webply&#x26;optimize=medium">
          <source type="image/png" srcset="./media_138ec8409385ca8acf9a868d2f5a3f1c508ffab55.png?width=2000&#x26;format=png&#x26;optimize=medium" media="(min-width: 600px)">
          <img loading="lazy" alt="" src="./media_138ec8409385ca8acf9a868d2f5a3f1c508ffab55.png?width=750&#x26;format=png&#x26;optimize=medium" width="654" height="1084">
        </picture>
      </div>
      <div>
        <picture>
          <source type="image/webp" srcset="./media_1ce404e84263acdfe906af985ad3a30791c126c05.png?width=2000&#x26;format=webply&#x26;optimize=medium" media="(min-width: 600px)">
          <source type="image/webp" srcset="./media_1ce404e84263acdfe906af985ad3a30791c126c05.png?width=750&#x26;format=webply&#x26;optimize=medium">
          <source type="image/png" srcset="./media_1ce404e84263acdfe906af985ad3a30791c126c05.png?width=2000&#x26;format=png&#x26;optimize=medium" media="(min-width: 600px)">
          <img loading="lazy" alt="" src="./media_1ce404e84263acdfe906af985ad3a30791c126c05.png?width=750&#x26;format=png&#x26;optimize=medium" width="2960" height="1648">
        </picture>
      </div>
    </div>
    <div>
      <div>carousel</div>
      <div>homepage-carousel</div>
    </div>
  </div>
</div>
`})))()}var b=t({Default:()=>D,LiveAdobeCom:()=>O,Phone:()=>k,__namedExportsOrder:()=>A,default:()=>E,renderSocialProof:()=>T}),x,S,C,w,T,E,D,O,k,A;function j(){return(j=e((()=>{_(),y(),o(),x=`https://www.adobe.com/homepage/fragments/loggedout/redesign/default/customer-testimonials/`,S=Object.assign({}),C=e=>Object.entries(S).find(([t])=>t.endsWith(`/${e.split(/[?#]/)[0].split(`/`).pop()}`))?.[1],w=`data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='3'%3E%3Crect width='4' height='3' fill='%23505050'/%3E%3C/svg%3E`,T=({media:e=`none`,tag:t=`main`}={})=>{let n=new DOMParser().parseFromString(v,`text/html`),r=document.createElement(t);r.className=t===`main`?`acom-story-milo`:`acom-story-milo fragment`,r.append(s());for(let t of[...n.body.children]){let n=Object.assign(document.createElement(`div`),{className:`section`});n.append(...t.children);let i=[...n.querySelectorAll(`.section-metadata > div > div:first-child`)],a=e=>i.find(t=>t.textContent.trim()===e)?.nextElementSibling;a(`style`)?.textContent.split(`,`).map(e=>e.trim()).filter(Boolean).forEach(e=>n.classList.add(e)),a(`background`)&&!a(`background`).querySelector(`picture`)&&a(`background`).textContent.trim()===`white`&&(n.style.background=`var(--s2-gray-25)`);let o=a(`background`)?.parentElement,s=o?[...o.querySelectorAll(`picture`)]:[];if(s.length){s.forEach((t,n)=>{t.className=n===0&&s.length>1?`mobile-only`:`tablet-only desktop-only`,t.querySelectorAll(`source`).forEach(e=>e.remove());let r=t.querySelector(`img`),i=r.getAttribute(`src`);r.src=e===`live`?C(i)??new URL(i.split(`?`)[0],x).href:w});let t=Object.assign(document.createElement(`div`),{className:`section-background`});t.append(...s),n.prepend(t),n.classList.add(`has-background`)}r.append(n)}let i=r.querySelector(`.carousel-c2`);return i.classList.add(`acom-social-proof`),p(i),r.querySelectorAll(`.section-metadata`).forEach(e=>e.remove()),r},E={title:`adobe.com/Blocks/Social Proof`,parameters:{layout:`fullscreen`,docs:{description:{component:`The homepage's customer testimonials: a looping carousel of photo slides, each with a quote (title-2), the person's name and title, and a white button. Previous and next (the shared action button, carousel-arrow treatment) and the dots show from 768 up; phones swipe. The left and right arrow keys move it, a polite live region says which slide shows, and slides that aren't showing are out of the tab order. A move is one 500ms glide on translate; nothing glides under reduced motion.`}}},args:{media:`none`},argTypes:{media:{control:`inline-radio`,options:[`none`,`live`],description:`none: today's content over flat pictures. live: the real pictures from adobe.com.`}},render:T,excludeStories:[`renderSocialProof`]},D={name:`Content only`},O={name:`Live adobe.com`,args:{media:`live`},parameters:{docs:{description:{story:`Social Proof as adobe.com shows it, from the fragment fetched 2026-12-08.`}}}},k={args:{media:`live`},globals:{viewport:{value:`phone390`}},parameters:{viewport:{options:{phone390:{name:`390 — Phone`,styles:{width:`390px`,height:`844px`},type:`mobile`}}}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  name: 'Content only'
}`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  name: 'Live adobe.com',
  args: {
    media: 'live'
  },
  parameters: {
    docs: {
      description: {
        story: 'Social Proof as adobe.com shows it, from the fragment fetched 2026-12-08.'
      }
    }
  }
}`,...O.parameters?.docs?.source}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  args: {
    media: 'live'
  },
  globals: {
    viewport: {
      value: 'phone390'
    }
  },
  parameters: {
    viewport: {
      options: {
        phone390: {
          name: '390 — Phone',
          styles: {
            width: '390px',
            height: '844px'
          },
          type: 'mobile'
        }
      }
    }
  }
}`,...k.parameters?.docs?.source}}},A=[`renderSocialProof`,`Default`,`LiveAdobeCom`,`Phone`]})))()}export{j as n,T as r,b as t};
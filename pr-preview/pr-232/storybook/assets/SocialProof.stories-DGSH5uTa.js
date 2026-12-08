import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import{n as t,t as n}from"./action-button-e_aF-i2H.js";import"./tokens-BaidF-1z.js";import{n as r,t as i}from"./button-DpQywCt2.js";import{n as a,r as o}from"./WhatsNew.stories-CvwE3Osf.js";function s(e){let t=[...e.querySelectorAll(`:scope > div > div`)];return{name:t[0]?.textContent.trim()??``,label:t[1]?.textContent.trim()??``}}function c(e,t){return[...e.querySelectorAll(`.section-metadata > div > div:first-child`)].filter(e=>e.textContent.trim()===`carousel`&&e.nextElementSibling?.textContent.trim()===t).map(e=>e.closest(`.section`)).filter(Boolean)}function l(e){let t=e.querySelector(`blockquote :is(h1, h2, h3, h4, h5, h6, p)`)??e.querySelector(`blockquote`),n=[...e.querySelectorAll(`p`)].filter(e=>!t?.contains(e)),r=e.querySelector(`a`);return{quote:t,name:n.find(e=>e.querySelector(`strong`)&&!e.querySelector(`a`))??null,title:n.find(e=>!e.querySelector(`strong, a`)&&e.textContent.trim())??null,link:r,solid:/#_button-fill\b/.test(r?.getAttribute(`href`)??``)}}function u(e){let t=e?.firstChild,n=t?.nodeType===3&&/^\s*(\p{Pi}|["„‚「『｢﹁﹃＂⹂])/u.exec(t.textContent);n&&(t.textContent=t.textContent.slice(n[0].length),e.prepend(h(`span`,`acom-sp-open-quote`,n[1])))}function d(e){let{quote:t,name:n,title:r,link:a,solid:o}=l(e),s=h(`div`,`acom-sp-said`);if(t){let e=h(`blockquote`,`acom-sp-quote`);t.classList.add(`acom-sp-quote-text`),u(t),e.append(t),s.append(e)}let c=h(`div`,`acom-sp-who`);n&&(n.className=`acom-sp-name`,n.replaceChildren(n.textContent.trim()),c.append(n)),r&&(r.className=`acom-sp-title`,c.append(r)),c.childElementCount&&s.append(c);let d=h(`div`,`acom-sp-copy`);if(d.append(s),a){a.setAttribute(`href`,a.getAttribute(`href`).replace(/#_button-fill\b/,``));let e=h(`p`,`acom-sp-cta`);e.append(a.closest(`em`)??a),d.append(e);let[t]=i(e,{size:`l`,staticColor:`white`,variant:`primary`,cues:{EM:{fillStyle:o?`fill`:`outline`}}});t&&(t.parentElement.nodeName===`EM`&&t.parentElement.replaceWith(t),t.dataset.treatment=o?`cta-solid`:`cta`)}e.replaceChildren(d),e.dataset.acomBuilt=`social-proof`}function f(e){let{name:t,label:r}=s(e),i=c(e.closest(`.fragment, main`)??document,t);if(e.replaceChildren(),i.length<2)return e;let a=i.length;e.setAttribute(`role`,`group`),e.setAttribute(`aria-roledescription`,`carousel`),r&&e.setAttribute(`aria-label`,r),i.forEach((e,t)=>{e.classList.add(`acom-sp-slide`),e.setAttribute(`role`,`group`),e.setAttribute(`aria-roledescription`,`slide`),e.setAttribute(`aria-label`,`${t+1} of ${a}`);let n=e.querySelector(`:scope > .rich-content`);n&&d(n)});let o=h(`div`,`acom-sp-sr`);o.setAttribute(`aria-live`,`polite`),o.setAttribute(`aria-atomic`,`true`);let l=h(`div`,`acom-sp-track`);l.append(i[a-1],...i.slice(0,-1));let u=[`prev`,`next`].map(e=>{let t=h(`button`,`acom-sp-arrow acom-sp-${e}`,p);return t.type=`button`,t.setAttribute(`aria-label`,e===`prev`?`Previous slide`:`Next slide`),n(t,{size:`l`,staticColor:`white`}),t.dataset.treatment=`carousel-arrow`,t}),f=h(`ul`,`acom-dot-pagination`);f.append(...i.map((e,t)=>h(`li`,`acom-dot-pagination-dot`,`<span class="acom-sp-sr">Slide ${t+1} of ${a}</span>`))),e.append(o,u[0],l,u[1],f);let g=0,_=!1,v=()=>getComputedStyle(e).direction===`rtl`,y=()=>{let e=v()?-1:1;[...l.children].forEach((t,n)=>{t.inert=n!==1,t.style.setProperty(`--acom-sp-side`,(n-1)*e)}),[...f.children].forEach((e,t)=>{e.dataset.state=t===g?`active`:`inactive`,e.toggleAttribute(`aria-current`,t===g)})},b=e=>{_||(l.childElementCount<4&&l.append(...[...l.children].map(e=>{let t=e.cloneNode(!0);return t.removeAttribute(`aria-label`),t.setAttribute(`aria-hidden`,`true`),t.querySelectorAll(`[id]`).forEach(e=>e.removeAttribute(`id`)),t})),e>0?l.append(l.firstElementChild):l.prepend(l.lastElementChild),g=(g+e+a)%a,y(),o.textContent=`Slide ${g+1} of ${a}`,!m()&&l.offsetWidth&&(_=!0,l.classList.add(`acom-sp-jump`),l.style.setProperty(`--acom-sp-shift`,e),l.getBoundingClientRect(),l.classList.remove(`acom-sp-jump`),l.style.setProperty(`--acom-sp-shift`,0)))};l.addEventListener(`transitionend`,e=>{e.target===l&&(_=!1)}),l.addEventListener(`transitioncancel`,e=>{e.target===l&&(_=!1)}),u[0].addEventListener(`click`,()=>b(-1)),u[1].addEventListener(`click`,()=>b(1)),e.addEventListener(`keydown`,e=>{e.key===`ArrowLeft`&&b(v()?1:-1),e.key===`ArrowRight`&&b(v()?-1:1)});let x=null;return l.addEventListener(`pointerdown`,e=>{e.target.closest(`a`)||(x=e.clientX)}),l.addEventListener(`pointerup`,e=>{if(x==null)return;let t=e.clientX-x;x=null,Math.abs(t)>100&&b(t<0===v()?-1:1)}),new ResizeObserver(()=>{let t=l.children[1];t?.offsetWidth&&e.style.setProperty(`--acom-sp-grow`,e.offsetWidth/t.offsetWidth)}).observe(e),y(),e}var p,m,h;function g(){return(g=e((()=>{r(),t(),p=`<svg aria-hidden="true" width="11" height="9" viewBox="0 0 11 9"><path fill="currentColor" d="M0 4.44c0-.4.32-.71.71-.71h7.75L5.94 1.21a.71.71 0 0 1 1-1l3.73 3.73c.28.27.28.72 0 1L6.95 8.67a.71.71 0 0 1-1-1l2.51-2.52H.71A.71.71 0 0 1 0 4.44Z"/></svg>`,m=()=>matchMedia(`(prefers-reduced-motion: reduce)`).matches,h=(e,t,n=``)=>Object.assign(document.createElement(e),{className:t,innerHTML:n})})))()}var _;function v(){return(v=e((()=>{_=`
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
`})))()}var y,b,x,S,C,w,T,E,D,O;function k(){return(k=e((()=>{g(),v(),a(),y=`https://www.adobe.com/homepage/fragments/loggedout/redesign/default/customer-testimonials/`,b=Object.assign({}),x=e=>Object.entries(b).find(([t])=>t.endsWith(`/${e.split(/[?#]/)[0].split(`/`).pop()}`))?.[1],S=`data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='3'%3E%3Crect width='4' height='3' fill='%23505050'/%3E%3C/svg%3E`,C=({media:e=`none`,tag:t=`main`}={})=>{let n=new DOMParser().parseFromString(_,`text/html`),r=document.createElement(t);r.className=`acom-story-milo`,r.append(o());for(let t of[...n.body.children]){let n=Object.assign(document.createElement(`div`),{className:`section`});n.append(...t.children);let i=[...n.querySelectorAll(`.section-metadata > div > div:first-child`)].find(e=>e.textContent.trim()===`background`)?.parentElement,a=i?[...i.querySelectorAll(`picture`)]:[];if(a.length){a.forEach((t,n)=>{t.className=n===0&&a.length>1?`mobile-only`:`tablet-only desktop-only`,t.querySelectorAll(`source`).forEach(e=>e.remove());let r=t.querySelector(`img`),i=r.getAttribute(`src`);r.src=e===`live`?x(i)??new URL(i.split(`?`)[0],y).href:S});let t=Object.assign(document.createElement(`div`),{className:`section-background`});t.append(...a),n.prepend(t),n.classList.add(`has-background`)}r.append(n)}let i=r.querySelector(`.carousel-c2`);return i.classList.add(`acom-social-proof`),f(i),r.querySelectorAll(`.section-metadata`).forEach(e=>e.remove()),r},w={title:`adobe.com/Blocks/Social Proof`,parameters:{layout:`fullscreen`,docs:{description:{component:`The homepage's customer testimonials: a looping carousel of photo slides, each with a quote (title-2), the person's name and title, and a white button. Previous and next (the shared action button, carousel-arrow treatment) and the dots show from 768 up; phones swipe. The left and right arrow keys move it, a polite live region says which slide shows, and slides that aren't showing are out of the tab order. A move is one 500ms glide on translate; nothing glides under reduced motion.`}}},args:{media:`none`},argTypes:{media:{control:`inline-radio`,options:[`none`,`live`],description:`none: today's content over flat pictures. live: the real pictures from adobe.com.`}},render:C,excludeStories:[`renderSocialProof`]},T={name:`Content only`},E={name:`Live adobe.com`,args:{media:`live`},parameters:{docs:{description:{story:`Social Proof as adobe.com shows it, from the fragment fetched 2026-12-08.`}}}},D={args:{media:`live`},globals:{viewport:{value:`phone390`}},parameters:{viewport:{options:{phone390:{name:`390 — Phone`,styles:{width:`390px`,height:`844px`},type:`mobile`}}}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  name: 'Content only'
}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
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
}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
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
}`,...D.parameters?.docs?.source}}},O=[`renderSocialProof`,`Default`,`LiveAdobeCom`,`Phone`]})))()}k();export{T as Default,E as LiveAdobeCom,D as Phone,O as __namedExportsOrder,w as default,C as renderSocialProof};
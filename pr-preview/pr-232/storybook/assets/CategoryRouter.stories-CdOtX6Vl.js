import{n as e,r as t}from"./rolldown-runtime-BCiCTKAo.js";import"./tokens-B-h0Ygy8.js";import{n,t as r}from"./product-lockup-B0Nz4Suz.js";import{i,n as a,r as o,t as s}from"./firefly-appicon-256-CR8xYcrx.js";import{a as c,n as l,o as u,r as d}from"./WhatsNew.stories-BDvTpsTh.js";import{i as f,n as p,r as m,t as h}from"./experience-cloud-logo-CfVgcZct.js";function g(){return(g=e((()=>{})))()}function _(e,t={},n=``){let r=document.createElement(e);for(let[e,n]of Object.entries(t))n!=null&&r.setAttribute(e,n);return n&&(r.innerHTML=n),r}function v(e){let[t,n]=e.children,r=[...t?.children??[]],i=r.find(e=>e.querySelector(`img, a[href$=".svg"]`)),a=t?.querySelector(`h1, h2, h3, h4, h5, h6`),o=r.slice(0,r.indexOf(a)).filter(e=>e!==i),s=r.slice(r.indexOf(a)+1),c=s.findLast(e=>e.querySelector(`a`)),l=i?.querySelector(`img`),u=i?.querySelector(`a[href$=".svg"]`),d=n?.querySelector(`video`),f=n?.querySelector(`a[data-video-poster]`),p=f?Object.assign(document.createElement(`template`),{innerHTML:f.dataset.videoPoster}).content:null,m=n?.querySelector(`img`)??p?.querySelector(`img`);return{icon:l?.getAttribute(`src`)??u?.getAttribute(`href`)??null,category:o.map(e=>e.textContent.trim()).join(` `).trim(),title:a?.textContent.trim()??``,description:s.filter(e=>e!==c).map(e=>e.textContent.trim()).join(` `).trim(),href:c?.querySelector(`a`)?.getAttribute(`href`)??null,poster:d?.getAttribute(`poster`)??m?.getAttribute(`src`)??null,video:d?.dataset.videoSource??d?.querySelector(`source`)?.getAttribute(`src`)??n?.querySelector(`a[href$=".mp4"]`)?.getAttribute(`href`)??T(m?.getAttribute(`alt`))}}function y(e,t){let n=_(`a`,{class:`acom-cr-card`,href:e.href,"daa-ll":`${e.category.slice(0,20)}-${t+1}--${e.title.slice(0,20)}`}),i=_(`span`,{class:`acom-cr-lockup`});e.icon&&i.append(_(`img`,{src:e.icon,alt:``,loading:`lazy`,width:`24`,height:`24`})),i.append(e.category),r(i),i.querySelector(`.acom-product-lockup-icon`)?.classList.add(`acom-cr-icon`),i.querySelector(`.acom-product-lockup-label`).classList.add(`acom-cr-label`);let a=_(`span`,{class:`acom-cr-media`});if(e.video){let t=_(`video`,{class:`acom-cr-video`,muted:``,playsinline:``,loop:``,preload:`none`,"aria-hidden":`true`,tabindex:`-1`});t.muted=!0,t.dataset.src=e.video,t.dataset.poster=e.poster??``,a.append(t)}else e.poster&&a.append(_(`img`,{class:`acom-cr-poster`,src:e.poster,alt:``,loading:`lazy`}));let o=_(`span`,{class:`acom-cr-copy`}),s=_(`h3`,{class:`acom-cr-title`});if(s.textContent=e.title,o.append(s),e.description){let t=_(`span`,{class:`acom-cr-description`});t.textContent=e.description,o.append(t)}return o.append(_(`span`,{class:`acom-cr-arrow`,"aria-hidden":`true`},C)),n.append(i,a,o),n}function b(e){let t=e.querySelector(`video`);t&&!w()&&(t.querySelector(`source`)||t.append(_(`source`,{src:t.dataset.src,type:`video/mp4`})),t.play().catch(()=>{}))}function x(e){let t=e.querySelector(`video`);t&&!t.paused&&(t.pause(),t.currentTime=0)}function S(e){let t=[...e.children],n=t.find(E),r=t.filter(e=>e!==n).map(v).filter(e=>e.title),i=_(`ul`,{class:`acom-cr-list`}),a=new ResizeObserver(e=>e.forEach(e=>e.target.style.setProperty(`--cr-h`,`${e.contentRect.height}px`)));r.forEach((e,t)=>{let n=_(`li`,{class:`acom-cr-item`}),r=y(e,t);r.addEventListener(`pointerenter`,()=>b(r)),r.addEventListener(`pointerleave`,()=>x(r)),r.addEventListener(`focus`,()=>b(r)),r.addEventListener(`blur`,()=>x(r)),n.append(r),a.observe(n),i.append(n)}),e.replaceChildren(i);let o=matchMedia(`(width < 768px)`),s=new Set,c=new IntersectionObserver(e=>{if(!o.matches)return;e.forEach(e=>s[e.isIntersecting?`add`:`delete`](e.target));let t=[...i.children].findLast(e=>s.has(e));for(let e of i.children)(e===t?b:x)(e.firstChild)},{threshold:.6});for(let e of i.children)c.observe(e);let l=new IntersectionObserver(e=>e.forEach(e=>{if(!e.isIntersecting)return;let t=e.target.querySelector(`video`);t&&!t.poster&&(t.poster=t.dataset.poster),l.unobserve(e.target)}),{rootMargin:`100%`});for(let e of i.children)l.observe(e);let u=n?.firstElementChild;return u&&(u.className=`acom-cr-intro`,u.querySelector(`h1, h2`).classList.add(`acom-cr-heading`),u.querySelectorAll(`p`).forEach(e=>e.classList.add(`acom-cr-intro-body`)),e.before(u)),e.classList.add(`acom-cr`),e}var C,w,T,E;function D(){return(D=e((()=>{n(),C=`<svg aria-hidden="true" width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1 4h6M4.5 1.5 7 4 4.5 6.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,w=()=>matchMedia(`(prefers-reduced-motion: reduce)`).matches,T=(e=``)=>/^\s*(\S+\.mp4(\?\S*)?)\s*(\||$)/.exec(e)?.[1]??null,E=e=>e.children.length===1&&!!e.querySelector(`h1, h2`)&&!e.querySelector(`h3`)})))()}var O;function k(){return(k=e((()=>{O=`
<div>
  <div class="rich-content center container wide body-lg parallax-line-height">
    <div>
      <div>
        <h2 id="everything-you-need-to-make-anything">Everything you need to make anything.</h2>
        <p>Whether you're a student, social influencer, creative professional, performance marketer, or global brand, Adobe has the apps you need to make it happen.</p>
      </div>
    </div>
  </div>
  <div class="section-metadata">
    <div>
      <div>style</div>
      <div>rounded-corners-top, spacing-xl-top, spacing-xs-bottom</div>
    </div>
    <div>
      <div>background</div>
      <div>#fff</div>
    </div>
  </div>
</div>
<div>
  <div class="elastic-carousel parallax-move-up">
    <div>
      <div>
        <p><a href="/federal/assets/svgs/creative-cloud.svg">https://main--federal--adobecom.aem.page/federal/assets/svgs/creative-cloud.svg | Adobe Creative Cloud</a></p>
        <p>Creativity and design</p>
        <h3 id="create-with-the-top-tools">Create with the top tools.</h3>
        <p>Do it all with industry-leading apps for design, photo, video, and creative AI.</p>
        <p><a href="http://www.adobe.com/creativecloud/creativity-and-design.html">http://www.adobe.com/creativecloud/creativity-and-design.html | Adobe products</a></p>
      </div>
      <div>
        <picture>
          <source type="image/webp" srcset="./media_123c15ca5b250c113b7f1027f0513ea6226f725cc.png?width=2000&#x26;format=webply&#x26;optimize=medium" media="(min-width: 600px)">
          <source type="image/webp" srcset="./media_123c15ca5b250c113b7f1027f0513ea6226f725cc.png?width=750&#x26;format=webply&#x26;optimize=medium">
          <source type="image/png" srcset="./media_123c15ca5b250c113b7f1027f0513ea6226f725cc.png?width=2000&#x26;format=png&#x26;optimize=medium" media="(min-width: 600px)">
          <img loading="lazy" alt="https://main--upp--adobecom.aem.page/homepage/assets/video/sr/08-new/media_1015235c08232d2dba2550dcce0c73ba0fcc7ce5a.mp4 | A dramatic photo of a woman runner is opened in Photoshop, where the Select Subject feature instantly finds her outline in fine detail." src="./media_123c15ca5b250c113b7f1027f0513ea6226f725cc.png?width=750&#x26;format=png&#x26;optimize=medium" width="992" height="788">
        </picture><a href="./media_135af7f5f362245e4b0d9e1131ef1413367b497ab.mp4">https://main--upp--adobecom.aem.page/homepage/assets/video/sr/08-new/media_135af7f5f362245e4b0d9e1131ef1413367b497ab.mp4</a>
      </div>
    </div>
    <div>
      <div>
        <p><a href="/federal/assets/svgs/firefly-appicon-256.svg">https://main--federal--adobecom.aem.page/federal/assets/svgs/firefly-appicon-256.svg | Adobe Firefly</a></p>
        <p>Content creation</p>
        <h3 id="generate-stunning-content-easily">Generate stunning content easily.</h3>
        <p>Quickly create and edit images, video, and audio with creative AI.</p>
        <p><a href="https://www.adobe.com/products/firefly.html">https://www.adobe.com/products/firefly.html</a></p>
      </div>
      <div>
        <picture>
          <source type="image/webp" srcset="./media_182beb06b779224bc280f16b61d7e49d21fe49b1b.png?width=2000&#x26;format=webply&#x26;optimize=medium" media="(min-width: 600px)">
          <source type="image/webp" srcset="./media_182beb06b779224bc280f16b61d7e49d21fe49b1b.png?width=750&#x26;format=webply&#x26;optimize=medium">
          <source type="image/png" srcset="./media_182beb06b779224bc280f16b61d7e49d21fe49b1b.png?width=2000&#x26;format=png&#x26;optimize=medium" media="(min-width: 600px)">
          <img loading="lazy" alt="https://main--upp--adobecom.aem.page/homepage/assets/video/sr/08-new/media_1965f875c1ab7c9f930e4400aab3f16532a2b1229.mp4 | We see a striking image of a fashionably-dressed man standing in a a tranquil, lotus-dotted pool in front of green elevator doors. The scene pulls back to reveal that it was generated by a text prompt in Firefly." src="./media_182beb06b779224bc280f16b61d7e49d21fe49b1b.png?width=750&#x26;format=png&#x26;optimize=medium" width="992" height="788">
        </picture><a href="./media_1f760fc3eb419c5291638dfc40bd2d67e59744128.mp4">https://main--upp--adobecom.aem.page/homepage/assets/video/sr/08-new/media_1f760fc3eb419c5291638dfc40bd2d67e59744128.mp4</a>
      </div>
    </div>
    <div>
      <div>
        <p><a href="/federal/assets/svgs/acrobat-pro.svg">https://main--federal--adobecom.aem.page/federal/assets/svgs/acrobat-pro.svg | Adobe Acrobat</a></p>
        <p>PDF and document essentials</p>
        <h3 id="do-it-all-in-less-time">Do it all in less time.</h3>
        <p>Create, edit, and share PDFs. Make edits and create presentations with AI.</p>
        <p><a href="https://www.adobe.com/acrobat/pdf-and-document-essentials.html" title="Follow link">https://www.adobe.com/acrobat/pdf-and-document-essentials.html</a></p>
      </div>
      <div>
        <picture>
          <source type="image/webp" srcset="./media_1d243344be7183a3379b1c3c6ae6d023587ccdd18.png?width=2000&#x26;format=webply&#x26;optimize=medium" media="(min-width: 600px)">
          <source type="image/webp" srcset="./media_1d243344be7183a3379b1c3c6ae6d023587ccdd18.png?width=750&#x26;format=webply&#x26;optimize=medium">
          <source type="image/png" srcset="./media_1d243344be7183a3379b1c3c6ae6d023587ccdd18.png?width=2000&#x26;format=png&#x26;optimize=medium" media="(min-width: 600px)">
          <img loading="lazy" alt="https://main--upp--adobecom.aem.page/homepage/assets/video/sr/08-new/media_1e24c3e83b07f89944c88f744b001dcaa247cb314.mp4 | Three pages of a sleek modern presentation deck converge under an AI assistant chat field which reads, &#x22;How can I help you?&#x22; The user prompt reads, &#x22;Help me come up with a plan to land more partnerships.&#x22; Below the prompt field is a drop-down menu to &#x22;Choose an assistant&#x22;" src="./media_1d243344be7183a3379b1c3c6ae6d023587ccdd18.png?width=750&#x26;format=png&#x26;optimize=medium" width="992" height="788">
        </picture><a href="./media_12a4009e2710173672dbc705026b9428286662908.mp4">https://main--upp--adobecom.aem.page/homepage/assets/video/sr/08-new/media_12a4009e2710173672dbc705026b9428286662908.mp4</a>
      </div>
    </div>
    <div>
      <div>
        <p><a href="/federal/assets/svgs/experience-cloud-logo.svg">https://main--federal--adobecom.aem.page/federal/assets/svgs/experience-cloud-logo.svg</a></p>
        <p>Adobe for Business</p>
        <h3 id="orchestrate-customer-experiences">Orchestrate customer experiences.</h3>
        <p>Deliver business impact, move faster, and personalize at scale.</p>
        <p><a href="https://business.adobe.com/">https://business.adobe.com/</a></p>
      </div>
      <div>
        <picture>
          <source type="image/webp" srcset="./media_1f42c38b1bfa9847b0a51aae46ad3d988f261f566.png?width=2000&#x26;format=webply&#x26;optimize=medium" media="(min-width: 600px)">
          <source type="image/webp" srcset="./media_1f42c38b1bfa9847b0a51aae46ad3d988f261f566.png?width=750&#x26;format=webply&#x26;optimize=medium">
          <source type="image/png" srcset="./media_1f42c38b1bfa9847b0a51aae46ad3d988f261f566.png?width=2000&#x26;format=png&#x26;optimize=medium" media="(min-width: 600px)">
          <img loading="lazy" alt="https://main--upp--adobecom.aem.page/homepage/assets/video/sr/08-new/media_14edf18ce10550433796883101b2bd5b4cac05a9a.mp4 | We see a stylish hand-model photo of a lotion bottle. Pull back to reveal it is one of a series of branded social posts by the same boutique company, which are being tracked and optimized for performance." src="./media_1f42c38b1bfa9847b0a51aae46ad3d988f261f566.png?width=750&#x26;format=png&#x26;optimize=medium" width="992" height="788">
        </picture><a href="./media_1cca6313162d5ee3fc4f78079f3c376530f0578e3.mp4">https://main--upp--adobecom.aem.page/homepage/assets/video/sr/08-new/media_1cca6313162d5ee3fc4f78079f3c376530f0578e3.mp4</a>
      </div>
    </div>
    <div>
      <div>
        <p><a href="/federal/assets/svgs/creative-cloud.svg">https://main--federal--adobecom.aem.page/federal/assets/svgs/creative-cloud.svg | Adobe Creative Cloud</a></p>
        <p>Students and teachers</p>
        <h3 id="students-and-teachers-save-big">Students and teachers save big.</h3>
        <p>Save a bundle on our biggest bundle of top industry creative tools.</p>
        <p><a href="https://www.adobe.com/education/students/creativecloud.html">https://www.adobe.com/education/students/creativecloud.html</a></p>
      </div>
      <div>
        <picture>
          <source type="image/webp" srcset="./media_196fcd7a65634001581d6dede382ee51d1608c74f.png?width=2000&#x26;format=webply&#x26;optimize=medium" media="(min-width: 600px)">
          <source type="image/webp" srcset="./media_196fcd7a65634001581d6dede382ee51d1608c74f.png?width=750&#x26;format=webply&#x26;optimize=medium">
          <source type="image/png" srcset="./media_196fcd7a65634001581d6dede382ee51d1608c74f.png?width=2000&#x26;format=png&#x26;optimize=medium" media="(min-width: 600px)">
          <img loading="lazy" alt="https://main--upp--adobecom.aem.page/homepage/assets/video/sr/08-new/media_10db1f4cc9e3bc9b404e9bf22969087b2cc4c75b4.mp4 | We see a graphic high-contrast duotone numeral 1 with a distressed overlay to evoke a vintage weathered poster texture. The image pulls out to reveal that it is being crafted in Adobe Illustrator." src="./media_196fcd7a65634001581d6dede382ee51d1608c74f.png?width=750&#x26;format=png&#x26;optimize=medium" width="992" height="788">
        </picture><a href="./media_1cf4f3e08505517ae8a6376db7d21954c702e0527.mp4">https://main--upp--adobecom.aem.page/homepage/assets/video/sr/08-new/media_1cf4f3e08505517ae8a6376db7d21954c702e0527.mp4</a>
      </div>
    </div>
  </div>
  <div class="section-metadata">
    <div>
      <div>style</div>
      <div></div>
    </div>
    <div>
      <div>background</div>
      <div>#fff</div>
    </div>
  </div>
</div>
`})))()}var A=t({Default:()=>B,LiveAdobeCom:()=>V,Phone:()=>H,__namedExportsOrder:()=>U,default:()=>z,renderCategoryRouter:()=>L});function j(e){let t=new DOMParser().parseFromString(O,`text/html`),n=t.querySelector(`.elastic-carousel`);for(let e of n.querySelectorAll(`a[href*="/svgs/"]`)){let n=t.createElement(`img`);n.src=M[e.getAttribute(`href`).split(`/`).pop()]??``,n.alt=``,e.replaceWith(n)}for(let r of n.children){let n=r.children[1],i=n?.querySelector(`img`),a=n?.querySelector(`a[href$=".mp4"]`);if(!n||!i)continue;let o=e===`live`?F(i.getAttribute(`src`)):I;if(e===`live`&&a){let e=t.createElement(`a`);e.href=F(a.getAttribute(`href`)),e.dataset.videoPoster=`<picture><img src="${o}" alt=""></picture>`,n.replaceChildren(e)}else n.innerHTML=`<picture><img src="${o}" alt=""></picture>`}return n.className=`category-router`,{heading:t.querySelector(`.rich-content`),carousel:n}}var M,N,P,F,I,L,R,z,B,V,H,U;function W(){return(W=e((()=>{D(),u(),l(),k(),i(),a(),f(),p(),M={"creative-cloud.svg":o,"firefly-appicon-256.svg":s,"acrobat-pro.svg":m,"experience-cloud-logo.svg":h},N=`https://www.adobe.com/homepage/fragments/loggedout/redesign/default/everything-you-need/`,P=Object.assign({}),F=e=>{let t=e.split(`?`)[0].split(`/`).pop();return Object.entries(P).find(([e])=>e.endsWith(`/${t}`))?.[1]??new URL(e.split(`?`)[0],N).href},I=`data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='992' height='788'%3E%3Crect width='992' height='788' fill='%23d5d5d5'/%3E%3C/svg%3E`,L=({media:e=`none`,tag:t=`div`}={})=>{let{heading:n,carousel:r}=j(e),i=document.createElement(t);i.className=`acom-story-milo`,i.append(d());let a=document.createElement(`div`);a.className=`section rounded-corners-top spacing-xl-top spacing-xs-bottom`,a.style.background=`var(--s2-gray-25)`;let o=document.createElement(`div`);return o.className=`section`,o.style.background=`var(--s2-gray-25)`,n&&(n.classList.add(`acom-rich-content`),a.append(n)),o.append(r),i.append(a,o),n&&c(n),S(r),i},R=e=>{let t=document.createElement(`main`),n=document.createElement(`div`);return n.className=`section`,n.style.cssText=`block-size: 240px; background: #000`,t.append(n,L(e)),t},z={title:`adobe.com/Blocks/Category router`,parameters:{layout:`fullscreen`,docs:{description:{component:`The homepage's category router: the section heading (our heading-2 and body-lg type roles) and five cards, each one link. It opens the page panel: the white panel, rounded at the top, that every section below the hero sits in (ours, in the shared sheet; 32px corners, 16px on phones). The icon and category are the shared product-lockup atom; type is the --acom-type-* roles. Hover or keyboard focus widens a card and plays its video (never under reduced motion). The scroll motion uses only transform and opacity; scroll the canvas to see it.`}}},args:{media:`none`},argTypes:{media:{control:`inline-radio`,options:[`none`,`live`],description:`none: today's content over flat posters. live: the real pictures and videos from adobe.com.`}},render:R,excludeStories:[`renderCategoryRouter`]},B={name:`Content only`},V={name:`Live adobe.com`,args:{media:`live`},parameters:{docs:{description:{story:`The cards as adobe.com shows them, from the fragment fetched 2026-12-03. Pictures and videos load from adobe.com itself.`}}}},H={globals:{viewport:{value:`phone390`}},parameters:{viewport:{options:{phone390:{name:`390 — Phone`,styles:{width:`390px`,height:`844px`},type:`mobile`}}}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  name: 'Content only'
}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  name: 'Live adobe.com',
  args: {
    media: 'live'
  },
  parameters: {
    docs: {
      description: {
        story: 'The cards as adobe.com shows them, from the fragment fetched 2026-12-03. Pictures and videos load from adobe.com itself.'
      }
    }
  }
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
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
}`,...H.parameters?.docs?.source}}},U=[`renderCategoryRouter`,`Default`,`LiveAdobeCom`,`Phone`]})))()}export{g as i,W as n,L as r,A as t};
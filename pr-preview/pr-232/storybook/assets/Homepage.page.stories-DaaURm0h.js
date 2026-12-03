import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import"./tokens-Dz2HxGMa.js";import{n as t,r as n}from"./RouterMarquee.stories-BCjGsQIM.js";function r({name:e,milo:t,note:n}){let r=document.createElement(`section`);return r.setAttribute(`aria-label`,`${e}, not built yet`),r.style.cssText=`margin: var(--s2-spacing-800) var(--s2-spacing-900);padding: var(--s2-spacing-800);border: 2px dashed currentColor /* hardcoded: placeholder outline, story stage only */;border-radius: var(--s2-spacing-200);color: var(--s2-gray-1000);opacity: 0.7;font-family: adobe-clean, sans-serif`,r.innerHTML=`<strong>${e}</strong><br>Not built yet. Milo today: <code>${t}</code>${n?`<br>${n}`:``}`,r}var i,a,o,s;function c(){return(c=e((()=>{t(),i=[{name:`Category router`,milo:`rich-content heading + elastic-carousel`,note:`Next. Scroll-driven motion and its reduced-motion version go in the contract.`},{name:`Features`,milo:`rich-content heading + base-card ×3`},{name:`Social proof`,milo:`carousel-c2`},{name:`News`,milo:`news`},{name:`Products`,milo:`not confirmed: base-card, explore-card or hover-list`}],a={title:`adobe.com/Pages/Homepage`,parameters:{layout:`fullscreen`,docs:{description:{component:`The adobe.com homepage on Spectrum 2, built up one block at a time. Built so far: the router marquee, with today's live content and assets from adobe.com. Navigation and footer are the shared ones every adobe.com page loads, outside this rebuild.`}}}},o={args:{media:`live`},argTypes:{media:{control:`inline-radio`,options:[`live`,`none`]}},render:({media:e})=>{let t=document.createElement(`main`);t.append(n({media:e}));for(let e of i)t.append(r(e));return t}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    media: 'live'
  },
  argTypes: {
    media: {
      control: 'inline-radio',
      options: ['live', 'none']
    }
  },
  render: ({
    media
  }) => {
    const page = document.createElement('main');
    page.append(renderRouterMarquee({
      media
    }));
    for (const section of NEXT) page.append(slot(section));
    return page;
  }
}`,...o.parameters?.docs?.source}}},s=[`Homepage`]})))()}c();export{o as Homepage,s as __namedExportsOrder,a as default};
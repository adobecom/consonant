import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import"./tokens-DbmbTKC7.js";import{n as t,r as n}from"./CategoryRouter.stories-BLx2Q9EB.js";import{n as r,r as i}from"./RouterMarquee.stories-CgnUMdsi.js";function a({name:e,milo:t,note:n}){let r=document.createElement(`section`);return r.setAttribute(`aria-label`,`${e}, not built yet`),r.style.cssText=`margin: var(--s2-spacing-800) var(--s2-spacing-900);padding: var(--s2-spacing-800);border: 2px dashed currentColor /* hardcoded: placeholder outline, story stage only */;border-radius: var(--s2-spacing-200);color: var(--s2-gray-1000);opacity: 0.7;font-family: adobe-clean, sans-serif`,r.innerHTML=`<strong>${e}</strong><br>Not built yet. Milo today: <code>${t}</code>${n?`<br>${n}`:``}`,r}var o,s,c,l;function u(){return(u=e((()=>{r(),t(),o=[{name:`Features`,milo:`rich-content heading + base-card ×3`},{name:`Social proof`,milo:`carousel-c2`},{name:`News`,milo:`news`},{name:`Products`,milo:`not confirmed: base-card, explore-card or hover-list`}],s={title:`adobe.com/Pages/Homepage`,parameters:{layout:`fullscreen`,docs:{description:{component:`The adobe.com homepage on Spectrum 2, built up one block at a time. Built so far: the router marquee and the category router, with today's live content and assets from adobe.com. Navigation and footer are the shared ones every adobe.com page loads, outside this rebuild.`}}}},c={args:{media:`live`},argTypes:{media:{control:`inline-radio`,options:[`live`,`none`]}},render:({media:e})=>{let t=document.createElement(`main`),r=i({media:e});r.classList.add(`parallax-move-up-fast`),t.append(r),t.append(n({media:e}));let s=document.createElement(`div`);s.className=`section rounded-corners-bottom`,s.style.cssText=`display: flow-root; margin-block-start: -1px`;for(let e of o)s.append(a(e));return t.append(s),t}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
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
    // The hero's section is authored with Milo's parallax-move-up-fast style, as on adobe.com:
    // it pins and rolls under the panel (acom/src/page/panel.css).
    const hero = renderRouterMarquee({
      media
    });
    hero.classList.add('parallax-move-up-fast');
    page.append(hero);
    page.append(renderCategoryRouter({
      media
    }));
    // The rest of the panel: the sections not built yet sit on it, and it closes the page's
    // panel (rounded-corners-bottom), so the pinned hero never shows behind them.
    const rest = document.createElement('div');
    rest.className = 'section rounded-corners-bottom';
    // Story stage only: flow-root keeps the first slot's margin inside the panel; the 1px overlap
    // closes the sub-pixel seam where the hero showed through between the two panel sections.
    rest.style.cssText = 'display: flow-root; margin-block-start: -1px';
    for (const section of NEXT) rest.append(slot(section));
    page.append(rest);
    return page;
  }
}`,...c.parameters?.docs?.source}}},l=[`Homepage`]})))()}u();export{c as Homepage,l as __namedExportsOrder,s as default};
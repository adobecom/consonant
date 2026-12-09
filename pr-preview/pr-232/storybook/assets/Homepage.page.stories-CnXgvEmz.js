import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import"./tokens-BmryWZPE.js";import{i as t,n}from"./WhatsNew.stories-w1CeW5OP.js";import{n as r,r as i}from"./CategoryRouter.stories-DlFzfoua.js";import{n as a,r as o}from"./RouterMarquee.stories-DmVNGvMp.js";import{n as s,r as c}from"./SocialProof.stories-MwXRr2Yv.js";import{n as l,r as u}from"./News.stories-x-wWBNMH.js";function d({name:e,milo:t,note:n}){let r=document.createElement(`section`);return r.setAttribute(`aria-label`,`${e}, not built yet`),r.style.cssText=`margin: var(--s2-spacing-800) var(--s2-spacing-900);padding: var(--s2-spacing-800);border: 2px dashed currentColor /* hardcoded: placeholder outline, story stage only */;border-radius: var(--s2-spacing-200);color: var(--s2-gray-1000);opacity: 0.7;font-family: adobe-clean, sans-serif`,r.innerHTML=`<strong>${e}</strong><br>Not built yet. Milo today: <code>${t}</code>${n?`<br>${n}`:``}`,r}var f,p,m,h;function g(){return(g=e((()=>{a(),r(),n(),s(),l(),f=[{name:`Products`,milo:`not confirmed: base-card, explore-card or hover-list`}],p={title:`adobe.com/Pages/Homepage`,parameters:{layout:`fullscreen`,docs:{description:{component:`The adobe.com homepage on Spectrum 2, built up one block at a time. Built so far: the router marquee, the category router, What's New (its heading is our rich-content, inside Milo's own sections), Social Proof (the testimonials carousel) and News, with today's live content and assets from adobe.com. Navigation and footer are the shared ones every adobe.com page loads, outside this rebuild.`}}}},m={args:{media:`live`},argTypes:{media:{control:`inline-radio`,options:[`live`,`none`]}},render:({media:e})=>{let n=document.createElement(`main`),r=o({media:e});r.classList.add(`parallax-move-up-fast`),n.append(r),n.append(i({media:e})),n.append(t({media:e,tag:`div`})),n.append(c({media:e,tag:`div`})),n.append(u({tag:`div`}));let a=document.createElement(`div`);a.className=`section rounded-corners-bottom`,a.style.cssText=`display: flow-root; margin-block-start: -1px`;for(let e of f)a.append(d(e));return n.append(a),n}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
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
    // What's New: Milo's three sections (heading, featured card, three cards) with our code inside.
    page.append(renderWhatsNew({
      media,
      tag: 'div'
    }));
    // Social Proof: the testimonials fragment, one section per slide, with our carousel built over it.
    page.append(renderSocialProof({
      media,
      tag: 'div'
    }));
    // News: Milo's news table with our code inside; the stories rise in Milo's stagger.
    page.append(renderNews({
      tag: 'div'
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
}`,...m.parameters?.docs?.source}}},h=[`Homepage`]})))()}g();export{m as Homepage,h as __namedExportsOrder,p as default};
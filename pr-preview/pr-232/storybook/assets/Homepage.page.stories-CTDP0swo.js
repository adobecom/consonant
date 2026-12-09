import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import"./tokens-B-h0Ygy8.js";import{i as t,n}from"./WhatsNew.stories-BDvTpsTh.js";import{n as r,r as i}from"./CategoryRouter.stories-CdOtX6Vl.js";import{n as a,r as o}from"./RouterMarquee.stories-KvD8Hskl.js";import{n as s,r as c}from"./SocialProof.stories-XC30jDFJ.js";import{n as l,r as u}from"./News.stories-TST_A-af.js";import{n as d,r as f}from"./Products.stories-BCOf9oOa.js";var p,m,h;function g(){return(g=e((()=>{a(),r(),n(),s(),l(),d(),p={title:`adobe.com/Pages/Homepage`,parameters:{layout:`fullscreen`,docs:{description:{component:`The adobe.com homepage on Spectrum 2, built up one block at a time. Built so far: the router marquee, the category router, What's New (its heading is our rich-content, inside Milo's own sections), Social Proof (the testimonials carousel), News and Products (its dark hero is our rich-content), with today's live content and assets from adobe.com. Navigation and footer are the shared ones every adobe.com page loads, outside this rebuild.`}}}},m={args:{media:`live`},argTypes:{media:{control:`inline-radio`,options:[`live`,`none`]}},render:({media:e})=>{let n=document.createElement(`main`),r=o({media:e});return r.classList.add(`parallax-move-up-fast`),n.append(r),n.append(i({media:e})),n.append(t({media:e,tag:`div`})),n.append(c({media:e,tag:`div`})),n.append(u({tag:`div`})),n.append(f({media:e,tag:`div`})),n}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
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
    // Products: the dark hero (our rich-content) and the nine cards, below the panel, as on adobe.com.
    page.append(renderProducts({
      media,
      tag: 'div'
    }));
    return page;
  }
}`,...m.parameters?.docs?.source}}},h=[`Homepage`]})))()}g();export{m as Homepage,h as __namedExportsOrder,p as default};
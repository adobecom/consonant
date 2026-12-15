// adobe.com block, built for Milo on Spectrum 2 atoms: the router marquee.
// Source: acom/src/blocks/router-marquee (contract: router-marquee.block.json).
// The markup below is what an author writes in Milo; the block upgrades it in place.
import '../../../../acom/generated/atoms/button/button.tokens.css';
import '../../../../acom/generated/atoms/button/button.css';
import '../../../../acom/generated/atoms/button/button.overrides.css';
import '../../../../acom/generated/atoms/action-button/action-button.tokens.css';
import '../../../../acom/generated/atoms/action-button/action-button.css';
import '../../../../acom/generated/atoms/progress-bar/progress-bar.tokens.css';
import '../../../../acom/generated/atoms/progress-bar/progress-bar.css';
import '../../../../acom/generated/atoms/product-lockup/product-lockup.css';
import '../../../../acom/milo/tokens.css';
import '../../../../acom/generated/atoms/action-button/action-button.overrides.css';
import '../../../../acom/generated/atoms/progress-bar/progress-bar.overrides.css';
import '../../../../acom/generated/blocks/router-marquee/router-marquee.tokens.css';
import '../../../../acom/generated/blocks/router-marquee/router-marquee.css';
import init from '../../../../acom/generated/blocks/router-marquee/router-marquee.js';
// The card icons are the fixture's own copies, so the story does not depend on adobe.com being reachable.
import iconCreativeCloud from '../../../../acom/src/blocks/router-marquee/fixtures/icons/creative-cloud.svg?url&no-inline';
import iconFirefly from '../../../../acom/src/blocks/router-marquee/fixtures/icons/firefly-appicon-256.svg?url&no-inline';
import iconAcrobat from '../../../../acom/src/blocks/router-marquee/fixtures/icons/acrobat-pro.svg?url&no-inline';
import iconExperienceCloud from '../../../../acom/src/blocks/router-marquee/fixtures/icons/experience-cloud-logo.svg?url&no-inline';
// The live homepage hero as fetched (npm run fetch:media in acom): each slide's copy, buttons and card,
// and every asset's adobe.com address. Committed, so the stories show today's content everywhere.
import SNAPSHOT from '../../../../acom/src/blocks/router-marquee/fixtures/live-homepage.json';

const AUTHORED = "<div class=\"router-marquee\">\n      <div><div>mobile</div></div>\n      <div>\n        <div>\n          <p>Creative Cloud Pro</p>\n          <h1>Create anything you can imagine</h1>\n          <p>Photoshop, Illustrator, Firefly and more, together.</p>\n          <p><em><strong><a href=\"#learn-0\">Learn more</a></strong></em> <em><a href=\"#plans-0\">See plans</a></em></p>\n          <p><img src=\"https://www.adobe.com/federal/assets/svgs/creative-cloud.svg\" alt=\"icon\"></p>\n          <p><a href=\"#slide-0\">Creativity and design</a></p>\n        </div>\n        <div><picture><img src=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='9'%3E%3Crect width='16' height='9' fill='%23345'/%3E%3C/svg%3E\" alt=\"\"></picture></div>\n      </div>\n      <div>\n        <div>\n          <p>Firefly</p>\n          <h1>Make standout content, fast</h1>\n          <p>Generate images, video and audio with Firefly.</p>\n          <p><em><strong><a href=\"#learn-1\">Learn more</a></strong></em> <em><a href=\"#plans-1\">See plans</a></em></p>\n          <p><img src=\"https://www.adobe.com/federal/assets/svgs/firefly-appicon-256.svg\" alt=\"icon\"></p>\n          <p><a href=\"#slide-1\">Content creation</a></p>\n        </div>\n        <div><picture><img src=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='9'%3E%3Crect width='16' height='9' fill='%23543'/%3E%3C/svg%3E\" alt=\"\"></picture></div>\n      </div>\n      <div>\n        <div>\n          <p>Acrobat</p>\n          <h1>Get work done. Faster.</h1>\n          <p>Create, edit, share and sign documents with Acrobat.</p>\n          <p><em><strong><a href=\"#learn-2\">Learn more</a></strong></em> <em><a href=\"#plans-2\">See plans</a></em></p>\n          <p><img src=\"https://www.adobe.com/federal/assets/svgs/acrobat-pro.svg\" alt=\"icon\"></p>\n          <p><a href=\"#slide-2\">PDF and document essentials</a></p>\n        </div>\n        <div><picture><img src=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='9'%3E%3Crect width='16' height='9' fill='%23534'/%3E%3C/svg%3E\" alt=\"\"></picture></div>\n      </div>\n      <div>\n        <div>\n          <p>Adobe for Business</p>\n          <h1>Reach the right customer</h1>\n          <p>Personalize every experience at scale.</p>\n          <p><em><strong><a href=\"#learn-3\">Learn more</a></strong></em> <em><a href=\"#plans-3\">See plans</a></em></p>\n          <p><img src=\"https://www.adobe.com/federal/assets/svgs/experience-cloud-logo.svg\" alt=\"icon\"></p>\n          <p><a href=\"#slide-3\">Adobe for Business</a></p>\n        </div>\n        <div><picture><img src=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='9'%3E%3Crect width='16' height='9' fill='%23453'/%3E%3C/svg%3E\" alt=\"\"></picture></div>\n      </div>\n      <div>\n        <div>\n          <p>Education</p>\n          <h1>Save on the apps you need for school</h1>\n          <p>Creative Cloud for students and teachers.</p>\n          <p><em><strong><a href=\"#learn-4\">Learn more</a></strong></em> <em><a href=\"#plans-4\">See plans</a></em></p>\n          <p><img src=\"https://www.adobe.com/federal/assets/svgs/creative-cloud.svg\" alt=\"icon\"></p>\n          <p><a href=\"#slide-4\">Students and teachers</a></p>\n        </div>\n        <div><picture><img src=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='9'%3E%3Crect width='16' height='9' fill='%23354'/%3E%3C/svg%3E\" alt=\"\"></picture></div>\n      </div>\n    </div>";

// Two ways to show the slides.
//   media 'none': today's copy, buttons and cards over a flat placeholder, to read the content and layout.
//   media 'live': the same slides with the real images and videos, exactly as adobe.com shows them today.
//     A local copy (npm run fetch:media, gitignored) is used when present; otherwise each asset loads from
//     its adobe.com address, which is how the hosted Storybook and the PR preview show it.
const MEDIA = import.meta.glob('../../../../acom/src/blocks/router-marquee/fixtures/media/*.{mp4,png,svg}', { eager: true, query: '?url&no-inline', import: 'default' });
const localUrl = (file) => (file ? Object.entries(MEDIA).find(([path]) => path.endsWith(`/${file}`))?.[1] : undefined);
const liveUrl = (file) => (file ? localUrl(file) ?? SNAPSHOT.files[file]?.url : undefined);
const esc = (text) => String(text ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const FLAT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='9'%3E%3Crect width='16' height='9' fill='%23334'/%3E%3C/svg%3E";

/** The live slides, written as the document an author hands the block. */
function authoredFromLive(slides, media) {
  const rows = slides.map((slide) => {
    const buttons = slide.ctas.map((cta, i) => (i === 0 ? `<em><strong><a href="${esc(cta.href)}">${esc(cta.label)}</a></strong></em>` : `<em><a href="${esc(cta.href)}">${esc(cta.label)}</a></em>`)).join(' ');
    // No query string: the block finds a card's icon by an address ending in .svg.
    const icon = liveUrl(slide.card?.icon)?.split('?')[0];
    let art = `<picture><img src="${FLAT}" alt=""></picture>`;
    if (media === 'live') {
      const video = liveUrl(slide.video);
      art = video
        ? `<video data-rm-poster="${esc(liveUrl(slide.poster) ?? '')}"><source src="${esc(video)}" type="video/mp4"></video>`
        : `<picture><img src="${esc(liveUrl(slide.image) ?? FLAT)}" alt=""></picture>`;
    }
    return `<div><div>
      <p>${esc(slide.eyebrow)}</p><h1>${esc(slide.title)}</h1>${slide.bodyHtml || `<p>${esc(slide.body)}</p>`}
      ${buttons ? `<p>${buttons}</p>` : ''}
      ${icon ? `<p><img src="${esc(icon)}" alt="icon"></p>` : ''}
      <p><a href="${esc(slide.card?.href ?? '#')}">${esc(slide.card?.label)}</a></p>
    </div><div>${art}</div></div>`;
  });
  return `<div class="router-marquee"><div><div>mobile</div></div>${rows.join('')}</div>`;
}
const slidesFor = (viewport) => SNAPSHOT?.viewports?.[viewport]?.length ? SNAPSHOT.viewports[viewport] : SNAPSHOT?.viewports?.desktop;

const ICONS = { 'creative-cloud.svg': iconCreativeCloud, 'firefly-appicon-256.svg': iconFirefly, 'acrobat-pro.svg': iconAcrobat, 'experience-cloud-logo.svg': iconExperienceCloud };
/** Placeholder only: point the card icons at the fixture's copies. The imports say no-inline because
 * the block finds a card's icon by its .svg address, and an inlined data URI has none. */
function useLocalIcons(block) {
  for (const img of block.querySelectorAll('img[src^="https://www.adobe.com/federal/assets/svgs/"]')) {
    const local = ICONS[img.getAttribute('src').split('/').pop()];
    if (local) img.src = local.split('?')[0];
  }
}

export const renderRouterMarquee = ({ light, rtl, stack = true, media = 'none', viewport = 'desktop' }) => {
  const section = document.createElement('div');
  section.className = 'section';
  section.dir = rtl ? 'rtl' : 'ltr';
  section.innerHTML = SNAPSHOT ? authoredFromLive(slidesFor(viewport), media) : AUTHORED;
  const block = section.firstElementChild;
  // Flat stories keep the fixture's own icons; live stories load adobe.com's, as the page does.
  if (media !== 'live') useLocalIcons(block);
  if (light) block.classList.add('light');
  // The block reads the viewport, so it starts once it is on the page.
  requestAnimationFrame(() => init(block, { stack }));
  return section;
};

export default {
  title: 'adobe.com/Blocks/Router marquee',
  parameters: {
    contract: 'acom.router-marquee', // the contract this story shows (scripts/check-stories.mjs)
    layout: 'fullscreen',
    docs: { description: { component: "The homepage hero. Buttons, the pause control and the card timer are Spectrum 2 atoms; the layout and motion are adobe.com's, held in --acom- tokens. Autoplay stops on hover, on keyboard focus, and for visitors who ask for reduced motion." } },
  },
  args: { light: false, rtl: false, media: 'none' },
  argTypes: { media: { control: 'inline-radio', options: ['none', 'live'], description: "none: today's content over a flat placeholder. live: the real images and videos from adobe.com." } },
  render: renderRouterMarquee,
  excludeStories: ['renderRouterMarquee'],
};

export const Default = { name: 'Content only' };

// Today's adobe.com hero, exactly: the live copy with the real images and videos, loaded from adobe.com.
export const LiveAdobeCom = {
  name: 'Live adobe.com',
  args: { media: 'live' },
  parameters: { docs: { description: { story: `The homepage hero as adobe.com shows it, fetched ${SNAPSHOT?.fetched ?? ''}. Images and videos load from adobe.com itself.` } } },
};
// Storybook 10 takes the viewport from globals and its sizes from parameters.viewport.options.
// 390 is the phone width the block's browser checks use.
export const Phone = {
  args: { viewport: 'phone' },
  parameters: { viewport: { options: { phone390: { name: '390 — Phone', styles: { width: '390px', height: '844px' }, type: 'mobile' } } } },
  globals: { viewport: { value: 'phone390', isRotated: false } },
};
// Proposed for Chip and Mariah (d-controls-fit): when six cards do not fit, the pause button stays
// on the row instead of moving above the cards, so the copy never has to jump between slides.
export const LiveAdobeComPhone = {
  name: 'Live adobe.com, phone',
  args: { media: 'live', viewport: 'phone' },
  parameters: Phone.parameters,
  globals: Phone.globals,
};
// Proposed for Chip and Mariah (d-controls-fit): when six cards do not fit, the pause button stays
// on the row instead of moving above the cards, so the copy never has to jump between slides.
export const ProposedOneRow = { name: 'Proposed: controls stay in one row', args: { stack: false } };
export const RightToLeft = { name: 'Right to left', args: { rtl: true } };

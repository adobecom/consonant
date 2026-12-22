// Islands for the blocks that need JS: the same block modules Milo loads (acom/milo/blocks, copied to src/vendor), bundled
// by Vite. The hero is above the fold, so its module is bundled into this entry and runs at once
// (Astro's client:load); the others are split out and imported when they near the viewport (Astro's
// client:visible, for plain DOM blocks). Static blocks were rendered at build time and ship no JS.
import routerMarquee from '../vendor/acom/blocks/acom-router-marquee/acom-router-marquee.js';

const modules = {
  'acom-router-marquee': async () => ({ default: routerMarquee }),
  'acom-category-router': () => import('../vendor/acom/blocks/acom-category-router/acom-category-router.js'),
  'acom-whats-new': () => import('../vendor/acom/blocks/acom-whats-new/acom-whats-new.js'),
  'acom-social-proof': () => import('../vendor/acom/blocks/acom-social-proof/acom-social-proof.js'),
};
const EAGER = new Set(['acom-router-marquee']);
const run = async (el) => {
  const { default: decorate } = await modules[el.dataset.island]();
  await decorate(el);
  el.dataset.blockStatus = 'loaded';
};
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  run(e.target);
}), { rootMargin: '200px 0px' });
document.querySelectorAll('[data-island]').forEach((el) => (EAGER.has(el.dataset.island) ? run(el) : io.observe(el)));

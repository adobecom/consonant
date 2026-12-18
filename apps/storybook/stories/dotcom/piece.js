// One piece of a block, on its own, as the block's own code draws it (backlog C2-48).
//
// The block is rendered by its story's own renderer, off screen, and left to decorate. Then the
// chosen piece is copied out with a shallow copy of each element above it, so the block's scoped
// rules (.acom-news .acom-news-item, a dark section) still apply, and the original is dropped, so
// the block's timers can't act on a half-emptied block. The copy is static: CSS states (hover,
// focus, an attribute the story sets) work; the block's scripts don't run on it.
//
//   piece(() => renderNews(), '.acom-news-item', { index: 0, caption: '...' })

const KEEP = new Set(['STYLE', 'LINK']);

/** A copy of `target` inside shallow copies of its ancestors up to `top` (styles inside them kept). */
function lift(target, top) {
  const inner = target.cloneNode(true);
  let copy = inner;
  for (let node = target.parentElement; node && node !== top.parentElement; node = node.parentElement) {
    const shell = node.cloneNode(false);
    for (const child of node.children) if (KEEP.has(child.tagName)) shell.append(child.cloneNode(true));
    shell.append(copy);
    copy = shell;
  }
  return { outer: copy, inner };
}

/**
 * render: () => Element (the block story's renderer). selector: the piece. Options:
 *   index   which match (default 0); 'all' keeps every match, side by side as the block lays them out
 *   ready   a selector that says the block has finished (default: the piece itself)
 *   wait    extra ms after ready (images, fonts; default 300)
 *   setup   (pieceCopies, outer) => void, to set a state on the copy (an attribute, a class)
 *   caption text under the piece, saying what it is and where it lives
 *   frame   inline style for the stage (padding, background) — story only
 */
export function piece(render, selector, { index = 0, ready = selector, wait = 300, setup, caption, frame = '' } = {}) {
  const stage = document.createElement('div');
  stage.style.cssText = `display:flex;flex-direction:column;gap:var(--s2-spacing-300);${frame}`; // story only
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;inset-inline-start:-99999px;inset-block-start:0;inline-size:100%;visibility:hidden'; // story only: off screen while the block decorates
  const block = render();
  host.append(block);
  stage.append(host);
  const started = Date.now();
  const tick = () => {
    const found = block.querySelector(ready);
    if (!found && Date.now() - started < 5000) { requestAnimationFrame(tick); return; }
    setTimeout(() => {
      const all = [...block.querySelectorAll(selector)];
      let copy;
      if (index === 'all' && all.length) {
        // Every match, in the row that holds them; the row's other children go.
        const { outer, inner } = lift(all[0].parentElement, block);
        [...inner.children].forEach((c) => { if (!c.matches(selector) && !KEEP.has(c.tagName)) c.remove(); });
        copy = outer;
      } else if (all[index]) {
        copy = lift(all[index], block).outer;
      } else {
        copy = Object.assign(document.createElement('p'), { textContent: `Not found in the block: ${selector}` });
      }
      // At rest: a copy has no scroll or entrance to run, so its motion stays off (a phone deck card
      // would otherwise sit mid-scroll, faded and shrunk).
      const still = document.createElement('style');
      still.textContent = '.acom-piece-still, .acom-piece-still *, .acom-piece-still *::before, .acom-piece-still *::after { animation: none !important; }'; // story only
      stage.classList.add('acom-piece-still');
      stage.append(still);
      setup?.([...copy.querySelectorAll(selector)].concat(copy.matches?.(selector) ? [copy] : []), copy);
      host.remove();
      stage.prepend(copy);
      if (caption) stage.append(Object.assign(document.createElement('p'), { textContent: caption, style: 'margin:0;font:var(--s2-font-size-75)/1.5 var(--acom-type-body-sm-family, sans-serif);color:var(--s2-gray-700)' }));
    }, wait);
  };
  requestAnimationFrame(tick);
  return stage;
}

/** A story at a fixed viewport (Storybook 10: the value in globals, its size in parameters). */
export const viewport = (value, name, width, height, type) => ({ globals: { viewport: { value } }, parameters: { viewport: { options: { [value]: { name, styles: { width: `${width}px`, height: `${height}px` }, type } } } } });
export const phone = viewport('phone390', '390 — Phone', 390, 844, 'mobile');
// Story only: room around a piece, and the dark ground the dark blocks give it.
export const LIGHT = 'padding:var(--s2-spacing-500);background:var(--s2-gray-25)';
export const DARK = 'padding:var(--s2-spacing-500);background:#000;color:#fff'; /* hardcoded: story ground, as the dark sections */
// The hero pins its card row to its own foot; on its own, the row goes back into the flow.
export const flatHero = (_, outer) => {
  outer.querySelectorAll('.acom-rm-viewport, .acom-rm-content-wrapper').forEach((n) => { n.style.blockSize = 'auto'; n.style.minBlockSize = '0'; });
  outer.querySelectorAll('.acom-rm-controls, .acom-rm-slide').forEach((n) => { n.style.position = 'static'; });
  outer.querySelectorAll('.acom-rm-content-wrapper').forEach((n) => { n.style.paddingBlockStart = '0'; });
};
// Social Proof slides its track to the showing slide; on its own, the slide starts at zero.
export const flatTrack = (_, outer) => outer.querySelectorAll('.acom-sp-track').forEach((n) => { n.style.translate = 'none'; });

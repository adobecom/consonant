/*
 * ProgressBar — atom, generated from progress-bar.contract.json by spec-dictionary.
 * Do not edit by hand; change the contract and re-run:
 *   npm run specs:render -- --slug=progress-bar --target=milo --system=spectrum
 *
 * Authored markup this upgrades:  div[role=progressbar]
 * Its children, each optional:
 *   span.label  ->  .label
 *   span.value  ->  .value
 *   div.track  ->  .track
 *   span.description  ->  .description
 */
export const AUTHORED = 'div[role=progressbar]';
const KIDS = [{"name":"label","match":"span.label"},{"name":"value","match":"span.value"},{"name":"track","match":"div.track"},{"name":"description","match":"span.description"}];

function mark(parent, kids) {
  const children = [...parent.children];
  kids.forEach(({ name, match }, i) => {
    const kid = match ? parent.querySelector(`:scope > ${match}`) : children[i];
    kid?.classList.add(name);
  });
}

export default function decorateProgressBar(scope, options = {}) {
  const targets = scope.matches?.(AUTHORED) ? [scope] : [...scope.querySelectorAll(AUTHORED)];
  for (const el of targets) {
    el.classList.add('s2a-progress-bar');
    if (options.size) el.dataset.size = options.size;
    if (options.labelPosition) el.dataset.labelPosition = options.labelPosition;
    if (options.staticColor) el.dataset.staticColor = options.staticColor;
    mark(el, KIDS);

    el.classList.add('s2a-progress-bar--ready');
  }
  return targets;
}

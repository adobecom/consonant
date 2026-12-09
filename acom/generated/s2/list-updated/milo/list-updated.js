/*
 * List updated — atom, generated from list-updated.contract.json by spec-dictionary.
 * Do not edit by hand; change the contract and re-run:
 *   npm run specs:render -- --slug=list-updated --target=milo --system=spectrum
 *
 * Authored markup this upgrades:  div:has(> ul)
 * Its children, each optional:
 *   hr  ->  .divider
 *   p  ->  .title
 *   ul  ->  .items
 */
import decorateDivider from '../../divider/milo/divider.js';
import decorateIcon from '../../icon/milo/icon.js';
import decorateListViewItem from '../../list-view-item/milo/list-view-item.js';

export const AUTHORED = 'div:has(> ul)';
const KIDS = [{"name":"divider","match":"hr"},{"name":"title","match":"p"},{"name":"items","match":"ul"}];

function mark(parent, kids) {
  const children = [...parent.children];
  kids.forEach(({ name, match }, i) => {
    const kid = match ? parent.querySelector(`:scope > ${match}`) : children[i];
    kid?.classList.add(name);
  });
}

export default function decorateListUpdated(scope, options = {}) {
  const targets = scope.matches?.(AUTHORED) ? [scope] : [...scope.querySelectorAll(AUTHORED)];
  for (const el of targets) {
    el.classList.add('s2a-list-updated');
    mark(el, KIDS);
    if (el.querySelector('.divider')) decorateDivider(el.querySelector('.divider'), {"size":"s"});   // Divider
    if (el.querySelector('.title')) decorateIcon(el.querySelector('.title'), {"size":"l"});   // Icon
    if (el.querySelector('.items')) decorateListViewItem(el.querySelector('.items'), {"dividers":"plain"});   // List view item
    el.classList.add('s2a-list-updated--ready');
  }
  return targets;
}

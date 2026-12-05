/*
 * S2 merch card — generated from s2-merch-card.contract.json by spec-dictionary.
 * Do not edit by hand; change the contract and re-run:
 *   npm run specs:render -- --slug=s2-merch-card --target=milo --system=spectrum
 *
 * Authored shape — one row per part, in this order:
 *   row 1  ->  .lockup
 *   row 2  ->  .name-area
 *   row 3  ->  .pricing
 *   row 4  ->  .options  (Picker)
 *   row 5  ->  .actions  (Button)
 *   row 6  ->  .trust  (Icon, kind:text)
 *   row 7  ->  .features  (List updated)
 */
import decoratePicker from '../../picker/milo/picker.js';
import decorateButton from '../../button/milo/button.js';
import decorateIcon from '../../icon/milo/icon.js';
import decorateListUpdated from '../../list-updated/milo/list-updated.js';

const LAYOUT = [{"wrap":"body","parts":[{"wrap":"content","parts":[{"row":"lockup","inline":true,"kids":[{"name":"app-icon","match":"img, picture, svg"}]},{"wrap":"plan-header","parts":[{"row":"name-area","kids":[{"name":"plan-name"},{"name":"description"}]},{"row":"pricing","kids":[{"name":"strikethrough"},{"name":"price"},{"name":"billing"},{"name":"details"}]}]},{"row":"options"}]},{"wrap":"cta","parts":[{"row":"actions","inline":true,"kids":[{"name":"action-start"},{"name":"action-end"}]},{"row":"trust","inline":true,"kids":[{"name":"trust-icon","match":"span.icon"}]}]}]},{"row":"features"}];

function mark(parent, kids) {
  const children = [...parent.children];
  kids.forEach(({ name, match }, i) => {
    const kid = match ? parent.querySelector(`:scope > ${match}`) : children[i];
    kid?.classList.add(name);
  });
}

/** Rows into the contract's wrappers. A row the author left out is simply not there. */
function place(specs, rows, parent, marks) {
  for (const spec of specs) {
    if (spec.wrap) {
      const group = document.createElement('div');
      group.className = spec.wrap;
      place(spec.parts, rows, group, marks);
      if (group.children.length) parent.append(group);
    } else {
      const row = rows.shift();
      if (!row || (!row.textContent.trim() && !row.querySelector('picture, img, a, hr'))) continue;
      // Franklin gives each row one cell; an inline row is one paragraph in it.
      const cell = row.children.length === 1 ? row.firstElementChild : null;
      if (cell?.nodeName === 'DIV') cell.replaceWith(...cell.childNodes);
      const only = row.children.length === 1 ? row.firstElementChild : null;
      if (spec.inline && only?.nodeName === 'P') only.replaceWith(...only.childNodes);
      row.classList.add(spec.row);
      parent.append(row);
      if (spec.kids) marks.push([row, spec.kids]);
    }
  }
}

export default function init(el) {
  const rows = [...el.querySelectorAll(':scope > div')];
  const marks = [];
  rows.forEach((row) => row.remove());
  place(LAYOUT, rows, el, marks);
  if (el.querySelector('.options')) decoratePicker(el.querySelector('.options'), {"size":"l"});   // Picker
  if (el.querySelector('.actions')) decorateButton(el.querySelector('.actions'), {"size":"l","cues":{"STRONG":{"variant":"accent"},"EM":{"variant":"secondary","fillStyle":"outline"}}});   // Button
  if (el.querySelector('.trust')) decorateIcon(el.querySelector('.trust'), {"size":"l"});   // Icon
  if (el.querySelector('.features')) decorateListUpdated(el.querySelector('.features'));   // List updated
  // After the atoms: a decorator can replace what it was given.
  marks.forEach(([row, kids]) => mark(row, kids));
  el.classList.add('s2-merch-card--ready');
  return el;
}

/*
 * Picker — atom, generated from picker.contract.json by spec-dictionary.
 * Do not edit by hand; change the contract and re-run:
 *   npm run specs:render -- --slug=picker --target=milo --system=spectrum
 *
 * Authored markup this upgrades:  ul, one item per option, optional <p> after it
 * Props are data attributes on the root:
 *   data-size: s | m | l | xl
 */
export const AUTHORED = 'ul';

export default function decoratePicker(scope, options = {}) {
  const targets = scope.matches?.(AUTHORED) ? [scope] : [...scope.querySelectorAll(AUTHORED)];
  return targets.map((list) => {
    const root = document.createElement('div');
    root.className = 's2a-picker';
    if (options.size) root.dataset.size = options.size;
    const field = document.createElement('div');
    field.className = 'field';
    const select = document.createElement('select');
    select.className = 'value';
    // S2's design hides the visible label here, so the name has to come from somewhere.
    select.setAttribute('aria-label', options.label ?? "Select an option...");
    [...list.children].forEach((item) => select.add(new Option(item.textContent.trim())));
    const chevron = document.createElement('span');
    chevron.className = 'chevron';
    chevron.setAttribute('aria-hidden', 'true');
    field.append(select, chevron);
    const help = list.nextElementSibling?.matches('p') ? list.nextElementSibling : null;
    list.replaceWith(root);
    root.append(field);
    if (help) {
      help.classList.add('help-text');
      root.append(help);
    }
    root.classList.add('s2a-picker--ready');
    return root;
  });
}

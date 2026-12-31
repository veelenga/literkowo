import { el } from './dom';

const ENTER_LABEL = '⏎';
const PRIMARY_BUTTON_CLASS = 'button button-primary button-large';

const HINT_CLASS = 'kbd kbd-hint';
const PRIMARY_CLASS = 'kbd-on-primary';

export function primaryHint(): HTMLElement {
  return el('kbd', { class: `${HINT_CLASS} ${PRIMARY_CLASS}`, text: ENTER_LABEL });
}

export function primaryButton(
  label: string,
  onClick: () => void,
  extraClass?: string,
): HTMLElement {
  const className = extraClass ? `${PRIMARY_BUTTON_CLASS} ${extraClass}` : PRIMARY_BUTTON_CLASS;
  return el('button', { class: className, onClick }, label, primaryHint());
}

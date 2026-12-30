import { i18n } from '../i18n/i18n';
import { closeButton } from './closeButton';
import { el, type Child } from './dom';
import { CLOSE_KEY, createOverlay, onCardKeys, PRIMARY_KEY, type Overlay } from './overlay';
import { primaryButton } from './shortcutHint';

export interface StartCardActions {
  readonly onStart: () => void;
  readonly onClose: () => void;
}

interface StartCardOptions extends StartCardActions {
  readonly title: string;
  readonly closeLabel: string;
  readonly className?: string;
}

export function startCard(options: StartCardOptions, ...content: Child[]): Overlay {
  const { title, closeLabel, className = '', onStart, onClose } = options;
  const element = el(
    'div',
    { class: 'overlay' },
    el(
      'div',
      { class: `panel panel-center learn-panel ${className}`.trim() },
      closeButton(closeLabel, onClose),
      el('span', { class: 'eyebrow', text: title }),
      ...content,
      el('div', { class: 'actions' }, primaryButton(i18n.t.letsGo, onStart)),
    ),
  );
  const keys = new Map([
    [PRIMARY_KEY, onStart],
    [CLOSE_KEY, onClose],
  ]);
  return createOverlay(element, onCardKeys(keys));
}

export function cardHint(text: string): HTMLElement {
  return el('p', { class: 'learn-hint', text });
}

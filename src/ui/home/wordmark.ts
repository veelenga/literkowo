import { FINGER_COLORS, fingerFor } from '../../course/fingers';
import { i18n } from '../../i18n/i18n';
import { el } from '../dom';
import './wordmark.css';

export function wordmark(): HTMLElement {
  const name = i18n.t.appName;
  return el('h1', { class: 'wordmark', 'aria-label': name }, ...[...name].map(letterKey));
}

function letterKey(letter: string): HTMLElement {
  const finger = fingerFor(letter);
  return el('span', {
    class: 'wordmark-key',
    'aria-hidden': 'true',
    text: letter,
    style: finger && `--finger: ${FINGER_COLORS[finger]}`,
  });
}

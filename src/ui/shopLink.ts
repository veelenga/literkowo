import { i18n } from '../i18n/i18n';
import { el } from './dom';
import { icon } from './icons';
import './shopLink.css';

export function shopLink(onOpen: () => void, className = ''): HTMLButtonElement {
  const label = i18n.t.features.shop.open;
  return el(
    'button',
    {
      class: `button button-ghost shop-link ${className}`.trim(),
      type: 'button',
      title: label,
      'aria-label': label,
      onClick: onOpen,
    },
    icon('bag', 'shop-link-icon'),
    el('span', { class: 'shop-link-label', text: label }),
  );
}

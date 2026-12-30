import { el } from './dom';
import { icon, type IconName } from './icons';

interface HeaderButtonOptions {
  readonly symbol: IconName;
  readonly name: string;
  readonly className?: string;
  readonly news?: { readonly text: string; readonly dotClass: string } | false;
  readonly onOpen: () => void;
}

export function headerButton({
  symbol,
  name,
  className = '',
  news,
  onOpen,
}: HeaderButtonOptions): HTMLButtonElement {
  const label = news ? `${name}. ${news.text}` : name;
  return el(
    'button',
    {
      class: `header-button ${className}`.trim(),
      type: 'button',
      title: label,
      'aria-label': label,
      onClick: onOpen,
    },
    icon(symbol, 'header-button-icon'),
    el('span', { class: 'header-button-label', text: name }),
    news && el('span', { class: news.dotClass, 'aria-hidden': 'true' }),
  );
}

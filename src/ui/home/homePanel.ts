import { i18n } from '../../i18n/i18n';
import { closeButton } from '../closeButton';
import { el, type Child } from '../dom';
import './homePanel.css';

interface HomePanelOptions {
  readonly title: string;
  readonly className: string;
  readonly onClose: () => void;
}

export function homePanel(options: HomePanelOptions, ...children: Child[]): HTMLElement {
  const { title, className, onClose } = options;
  return el(
    'section',
    { class: `home-panel ${className}`, 'aria-label': title },
    closeButton(i18n.t.cancel, onClose),
    el('h2', { class: 'section-title', text: title }),
    ...children,
  );
}

export function panelField(label: string, control: HTMLElement): HTMLElement {
  return el(
    'div',
    { class: 'panel-field' },
    el('p', { class: 'field-label', text: label }),
    control,
  );
}

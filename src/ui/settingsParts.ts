import { i18n } from '../i18n/i18n';
import { el } from './dom';
import { headerButton } from './headerButton';
import { icon } from './icons';
import './settings.css';

export function settingsHeaderButton(onOpen: () => void): HTMLElement {
  return headerButton({
    symbol: 'gear',
    name: i18n.t.features.settings.open,
    className: 'settings-button',
    onOpen,
  });
}

export function settingsGearButton(onOpen: () => void): HTMLElement {
  const label = i18n.t.features.settings.open;
  return el(
    'button',
    { class: 'settings-gear', type: 'button', title: label, 'aria-label': label, onClick: onOpen },
    icon('gear', 'settings-gear-icon'),
  );
}

export function settingsTextButton(onOpen: () => void): HTMLElement {
  return el(
    'button',
    { class: 'button button-ghost settings-text-button', type: 'button', onClick: onOpen },
    icon('gear', 'settings-text-icon'),
    i18n.t.features.settings.open,
  );
}

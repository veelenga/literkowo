import type { KeyStats } from '../course/keyStats';
import { formatParts } from '../i18n/format';
import { i18n } from '../i18n/i18n';
import { el } from './dom';
import { icon } from './icons';
import { keyHeatmap } from './KeyHeatmap';
import { createOverlay, onShortcutKeys, type Overlay } from './overlay';
import { primaryButton } from './shortcutHint';

const ESCAPE_LABEL = 'Esc';

export interface PauseActions {
  readonly onResume: () => void;
  readonly onSettings: () => void;
  readonly onEnd?: () => void;
}

export function pauseOverlay(actions: PauseActions, keyStats: KeyStats): Overlay {
  const { onResume, onSettings, onEnd } = actions;
  const t = i18n.t;
  const escapeKey = el('kbd', { class: 'kbd', text: ESCAPE_LABEL });
  const resume = primaryButton(`▶ ${t.features.touch.resume}`, onResume);
  return createOverlay(
    el(
      'div',
      { class: 'overlay' },
      el(
        'div',
        { class: 'panel panel-center pause-panel' },
        el('span', { class: 'pause-badge' }, icon('pause', 'pause-icon')),
        el('h2', { class: 'pause-title', text: t.paused }),
        el('p', { class: 'pause-hint' }, ...formatParts(t.resumeHint, { key: escapeKey })),
        el(
          'div',
          { class: 'actions' },
          resume,
          settingsButton(onSettings),
          onEnd ? endRunButton(onEnd) : undefined,
        ),
        keyHeatmap(keyStats),
      ),
    ),
    onShortcutKeys(resume, { Enter: onResume }),
  );
}

function settingsButton(onOpen: () => void): HTMLElement {
  return el(
    'button',
    { class: 'button button-ghost settings-text-button', type: 'button', onClick: onOpen },
    icon('gear', 'settings-text-icon'),
    i18n.t.features.settings.open,
  );
}

function endRunButton(onEnd: () => void): HTMLElement {
  return el(
    'button',
    { class: 'button button-ghost pause-end', type: 'button', onClick: onEnd },
    i18n.t.features.arena.endRun,
  );
}

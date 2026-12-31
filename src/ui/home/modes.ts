import { dailyDay, hasFinishedToday } from '../../arena/daily';
import type { ArenaProfile } from '../../arena/keySets';
import { NO_MEDAL } from '../../arena/medals';
import { format } from '../../i18n/format';
import { i18n } from '../../i18n/i18n';
import { medalBadge, medalName } from '../arena/arenaParts';
import { el } from '../dom';
import { icon, type IconName } from '../icons';
import './modes.css';

const GAME_MODES = ['endless', 'daily', 'test'] as const;

export type GameMode = (typeof GAME_MODES)[number];

const MODE_ICONS = {
  endless: 'arena',
  daily: 'calendar',
  test: 'test',
} as const satisfies Record<GameMode, IconName>;

export function modeName(mode: GameMode): string {
  const copy = i18n.t.features;
  switch (mode) {
    case 'endless':
      return copy.arena.title;
    case 'daily':
      return copy.daily.name;
    case 'test':
      return copy.placement.title;
  }
}

export function modeTiles(
  profile: ArenaProfile,
  today: string,
  onOpen: (mode: GameMode) => void,
): HTMLElement {
  return el(
    'nav',
    { class: 'mode-tiles', 'aria-label': i18n.t.features.arena.modes },
    ...GAME_MODES.map((mode) =>
      el(
        'button',
        { class: 'mode-tile', type: 'button', 'data-mode': mode, onClick: () => onOpen(mode) },
        icon(MODE_ICONS[mode], 'mode-icon'),
        el('span', { text: modeName(mode) }),
        mode === 'daily' && dailyMark(profile, today),
      ),
    ),
  );
}

function dailyMark({ arena }: ArenaProfile, today: string): HTMLElement {
  const copy = i18n.t.features.daily;
  if (!hasFinishedToday(arena.daily, today)) {
    return el('span', {
      class: 'news-dot',
      title: copy.waiting,
      'aria-label': copy.waiting,
    });
  }
  const medal = dailyDay(arena.daily, today).best?.medal ?? NO_MEDAL;
  const label = format(copy.doneToday, { medal: medalName(medal) });
  const badge = medalBadge(medal, 'medal medal-small mode-medal');
  badge.title = label;
  badge.setAttribute('aria-label', label);
  return badge;
}

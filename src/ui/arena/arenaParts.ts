import type { ArenaDifficulty } from '../../arena/difficulty';
import { dailyDay, hasFinishedToday } from '../../arena/daily';
import type { ArenaProfile } from '../../arena/keySets';
import { NO_MEDAL, nextMedalGoal, type Medal } from '../../arena/medals';
import { todayOf } from '../../arena/week';
import { format } from '../../i18n/format';
import { i18n } from '../../i18n/i18n';
import { el } from '../dom';
import '../arena.css';
import { headerButton } from '../headerButton';
import { icon } from '../icons';

type MedalKey = 'none' | 'bronze' | 'silver' | 'gold';

const LARGE_MEDAL_CLASS = 'medal medal-large';

const MEDAL_KEYS: Readonly<Record<Medal, MedalKey>> = {
  0: 'none',
  1: 'bronze',
  2: 'silver',
  3: 'gold',
};

export function medalName(medal: Medal): string {
  return i18n.t.features.arena.medals[MEDAL_KEYS[medal]];
}

export function medalBadge(medal: Medal, className = 'medal'): HTMLElement {
  const name = medalName(medal);
  return el(
    'span',
    { class: `${className} is-${MEDAL_KEYS[medal]}`, title: name, 'aria-label': name },
    icon('star', 'medal-star'),
  );
}

export function largeMedalBadge(medal: Medal): HTMLElement {
  return medalBadge(medal, LARGE_MEDAL_CLASS);
}

export function nextMedalHint(medal: Medal): string {
  const copy = i18n.t.features.arena;
  const goal = nextMedalGoal(medal);
  if (!goal) return copy.topMedal;
  return format(copy.nextMedal, {
    medal: medalName(medal),
    next: medalName(goal.medal),
    wave: goal.waves,
    accuracy: goal.accuracyPercent,
  });
}

export function difficultyName({ id }: Pick<ArenaDifficulty, 'id'>): string {
  return i18n.t.features.arena.difficulties[id];
}

export function waveLabel(wave: number): string {
  return format(i18n.t.features.arena.wave, { wave });
}

export function arenaButton(
  profile: ArenaProfile,
  onOpen: () => void,
  today: string = todayOf(),
): HTMLElement {
  const waiting = !hasFinishedToday(profile.arena.daily, today);
  return headerButton({
    symbol: 'arena',
    name: i18n.t.features.arena.open,
    className: 'arena-button',
    news: waiting && {
      text: i18n.t.features.daily.waiting,
      dotClass: 'header-button-dot daily-dot',
    },
    onOpen,
  });
}

export function dailyMedalDot(
  profile: ArenaProfile,
  today: string = todayOf(),
): HTMLElement | null {
  const day = dailyDay(profile.arena.daily, today);
  if (day.tries === 0) return null;
  const medal = day.best?.medal ?? NO_MEDAL;
  const label = format(i18n.t.features.daily.doneToday, { medal: medalName(medal) });
  const dot = medalBadge(medal, 'medal daily-medal-dot');
  dot.title = label;
  dot.setAttribute('aria-label', label);
  return dot;
}

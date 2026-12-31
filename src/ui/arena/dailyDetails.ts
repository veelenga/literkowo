import {
  DAILY_TRIES,
  FAMILY_CHEST,
  dailyDay,
  familyStamps,
  hasFamilyChest,
  shownWeekStreak,
  triesLeft,
  weekCard,
} from '../../arena/daily';
import { deviceBoard, type BoardEntry } from '../../arena/dailyProgress';
import { formatOn, type DailyFormat } from '../../arena/formats';
import { keySetById, type KeySet } from '../../arena/keySets';
import { format } from '../../i18n/format';
import { i18n } from '../../i18n/i18n';
import type { Profile } from '../../profiles/Profile';
import { SECONDS_PER_MINUTE } from '../../units';
import { el } from '../dom';
import { xpBar } from '../progression';
import { medalName } from './arenaParts';
import { stampRow } from './stampRow';
import '../daily.css';

interface DailyView {
  readonly profile: Profile;
  readonly family: readonly Profile[];
  readonly today: string;
  readonly keySet: KeySet;
}

const FAMILY_SIZE = 2;
const FIRST_MINUTE = 1;
const BOARD_SEPARATOR = ', ';

export function dailyKeySet(profile: Profile, today: string, chosen: KeySet): KeySet {
  const fixed = dailyDay(profile.arena.daily, today).keySet;
  const pinned = fixed === undefined ? undefined : keySetById(fixed, profile.wordLanguage);
  return pinned ?? chosen;
}

export function isDailyPinned(profile: Profile, today: string): boolean {
  return dailyDay(profile.arena.daily, today).keySet !== undefined;
}

export function isDailyOver(profile: Profile, today: string): boolean {
  return triesLeft(profile.arena.daily, today) === 0;
}

export function dailyDetails(view: DailyView): Array<HTMLElement | null> {
  const daily = formatOn(view.today);
  return [
    el(
      'div',
      { class: 'daily-format', 'data-format': daily.id },
      el('strong', { class: 'daily-title', text: formatName(daily) }),
      el('p', { class: 'mode-rule', text: i18n.t.features.daily.formats[daily.id].rule }),
    ),
    stampRow(weekCard(view.profile.arena.daily, view.today)),
    infoLine(view, daily),
    boardLine(deviceBoard(view.family, view.today)),
    familyBar(view),
  ];
}

function formatName({ id }: Pick<DailyFormat, 'id'>): string {
  return i18n.t.features.daily.formats[id].name;
}

export function minutesText(seconds: number): string {
  const minutes = i18n.t.features.daily.minutes;
  return minutes[Math.round(seconds / SECONDS_PER_MINUTE) - FIRST_MINUTE] ?? minutes[0];
}

function infoLine({ profile, today, keySet }: DailyView, daily: DailyFormat): HTMLElement {
  const copy = i18n.t.features.daily;
  const record = profile.arena.daily;
  const weeks = shownWeekStreak(record, today);
  const facts = [
    minutesText(daily.seconds),
    keySet.region.name[i18n.current],
    format(copy.tries, { used: dailyDay(record, today).tries, total: DAILY_TRIES }),
    ...(weeks > 0 ? [format(copy.weekStreak, { weeks })] : []),
  ];
  return el('p', { class: 'daily-info' }, ...facts.map((text) => el('span', { text })));
}

function boardLine(entries: readonly BoardEntry[]): HTMLElement | null {
  if (entries.length === 0) return null;
  const copy = i18n.t.features.daily;
  const players = entries
    .map(({ name, medal }) =>
      format(copy.boardEntry, { name, medal: medalName(medal).toLocaleLowerCase(i18n.current) }),
    )
    .join(BOARD_SEPARATOR);
  return el('p', { class: 'daily-board', text: format(copy.board, { players }) });
}

function familyBar({ profile, family, today }: DailyView): HTMLElement | null {
  if (family.length < FAMILY_SIZE) return null;
  const copy = i18n.t.features.daily;
  const goal = FAMILY_CHEST.stamps;
  const stamps = Math.min(
    goal,
    familyStamps(
      family.map((member) => member.arena.daily),
      today,
    ),
  );
  const open = hasFamilyChest(profile.arena.daily, today);
  return el(
    'div',
    { class: open ? 'daily-family is-open' : 'daily-family' },
    el('span', { class: 'daily-family-label', text: copy.family }),
    xpBar(stamps / goal, 'xp-bar xp-bar-thin daily-family-bar').element,
    el('span', { class: 'daily-family-count', text: format(copy.familyCount, { stamps, goal }) }),
  );
}

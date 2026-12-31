import { difficultyAtLevel } from '../arena/difficulty';
import type { ArenaChoice } from '../arena/endlessPlan';
import { DAILY_FORMATS, formatOnWeekday } from '../arena/formats';
import { keySetById } from '../arena/keySets';
import { sfx } from '../audio/Sfx';
import { levelById, type Level } from '../course/catalog';
import {
  AVATARS,
  createProfile,
  WORD_LANGUAGES,
  type Profile,
  type WordLanguage,
} from '../profiles/Profile';
import type { DailyStart } from './ArenaFlow';

const LEVEL_PARAM = 'level';
const ARENA_PARAM = 'arena';
const PLACEMENT_PARAM = 'placement';
const PHRASES_PARAM = 'phrases';
const DAILY_PARAM = 'daily';
const WEEKDAY_PARAM = 'weekday';
const WEEKDAY_PATTERN = /^\d$/;
const PLACEMENT_ON = '1';
const ARENA_PATTERN = /^(\p{L}+)-(\d)$/u;
const DEV_PROFILE_NAME = 'Test';

export function devLevelFromUrl(): Level | undefined {
  const id = new URLSearchParams(location.search).get(LEVEL_PARAM);
  return id ? levelById(id) : undefined;
}

export function devArenaFromUrl(language: WordLanguage): ArenaChoice | undefined {
  const match = new URLSearchParams(location.search).get(ARENA_PARAM)?.match(ARENA_PATTERN);
  if (!match) return undefined;
  const [, keySetId, level] = match;
  const keySet = keySetById(keySetId, language);
  const difficulty = difficultyAtLevel(Number(level));
  return keySet && difficulty ? { keySet, difficulty } : undefined;
}

export function devDailyFromUrl(language: WordLanguage): DailyStart | undefined {
  const params = new URLSearchParams(location.search);
  const id = params.get(DAILY_PARAM);
  const keySet = id ? keySetById(id, language) : undefined;
  if (!keySet) return undefined;
  const weekday = params.get(WEEKDAY_PARAM);
  if (!weekday || !WEEKDAY_PATTERN.test(weekday)) return { keySet };
  const day = Number(weekday);
  return day < DAILY_FORMATS.length ? { keySet, format: formatOnWeekday(day) } : { keySet };
}

export function devPlacementFromUrl(): boolean {
  return new URLSearchParams(location.search).get(PLACEMENT_PARAM) === PLACEMENT_ON;
}

export function devPhrasesFromUrl(): WordLanguage | undefined {
  const value = new URLSearchParams(location.search).get(PHRASES_PARAM);
  return WORD_LANGUAGES.find((language) => language === value);
}

export function devProfile(active?: Profile): Profile {
  if (!active) return createProfile(DEV_PROFILE_NAME, AVATARS[0]);
  const profile = createProfile(DEV_PROFILE_NAME, active.avatar, active.wordLanguage);
  return { ...profile, inventory: active.inventory, equipped: active.equipped };
}

export function unlockAudioOnFirstInput(): void {
  const controller = new AbortController();
  const unlock = () => {
    controller.abort();
    sfx.unlock();
  };
  window.addEventListener('pointerdown', unlock, { signal: controller.signal });
  window.addEventListener('keydown', unlock, { signal: controller.signal });
}

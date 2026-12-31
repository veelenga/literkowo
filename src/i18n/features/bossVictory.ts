import type { ThemeId } from '../../course/catalog';

const pl: Record<ThemeId, string> = {
  meadow: 'Strażnik Polany pokonany!',
  forest: 'Strażnik Lasu pokonany!',
  mountains: 'Strażnik Gór pokonany!',
  cave: 'Strażnik Jaskini pokonany!',
  island: 'Strażnik Wyspy pokonany!',
};

const uk: typeof pl = {
  meadow: 'Вартового Галявини переможено!',
  forest: 'Вартового Лісу переможено!',
  mountains: 'Вартового Гір переможено!',
  cave: 'Вартового Печери переможено!',
  island: 'Вартового Острова переможено!',
};

export const bossVictory = { pl, uk };

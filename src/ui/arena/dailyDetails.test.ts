import { describe, expect, it } from 'vitest';
import type { DailyRecord } from '../../arena/record';
import { keySetById, type KeySet } from '../../arena/keySets';
import { GOLD, BRONZE } from '../../arena/medals';
import { createProfile, type Profile } from '../../profiles/Profile';
import { required } from '../../testing/required';
import { el } from '../dom';
import { dailyDetails, dailyKeySet } from './dailyDetails';

const FRIDAY = '2026-10-16';

const GORY: KeySet = required(keySetById('gory', 'pl'));

function record(overrides: Partial<DailyRecord> = {}): DailyRecord {
  return {
    date: FRIDAY,
    keySet: 'las',
    tries: 1,
    best: { score: 900, accuracy: 0.97, seconds: 180, medal: GOLD },
    stamps: ['2026-10-12', '2026-10-13', FRIDAY],
    chests: ['2026-W42/3'],
    weekStreak: 2,
    bestWeekStreak: 2,
    totalStamps: 8,
    ...overrides,
  };
}

function player(name: string, daily?: DailyRecord): Profile {
  const profile = createProfile(name, 'girl');
  return { ...profile, arena: { ...profile.arena, ...(daily ? { daily } : {}) } };
}

function render(profile = player('Ola'), family = [profile]) {
  const keySet = dailyKeySet(profile, FRIDAY, GORY);
  const card = el('div', {}, ...dailyDetails({ profile, family, today: FRIDAY, keySet }));
  const text = (selector: string) => card.querySelector(selector)?.textContent;
  const facts = [...card.querySelectorAll('.daily-info span')].map((fact) => fact.textContent);
  return { card, text, facts };
}

describe('dailyDetails', () => {
  it('names the format of the day, its length and the picked world', () => {
    const { text, facts, card } = render();
    expect(text('.daily-title')).toBe('Jedno serce');
    expect(text('.mode-rule')).toBe('Tylko jedno serce, za to wolniej. Uważaj!');
    expect(facts).toEqual(['3 minuty', 'Góry', 'Próby: 0 z 3']);
    expect(card.querySelector('.daily-board')).toBeNull();
  });

  it('marks the stamps of the week, today and the days ahead', () => {
    const { card } = render(player('Ola', record()));
    const stamps = [...card.querySelectorAll('.stamp')];
    expect(stamps.map((stamp) => stamp.querySelector('.stamp-day')?.textContent)).toEqual([
      'Pn',
      'Wt',
      'Śr',
      'Cz',
      'Pt',
      'So',
      'Nd',
    ]);
    expect(stamps.map((stamp) => stamp.classList.contains('is-stamped'))).toEqual([
      true,
      true,
      false,
      false,
      true,
      false,
      false,
    ]);
    expect(stamps[4].className).toContain('is-today');
    expect(stamps[5].className).toContain('is-ahead');
    expect(stamps[0].getAttribute('aria-label')).toBe('Pn: pieczątka');
  });

  it('keeps the world of the first try and shows the tries and the weeks in a row', () => {
    const { facts } = render(player('Ola', record()));
    expect(facts).toEqual(['3 minuty', 'Las', 'Próby: 1 z 3', 'Tygodnie z rzędu: 2']);
  });

  it('follows the picked world again on a new day', () => {
    const profile = player('Ola', record({ date: '2026-10-15' }));
    expect(dailyKeySet(profile, FRIDAY, GORY)).toBe(GORY);
  });

  it('lists who finished today and the family chest with two profiles or more', () => {
    const ola = player('Ola', record());
    const stas = player(
      'Staś',
      record({ best: { score: 1, accuracy: 0.9, seconds: 70, medal: BRONZE } }),
    );
    const ania = player('Ania', record({ date: '2026-10-15', stamps: ['2026-10-15'] }));
    const { card, text } = render(ola, [ola, stas, ania]);
    expect(text('.daily-board')).toBe('Dziś: Ola złoto, Staś brąz');
    expect(text('.daily-family-label')).toBe('Rodzinna skrzynia');
    expect(text('.daily-family-count')).toBe('7 z 10');
    expect(card.querySelector('.daily-family.is-open')).toBeNull();
  });

  it('hides the family chest on a device with one profile', () => {
    const { card } = render(player('Ola', record()));
    expect(card.querySelector('.daily-family')).toBeNull();
  });
});

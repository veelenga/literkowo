import { describe, expect, it, vi } from 'vitest';
import type { DailyRecord } from '../../arena/record';
import { SILVER } from '../../arena/medals';
import { createProfile } from '../../profiles/Profile';
import { modeTiles } from './modes';

const FRIDAY = '2026-10-16';
const DAILY: DailyRecord = {
  date: FRIDAY,
  keySet: 'polana',
  tries: 2,
  best: { score: 900, accuracy: 0.95, seconds: 180, medal: SILVER },
  stamps: [FRIDAY],
  chests: [],
  weekStreak: 0,
  bestWeekStreak: 0,
  totalStamps: 1,
};

function dailyMark(daily?: DailyRecord): Element | null {
  const profile = createProfile('Ola', 'girl');
  const arena = { ...profile.arena, ...(daily ? { daily } : {}) };
  return modeTiles({ ...profile, arena }, FRIDAY, vi.fn()).querySelector('[aria-label]');
}

describe('modeTiles', () => {
  it('shows a dot while the daily of today waits', () => {
    expect(dailyMark()?.className).toBe('news-dot');
    expect(dailyMark({ ...DAILY, date: '2026-10-15' })?.className).toBe('news-dot');
  });

  it('shows the best medal of today once the daily is done', () => {
    const mark = dailyMark(DAILY);
    expect(mark?.className).toContain('is-silver');
    expect(mark?.getAttribute('aria-label')).toBe('Wyzwanie dnia: Srebro');
  });
});

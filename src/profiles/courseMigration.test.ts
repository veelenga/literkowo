import { describe, expect, it } from 'vitest';
import { courseFor } from '../course/course';
import { courseProgress } from '../testing/courseProgress';
import { levelById } from '../course/catalog';
import { requireLevel } from '../testing/levels';
import { gradualCourseResults, lettersOnlyResults, phraseLevelResults } from './courseMigration';

const BOSS = '';
const OLD_COURSE: Readonly<Record<string, string>> = {
  'polana-1': 'fj',
  'polana-2': 'dk',
  'polana-3': 'sl',
  'polana-4': 'a',
  'polana-5': BOSS,
  'las-1': 'gh',
  'las-2': 'ei',
  'las-3': 'ru',
  'las-4': BOSS,
  'gory-1': 'ty',
  'gory-2': 'wo',
  'gory-3': 'qp',
  'gory-4': BOSS,
  'jaskinia-1': 'vm',
  'jaskinia-2': 'cn',
  'jaskinia-3': 'xz',
  'jaskinia-4': 'b',
  'jaskinia-5': BOSS,
  'wyspa-1': 'ąęó',
  'wyspa-2': 'łść',
  'wyspa-3': 'żźń',
  'wyspa-4': BOSS,
};

function result(stars: number) {
  return { stars, score: stars * 100, accuracy: 0.9, wpm: 10 };
}

function oldResults(ids: readonly string[], stars = 2): Record<string, unknown> {
  return Object.fromEntries(ids.map((id) => [id, result(stars)]));
}

function migratedIds(ids: readonly string[]): string[] {
  const migrated = phraseLevelResults(lettersOnlyResults(gradualCourseResults(oldResults(ids))));
  return Object.keys(migrated);
}

function lastTarget(oldId: string): string | undefined {
  const ids = migratedIds([oldId]);
  return ids.sort((a, b) => (levelById(a)?.order ?? 0) - (levelById(b)?.order ?? 0)).at(-1);
}

describe('gradualCourseResults', () => {
  it.each(Object.entries(OLD_COURSE))(
    'moves %s to the level that completes the same keys',
    (oldId, keys) => {
      const target = levelById(lastTarget(oldId) ?? '');
      expect(target?.regionId).toBe(oldId.split('-')[0]);
      if (keys === BOSS) return expect(target?.kind).toBe('boss');
      expect(['practice', 'review']).toContain(target?.kind);
      expect(target?.focusKeys).toContain([...keys].at(-1));
    },
  );

  it('marks the new levels before the target as done with the same stars', () => {
    const migrated = gradualCourseResults({ 'polana-1': result(3), 'polana-2': result(1) });
    expect(Object.keys(migrated)).toEqual([
      'polana-1',
      'polana-2',
      'polana-3',
      'polana-4',
      'polana-5',
      'polana-6',
      'polana-7',
    ]);
    expect(migrated['polana-2']).toEqual(result(3));
    expect(migrated['polana-3']).toEqual(result(1));
    expect(migrated['polana-7']).toEqual(result(1));
  });

  it('keeps a finished region finished and opens the next one', () => {
    const regionIds = Object.keys(OLD_COURSE).filter((id) => id.startsWith('polana-'));
    const course = courseFor('pl');
    const meadow = course.regions[0].levels;
    expect(migratedIds(regionIds)).toEqual(meadow.map((level) => level.id));
    const results = Object.fromEntries(meadow.map((level) => [level.id, result(2)]));
    expect(course.isUnlocked(course.regions[1].levels[0], courseProgress(results))).toBe(true);
  });

  it('leaves the next new level open after a half finished region', () => {
    const migrated = Object.keys(gradualCourseResults(oldResults(['las-1', 'las-2'])));
    expect(migrated.at(-1)).toBe('las-9');
    expect(migrated).not.toContain('las-10');
  });

  it('moves a result without stars only to its target', () => {
    const migrated = gradualCourseResults({ 'polana-1': result(3), 'polana-2': result(0) });
    expect(Object.keys(migrated)).toEqual(['polana-1', 'polana-2', 'polana-7']);
  });

  it('maps every old level of both courses', () => {
    const migrated = migratedIds(Object.keys(OLD_COURSE));
    const played = courseFor('pl').levels.filter((level) => level.kind !== 'phrases');
    expect(migrated).toEqual(played.map((level) => level.id));
  });

  it('ignores ids that were never part of the old course', () => {
    expect(gradualCourseResults({ 'polana-6': result(3), unknown: result(1) })).toEqual({});
    expect(gradualCourseResults(null)).toEqual({});
  });
});

describe('lettersOnlyResults', () => {
  it('moves the reviews and bosses after the removed symbol levels', () => {
    const migrated = lettersOnlyResults({
      'polana-15': result(1),
      'polana-16': result(1),
      'polana-17': result(1),
      'polana-18': result(2),
      'polana-19': result(3),
      'jaskinia-20': result(2),
      'jaskinia-23': result(1),
      'jaskinia-24': result(3),
      'wyspa-24': result(1),
    });
    expect(migrated).toEqual({
      'polana-15': result(1),
      'polana-16': result(2),
      'polana-17': result(3),
      'jaskinia-18': result(2),
      'jaskinia-19': result(3),
      'wyspa-24': result(1),
    });
  });

  it('gives no results for a broken value', () => {
    expect(lettersOnlyResults(null)).toEqual({});
  });
});

describe('phraseLevelResults', () => {
  it('moves the bosses after the new phrase levels and leaves those unplayed', () => {
    const migrated = phraseLevelResults({
      'las-16': result(1),
      'gory-15': result(2),
      'gory-16': result(3),
      'jaskinia-18': result(1),
      'jaskinia-19': result(2),
      'wyspa-24': result(1),
    });
    expect(migrated).toEqual({
      'las-16': result(1),
      'gory-15': result(2),
      'gory-17': result(3),
      'jaskinia-18': result(1),
      'jaskinia-20': result(2),
      'wyspa-25': result(1),
    });
  });

  it('keeps the place of a player who has beaten a boss that moved', () => {
    const migrated = phraseLevelResults(oldResults(['gory-15', 'gory-16', 'jaskinia-1']));
    const results = Object.fromEntries(Object.keys(migrated).map((id) => [id, result(2)]));
    const course = courseFor('pl');
    const progress = courseProgress(results);
    expect(course.current(progress)?.id).toBe('jaskinia-2');
    expect(course.isUnlocked(requireLevel('gory-16'), progress)).toBe(true);
  });

  it('gives no results for a broken value', () => {
    expect(phraseLevelResults(null)).toEqual({});
  });
});

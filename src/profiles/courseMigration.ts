import { isRecord, type RawRecord } from './raw';

const GRADUAL_COURSE_TARGETS: Readonly<Record<string, readonly number[]>> = {
  polana: [2, 7, 12, 17, 19],
  las: [4, 9, 14, 16],
  gory: [4, 9, 14, 16],
  jaskinia: [4, 9, 14, 22, 24],
  wyspa: [7, 14, 22, 24],
};
const NO_TARGET = 0;

const REMOVED_SYMBOL_LEVELS: readonly string[] = [
  'polana-16',
  'polana-17',
  'jaskinia-18',
  'jaskinia-19',
  'jaskinia-21',
  'jaskinia-22',
  'jaskinia-23',
];
const MOVED_LEVELS: Readonly<Partial<Record<string, string>>> = {
  'polana-18': 'polana-16',
  'polana-19': 'polana-17',
  'jaskinia-20': 'jaskinia-18',
  'jaskinia-24': 'jaskinia-19',
};

const BOSSES_AFTER_PHRASES: Readonly<Partial<Record<string, string>>> = {
  'gory-16': 'gory-17',
  'jaskinia-19': 'jaskinia-20',
  'wyspa-24': 'wyspa-25',
};

type ResultEntry = [levelId: string, result: unknown];

export function gradualCourseResults(value: unknown): RawRecord {
  if (!isRecord(value)) return {};
  const entries = Object.entries(GRADUAL_COURSE_TARGETS).flatMap(([regionId, targets]) =>
    targets.flatMap((target, position) => {
      const result = value[levelId(regionId, position + 1)];
      const previous = position > 0 ? targets[position - 1] : NO_TARGET;
      return result === undefined ? [] : spannedResults(regionId, previous + 1, target, result);
    }),
  );
  return Object.fromEntries(entries);
}

export function lettersOnlyResults(value: unknown): RawRecord {
  if (!isRecord(value)) return {};
  const kept = Object.entries(value).filter(([id]) => !REMOVED_SYMBOL_LEVELS.includes(id));
  return movedResults(kept, MOVED_LEVELS);
}

export function phraseLevelResults(value: unknown): RawRecord {
  return isRecord(value) ? movedResults(Object.entries(value), BOSSES_AFTER_PHRASES) : {};
}

function movedResults(
  entries: readonly ResultEntry[],
  moves: Readonly<Partial<Record<string, string>>>,
): RawRecord {
  return Object.fromEntries(entries.map(([id, result]) => [moves[id] ?? id, result]));
}

function spannedResults(
  regionId: string,
  first: number,
  target: number,
  result: unknown,
): ResultEntry[] {
  const from = hasStars(result) ? first : target;
  return Array.from({ length: target - from + 1 }, (_, offset) => [
    levelId(regionId, from + offset),
    result,
  ]);
}

function hasStars(result: unknown): boolean {
  return isRecord(result) && typeof result.stars === 'number' && result.stars > 0;
}

function levelId(regionId: string, index: number): string {
  return `${regionId}-${index}`;
}

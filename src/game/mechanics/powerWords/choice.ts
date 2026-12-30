import { isSpelledWith, randomLetters } from '../../../course/letters';
import type { WordLanguage } from '../../../profiles/Profile';
import { systemRandom, type RandomSource } from '../../../random';
import { POWER_SPECS, type Power } from './powers';

export interface PowerWord {
  readonly power: Power;
  readonly word: string;
  readonly isReal: boolean;
}

const GENERATED_LENGTH = { min: 4, max: 6 };

export function choosePower(
  powers: readonly Power[],
  previous: Power | undefined,
  random: RandomSource = systemRandom(),
): Power {
  const fresh = powers.filter((power) => power !== previous);
  return random.pick(fresh.length > 0 ? fresh : powers);
}

export function choosePowerWord(
  power: Power,
  allowedKeys: string,
  language: WordLanguage,
  random: RandomSource = systemRandom(),
): PowerWord {
  const fitting = POWER_SPECS[power].words[language].filter((word) =>
    isSpelledWith(word, allowedKeys),
  );
  if (fitting.length > 0) return { power, word: random.pick(fitting), isReal: true };
  return { power, word: randomLetters(allowedKeys, GENERATED_LENGTH, random), isReal: false };
}

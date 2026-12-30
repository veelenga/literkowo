import { isWithin, randomLetters } from '../../../course/letters';
import type { WordSource } from '../../../course/WordSource';
import { systemRandom, type RandomSource } from '../../../random';

export const BOMBER_WORD_LENGTH = { min: 6, max: 9 };

const BOSS_WORD_DRAWS = 12;

export function bomberWord(
  words: Pick<WordSource, 'bossWord'>,
  allowedKeys: string,
  random: RandomSource = systemRandom(),
): string {
  for (let draw = 0; draw < BOSS_WORD_DRAWS; draw += 1) {
    const word = words.bossWord();
    if (isWithin(word, BOMBER_WORD_LENGTH)) return word;
  }
  return randomLetters(allowedKeys, BOMBER_WORD_LENGTH, random);
}

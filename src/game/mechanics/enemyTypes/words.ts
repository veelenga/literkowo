import { isWithin } from '../../../course/letters';
import type { WordSource } from '../../../course/WordSource';
import type { RandomSource, NumberRange } from '../../../random';

const WORD_ATTEMPTS = 8;

export function wordWithin(words: WordSource, range: NumberRange): string {
  for (let attempt = 0; attempt < WORD_ATTEMPTS; attempt += 1) {
    const word = words.next();
    if (isWithin(word, range)) return word;
  }
  const short = words.shortWord();
  return isWithin(short, range) ? short : letters(words, range.min);
}

export function keyOf(words: WordSource, length: number): string {
  return Array.from({ length }, () => words.singleLetter()).join('');
}

export function repeatedKey(words: WordSource, range: NumberRange, random: RandomSource): string {
  return words.singleLetter().repeat(random.intWithin(range));
}

export function lettersWithin(words: WordSource, range: NumberRange, random: RandomSource): string {
  return letters(words, random.intWithin(range));
}

function letters(words: WordSource, count: number): string {
  let pool = '';
  while (pool.length < count) pool += words.next();
  return pool.slice(0, count);
}

export function sameLengthWord(words: WordSource, current: string): string {
  for (let attempt = 0; attempt < WORD_ATTEMPTS; attempt += 1) {
    const word = words.next();
    if (word.length === current.length && word !== current) return word;
  }
  return letters(words, current.length);
}

export function wordPair(words: WordSource): readonly [string, string] {
  const first = words.shortWord();
  let second = words.shortWord();
  for (let attempt = 1; attempt < WORD_ATTEMPTS && second === first; attempt += 1) {
    second = words.shortWord();
  }
  return [first, second];
}

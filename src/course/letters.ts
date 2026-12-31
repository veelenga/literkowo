import type { RandomSource, NumberRange } from '../random';

export const SPACE = ' ';

const LETTER = /[a-ząćęłńóśźż]/;

export function lettersIn(keys: string): string {
  return [...keys].filter((char) => LETTER.test(char)).join('');
}

export function isSpelledWith(word: string, keys: string): boolean {
  return [...word].every((char) => keys.includes(char));
}

export function isWithin(word: string, lengths: NumberRange): boolean {
  return word.length >= lengths.min && word.length <= lengths.max;
}

export function cappedRange({ min, max }: NumberRange, cap: number): NumberRange {
  return { min, max: Math.max(min, Math.min(max, cap)) };
}

export function randomLetters(keys: string, lengths: NumberRange, random: RandomSource): string {
  const letters = lettersIn(keys);
  return Array.from({ length: random.intWithin(lengths) }, () => random.pick([...letters])).join(
    '',
  );
}

import type { RandomSource, NumberRange } from '../random';

export const SPACE = ' ';
// Right Alt with the space bar types a no-break space on some keyboards.
const NO_BREAK_SPACE = '\u00a0';

export function withPlainSpace(char: string): string {
  return char === NO_BREAK_SPACE ? SPACE : char;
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
  return Array.from({ length: random.intWithin(lengths) }, () => random.pick([...keys])).join('');
}

import { describe, expect, it } from 'vitest';
import { WORD_LANGUAGES } from '../profiles/Profile';
import { LEVELS } from './catalog';
import { allowedKeysFor } from './course';
import { PRACTICE_LENGTHS } from './difficulty';
import { isSpelledWith, isWithin, lettersIn } from './letters';
import { WORD_LISTS } from './wordLists';

const POLISH_BLOCKLIST = [
  'alf',
  'broń',
  'digi',
  'dies',
  'dieje',
  'ety',
  'fajka',
  'fik',
  'gdak',
  'haha',
  'jaga',
  'jesie',
  'kies',
  'kupa',
  'mą',
  'owa',
  'piwo',
  'rusa',
  'rusk',
  'siki',
  'suty',
  'tyl',
  'wino',
  'wyt',
];

const ENGLISH_BLOCKLIST = ['beer', 'die', 'gun', 'kill', 'wine'];

const POLISH_WORD = /^[a-ząćęłńóśźż]+$/;
const ENGLISH_WORD = /^[a-z]+$/;
const LONGEST_WORD = 8;
const FIRST_VOWEL = 'a';
const MIN_SHORT_WORDS = 6;
const KEYS_WITHOUT_WORDS = { pl: 'qvx', en: 'q' } as const;

describe('WORD_LISTS', () => {
  it('has no blocked Polish words', () => {
    expect(WORD_LISTS.pl.filter((word) => POLISH_BLOCKLIST.includes(word))).toEqual([]);
  });

  it('keeps Polish words to lower case letters', () => {
    expect(WORD_LISTS.pl.filter((word) => !POLISH_WORD.test(word))).toEqual([]);
  });

  it('has no blocked English words', () => {
    expect(WORD_LISTS.en.filter((word) => ENGLISH_BLOCKLIST.includes(word))).toEqual([]);
  });

  it('keeps English words to lower case letters', () => {
    expect(WORD_LISTS.en.filter((word) => !ENGLISH_WORD.test(word))).toEqual([]);
  });

  it.each(WORD_LANGUAGES)('lists every %s word once and none that is too long', (language) => {
    const words = WORD_LISTS[language];
    expect(words.filter((word, index) => words.indexOf(word) !== index)).toEqual([]);
    expect(words.filter((word) => word.length > LONGEST_WORD)).toEqual([]);
  });

  it.each(WORD_LANGUAGES)('has short %s words for every practised letter', (language) => {
    const thin = LEVELS.filter((level) => level.kind === 'practice').filter((level) => {
      const keys = allowedKeysFor(level, language);
      const key = lettersIn(level.focusKeys);
      if (!key || !keys.includes(FIRST_VOWEL) || !keys.includes(key)) return false;
      if (KEYS_WITHOUT_WORDS[language].includes(key)) return false;
      const words = WORD_LISTS[language].filter(
        (word) =>
          word.includes(key) && isWithin(word, PRACTICE_LENGTHS) && isSpelledWith(word, keys),
      );
      return words.length < MIN_SHORT_WORDS;
    });
    expect(thin.map((level) => level.id)).toEqual([]);
  });
});

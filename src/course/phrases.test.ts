import { describe, expect, it } from 'vitest';
import { LEVELS, regionOf } from './catalog';
import { difficultyFor } from './difficulty';
import { isWithin } from './letters';
import { phrasesFor } from './phrases';
import { RECENT_WORDS } from './recentWords';
import { levelWordRules } from './wordRules';
import { MIN_REAL_CHOICES } from './WordSource';

const PHRASE = /^\p{Ll}+( \p{Ll}+){1,3}$/u;

const CASES = LEVELS.filter((level) => level.kind === 'phrases').flatMap((level) =>
  regionOf(level).languages.map((language) => ({ level, language, regionId: level.regionId })),
);

describe.each(CASES)('phrases of $regionId in $language', ({ level, language, regionId }) => {
  const phrases = phrasesFor(regionId, language);
  const { stages } = difficultyFor(level);

  it('have two to four lowercase words with single spaces', () => {
    expect(phrases.filter((phrase) => !PHRASE.test(phrase))).toEqual([]);
  });

  it('are spelled with the keys taught by then', () => {
    const { allowedKeys } = levelWordRules(level, language);
    const isKnown = (phrase: string) => [...phrase].every((char) => allowedKeys.includes(char));
    expect(phrases.filter((phrase) => !isKnown(phrase))).toEqual([]);
  });

  it('all practise a key of the region', () => {
    const practises = (phrase: string) => [...level.focusKeys].some((key) => phrase.includes(key));
    expect(phrases.filter((phrase) => !practises(phrase))).toEqual([]);
  });

  it('are enough for every stage and all fit one', () => {
    stages.forEach(({ lengths }) => {
      const fitting = phrases.filter((phrase) => isWithin(phrase, lengths));
      expect(fitting.length).toBeGreaterThanOrEqual(RECENT_WORDS + MIN_REAL_CHOICES);
    });
    const fits = (phrase: string) => stages.some(({ lengths }) => isWithin(phrase, lengths));
    expect(phrases.filter((phrase) => !fits(phrase))).toEqual([]);
  });

  it('are listed once', () => {
    expect(new Set(phrases).size).toBe(phrases.length);
  });
});

describe('phrasesFor', () => {
  it('refuses a region without phrases', () => {
    expect(() => phrasesFor('polana', 'pl')).toThrow('polana');
  });
});

import { describe, expect, it } from 'vitest';
import { WORD_LANGUAGES } from '../profiles/Profile';
import { needsRightAlt } from './fingers';
import { PHRASE_LISTS } from './phrases';

const PHRASE = /^[a-z]+( [a-z]+){1,3}$/;

describe.each(WORD_LANGUAGES)('phrases in %s', (language) => {
  const phrases = PHRASE_LISTS[language];

  it('have two to four lowercase words with single spaces', () => {
    phrases.forEach((phrase) => expect(phrase).toMatch(PHRASE));
  });

  it('need no right Alt', () => {
    expect(phrases.filter((phrase) => [...phrase].some(needsRightAlt))).toEqual([]);
  });

  it('are listed once', () => {
    expect(new Set(phrases).size).toBe(phrases.length);
  });
});

import { describe, expect, it } from 'vitest';
import { isWithin } from '../course/letters';
import { PHRASE_LISTS } from '../course/phrases';
import { RECENT_WORDS } from '../course/recentWords';
import { MIN_REAL_CHOICES } from '../course/WordSource';
import { WORD_LANGUAGES } from '../profiles/Profile';
import { scriptedWords } from '../testing/runWords';
import { PHRASE_STAGES, phrasePlan } from './phrasePlan';

const SEEDS = [1, 2, 3];

describe.each(WORD_LANGUAGES)('phrase plan in %s', (language) => {
  const phrases = PHRASE_LISTS[language];
  const plan = phrasePlan(language);

  it('has enough phrases for every stage', () => {
    PHRASE_STAGES.forEach(({ lengths }) => {
      const fitting = phrases.filter((phrase) => isWithin(phrase, lengths));
      expect(fitting.length).toBeGreaterThanOrEqual(RECENT_WORDS + MIN_REAL_CHOICES);
    });
  });

  it('can show every phrase of the list', () => {
    const fits = (phrase: string) => PHRASE_STAGES.some(({ lengths }) => isWithin(phrase, lengths));
    expect(phrases.filter((phrase) => !fits(phrase))).toEqual([]);
  });

  it.each(SEEDS)('sends only listed phrases, each once, with seed %i', (seed) => {
    const [sent] = scriptedWords({ ...plan, seed }, language, 1);
    expect(sent).toHaveLength(plan.phaseAt(0)?.count ?? 0);
    sent.forEach((phrase) => expect(phrases).toContain(phrase));
    expect(new Set(sent).size).toBe(sent.length);
  });

  it('has one phase', () => {
    expect(plan.phaseAt(1)).toBeUndefined();
  });
});

import { COINS_PER_WORD } from '../course/coins';
import type { Level } from '../course/catalog';
import { courseFor } from '../course/course';
import type { Pace, WordStage } from '../course/difficulty';
import { SPACE } from '../course/letters';
import { PHRASE_LISTS } from '../course/phrases';
import type { WordRules } from '../course/wordRules';
import { stagesSpan } from '../course/wordStages';
import type { WordLanguage } from '../profiles/Profile';
import { LEVEL_HIT_COST, LEVEL_LIVES, LEVEL_XP_FACTOR } from './LevelPlan';
import type { RunPhase, RunPlan } from './RunPlan';

const PHRASES_ON_BOARD = 2;
const SPAWN_INTERVAL = 2.5;
const PACE: Pace = {
  count: 12,
  speed: 0.28,
  spawnInterval: SPAWN_INTERVAL,
  rampTo: { speed: 0.16, spawnInterval: SPAWN_INTERVAL },
};

export const PHRASE_STAGES: readonly WordStage[] = [
  { kind: 'words', share: 0.35, lengths: { min: 8, max: 12 } },
  { kind: 'words', share: 0.35, lengths: { min: 13, max: 16 } },
  { kind: 'words', share: 0.3, lengths: { min: 17, max: 20 } },
];

export function phraseLevel(language: WordLanguage): Level {
  const last = courseFor(language).levels.at(-1);
  if (!last) throw new Error(`A course without levels: ${language}`);
  return last;
}

export function phrasePlan(language: WordLanguage): RunPlan {
  const phase: RunPhase = {
    kind: 'phrases',
    ...PACE,
    boardSize: PHRASES_ON_BOARD,
    words: phraseRules(language),
  };
  return {
    lives: LEVEL_LIVES,
    hitCost: LEVEL_HIT_COST,
    xpFactor: LEVEL_XP_FACTOR,
    coinsPerWord: COINS_PER_WORD,
    allMechanicsUnlocked: false,
    phaseAt: (index) => [phase][index],
  };
}

function phraseRules(language: WordLanguage): WordRules {
  const letters = courseFor(language).allowedKeys(phraseLevel(language));
  const lengths = stagesSpan(PHRASE_STAGES);
  return {
    allowedKeys: `${letters}${SPACE}`,
    focusKeys: '',
    lengths,
    generatedLengths: lengths,
    stages: PHRASE_STAGES,
    realWordsOnly: true,
    wordList: PHRASE_LISTS[language],
  };
}

import type { WordLanguage } from '../profiles/Profile';
import type { NumberRange } from '../random';
import type { Level } from './catalog';
import { courseFor } from './course';
import { difficultyFor, type WordStage } from './difficulty';

export interface WordRules {
  readonly allowedKeys: string;
  readonly focusKeys: string;
  readonly lengths: NumberRange;
  readonly generatedLengths: NumberRange;
  readonly stages?: readonly WordStage[];
  readonly realWordsOnly?: boolean;
  readonly wordList?: readonly string[];
}

export function levelWordRules(level: Level, language: WordLanguage): WordRules {
  const { lengths, generatedLengths, stages } = difficultyFor(level);
  return {
    allowedKeys: courseFor(language).allowedKeys(level),
    focusKeys: level.focusKeys,
    lengths,
    generatedLengths,
    stages,
  };
}

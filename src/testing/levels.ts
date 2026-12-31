import { levelById, LEVELS, type Level, type LevelKind } from '../course/catalog';
import { levelWordRules } from '../course/wordRules';
import { WordSource, type KeyWeights } from '../course/WordSource';
import type { WordLanguage } from '../profiles/Profile';

const TEACHING_KINDS: readonly LevelKind[] = ['learn', 'practice', 'review'];

export const TEACHING_LEVELS = LEVELS.filter((level) => TEACHING_KINDS.includes(level.kind));

export function requireLevel(id: string): Level {
  const level = levelById(id);
  if (!level) throw new Error(`Missing level ${id}`);
  return level;
}

export function levelWords(level: Level, language: WordLanguage, weights?: KeyWeights): WordSource {
  return new WordSource(language, levelWordRules(level, language), weights);
}

import type { WordLanguage } from '../profiles/Profile';
import { systemRandom, type RandomSource, type NumberRange } from '../random';
import type { WordStageKind } from './difficulty';
import { cappedRange, isSpelledWith, isWithin, lettersIn } from './letters';
import { RecentWords } from './recentWords';
import { typability } from './typability';
import type { WordRules } from './wordRules';
import { WORD_LISTS } from './wordLists';
import { lengthsAt, stageAt } from './wordStages';

export const MIN_REAL_CHOICES = 3;
export const BOSS_MIN_LENGTH = 4;
const BOSS_GENERATED_LENGTH: NumberRange = { min: 5, max: 7 };
const BOSS_LENGTHS: NumberRange = { min: BOSS_MIN_LENGTH, max: Number.POSITIVE_INFINITY };
export const SHORT_LENGTH: NumberRange = { min: 3, max: 4 };
const NEW_KEY_BIAS = 0.5;
const MAX_DRAWS = 10;
const NO_STARTS: ReadonlySet<string> = new Set();
const EVEN_WEIGHT = 1;
const NO_STAGES = [] as const;
const TYPABILITY_DRAWS = 4;
const TYPABILITY_FLOOR = 0.25;

export interface KeyWeights {
  weightOf(key: string): number;
}

interface WordPools {
  readonly rules: WordRules;
  readonly fresh: string;
  readonly realWords: readonly string[];
  readonly ease: ReadonlyMap<string, number>;
  readonly byKeys: Map<string, readonly string[]>;
}

export const EVEN_WEIGHTS: KeyWeights = { weightOf: () => EVEN_WEIGHT };

export class WordSource {
  private pools: WordPools;
  private readonly queuedBossWords: string[] = [];

  constructor(
    private readonly language: WordLanguage,
    rules: WordRules,
    private readonly weights: KeyWeights = EVEN_WEIGHTS,
    private readonly random: RandomSource = systemRandom(),
    private readonly recent: RecentWords = new RecentWords(),
  ) {
    this.pools = poolsFor(language, rules);
  }

  use(rules: WordRules): void {
    if (rules !== this.pools.rules) this.pools = poolsFor(this.language, rules);
  }

  singleLetter(takenStarts = NO_STARTS): string {
    const open = [...this.fresh].filter((char) => !takenStarts.has(char)).join('');
    return this.randomChar(open || this.fresh);
  }

  next(takenStarts = NO_STARTS): string {
    return this.shown(drawAvoiding(takenStarts, () => this.anyWord(this.pools.rules.lengths)));
  }

  stagedWord(progress: number, takenStarts = NO_STARTS): string {
    const point = stageAt(this.pools.rules.stages ?? NO_STAGES, progress);
    if (!point) return this.next(takenStarts);
    const lengths = lengthsAt(point.stage.lengths, point.progress);
    return this.shown(drawAvoiding(takenStarts, () => this.stageWord(point.stage.kind, lengths)));
  }

  bossWord(): string {
    const queued = this.queuedBossWords.shift();
    if (queued) return queued;
    const long = this.wordsWith(this.allowed, BOSS_LENGTHS);
    return this.shown(
      this.openWord(long) ?? this.generate(BOSS_GENERATED_LENGTH, lettersIn(this.allowed)),
    );
  }

  shortWord(): string {
    const short = this.wordsWith(this.allowed, SHORT_LENGTH);
    return this.shown(this.openWord(short) ?? this.generate(SHORT_LENGTH, lettersIn(this.allowed)));
  }

  queueBossWord(word: string): void {
    this.queuedBossWords.push(word);
  }

  private get allowed(): string {
    return this.pools.rules.allowedKeys;
  }

  private get fresh(): string {
    return this.pools.fresh;
  }

  private stageWord(kind: WordStageKind, lengths: NumberRange): string {
    if (kind === 'combos') return this.combo(lengths, this.fresh);
    if (kind === 'focusWords') return this.focusWord(lengths);
    return this.anyWord(lengths);
  }

  private anyWord(lengths: NumberRange): string {
    if (this.pools.rules.realWordsOnly) return this.listedWord(lengths);
    const keys = this.targetKeys();
    return this.realWord(lengths, keys) ?? this.combo(this.generatedWithin(lengths), keys);
  }

  private listedWord(lengths: NumberRange): string {
    const all = this.wordsWith(this.allowed, lengths);
    const word =
      this.openWord(this.wordsWith(this.fresh, lengths)) ??
      this.openWord(all) ??
      this.pickWord(all) ??
      this.pickWord(this.pools.realWords);
    return word ?? this.combo(this.generatedWithin(lengths), this.fresh);
  }

  private realWord(lengths: NumberRange, keys: string): string | undefined {
    const word = this.openWord(this.wordsWith(keys, lengths));
    if (word || this.isGeneratedTurn()) return word;
    return this.openWord(this.wordsWith(this.allowed, lengths));
  }

  private focusWord(lengths: NumberRange): string {
    const keys = this.targetKeys();
    return this.openWord(this.wordsWith(keys, lengths)) ?? this.combo(lengths, keys);
  }

  private targetKeys(): string {
    const { allowedKeys } = this.pools.rules;
    return this.fresh === allowedKeys ? allowedKeys : this.pickChar(this.fresh);
  }

  private openWord(words: readonly string[]): string | undefined {
    const open = words.filter((word) => !this.recent.has(word));
    const unseen = open.filter((word) => !this.recent.hasElsewhere(word));
    return this.choose(unseen) ?? this.choose(open);
  }

  private choose(words: readonly string[]): string | undefined {
    return words.length >= MIN_REAL_CHOICES ? this.pickWord(words) : undefined;
  }

  private shown(word: string): string {
    this.recent.add(word);
    return word;
  }

  private wordsWith(keys: string, lengths: NumberRange): readonly string[] {
    const id = `${keys} ${lengths.min} ${lengths.max}`;
    const cached = this.pools.byKeys.get(id);
    if (cached) return cached;
    const { realWords } = this.pools;
    const words = isMark(keys)
      ? realWords.map((word) => word + keys)
      : realWords.filter((word) => usesAny(word, keys));
    const fitting = words.filter((word) => isWithin(word, lengths));
    this.pools.byKeys.set(id, fitting);
    return fitting;
  }

  private generatedWithin(lengths: NumberRange): NumberRange {
    return cappedRange(lengths, this.pools.rules.generatedLengths.max);
  }

  private pickWord(words: readonly string[]): string | undefined {
    const weights = new Map([...this.allowed].map((char) => [char, this.weightOf(char)]));
    const weakness = (word: string) =>
      Math.max(...[...word].map((char) => weights.get(char) ?? EVEN_WEIGHT));
    const ease = (word: string) => this.pools.ease.get(word) ?? easeOf(word, this.fresh);
    return this.weightedPick(words, (word) => weakness(word) * ease(word));
  }

  private pickChar(pool: string): string {
    return this.weightedPick([...pool], (char) => this.weightOf(char)) ?? this.randomChar(pool);
  }

  private weightOf(char: string): number {
    return Math.max(0, this.weights.weightOf(char));
  }

  private generate(range: NumberRange, pool: string): string {
    const fresh = [...this.fresh].filter((char) => pool.includes(char)).join('') || pool;
    const length = this.random.intWithin(range);
    return easiestOf(() => Array.from({ length }, () => this.biasedChar(pool, fresh)).join(''));
  }

  private combo(range: NumberRange, keys: string): string {
    const length = this.random.intWithin(range);
    return easiestOf(() => {
      const anchor = this.random.int(length);
      return Array.from({ length }, (_, index) =>
        index === anchor ? this.pickChar(keys) : this.biasedChar(this.allowed, this.fresh),
      ).join('');
    });
  }

  private biasedChar(pool: string, fresh: string): string {
    return this.random.next() < NEW_KEY_BIAS ? this.pickChar(fresh) : this.pickChar(pool);
  }

  private weightedPick<T>(items: readonly T[], weightOf: (item: T) => number): T | undefined {
    const weights = items.map(weightOf);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    if (total <= 0) return items.length ? this.random.pick(items) : undefined;
    let remaining = this.random.next() * total;
    const index = weights.findIndex((weight) => (remaining -= weight) < 0);
    return items[index < 0 ? items.length - 1 : index];
  }

  private randomChar(pool: string): string {
    return pool[this.random.int(pool.length)];
  }

  private isGeneratedTurn(): boolean {
    return this.random.next() <= NEW_KEY_BIAS;
  }
}

function poolsFor(language: WordLanguage, rules: WordRules): WordPools {
  const fresh = rules.focusKeys || rules.allowedKeys;
  const realWords = WORD_LISTS[language].filter((word) => isSpelledWith(word, rules.allowedKeys));
  const ease = new Map(realWords.map((word) => [word, easeOf(word, fresh)]));
  return { rules, fresh, realWords, ease, byKeys: new Map() };
}

function easeOf(word: string, fresh: string): number {
  return TYPABILITY_FLOOR + typability(word, fresh);
}

function isMark(keys: string): boolean {
  return keys.length === 1 && lettersIn(keys) === '';
}

function usesAny(word: string, keys: string): boolean {
  return [...word].some((char) => keys.includes(char));
}

function easiestOf(draw: () => string): string {
  const candidates = Array.from({ length: TYPABILITY_DRAWS }, draw);
  return candidates.reduce((best, word) => (typability(word) > typability(best) ? word : best));
}

function drawAvoiding(takenStarts: ReadonlySet<string>, draw: () => string): string {
  let word = draw();
  for (let attempt = 1; attempt < MAX_DRAWS && takenStarts.has(word[0]); attempt += 1) {
    word = draw();
  }
  return word;
}

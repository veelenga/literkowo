import { RecentWords } from '../course/recentWords';
import { WordSource, type KeyWeights } from '../course/WordSource';
import type { WordRules } from '../course/wordRules';
import type { WordLanguage } from '../profiles/Profile';
import type { RandomSource } from '../random';
import type { Phase } from './RunPlan';

const WORDS_STREAM = 'scriptWords';
const ARC_STREAM = 'scriptArc';
const SPAWN_ARC = halfCircleWith(0.35);
const BOSS_ARC = halfCircleWith(-0.52);
const BEHIND_HERO_GAP = 0.6;
const NO_STARTS: ReadonlySet<string> = new Set();
const FIRST_PHASE = 0;

interface SpawnArc {
  readonly from: number;
  readonly span: number;
}

export interface SpawnScriptSetup {
  readonly language: WordLanguage;
  readonly random: RandomSource;
  readonly weights: KeyWeights;
  readonly seeded: boolean;
}

interface PhaseScript {
  readonly words: WordSource;
  readonly arc: RandomSource;
}

export class SpawnScript {
  private current: PhaseScript;
  private spawns = 0;
  readonly recent = new RecentWords();

  constructor(
    private readonly setup: SpawnScriptSetup,
    firstRules: WordRules,
  ) {
    this.current = this.phaseScript(FIRST_PHASE, firstRules);
  }

  startPhase(phaseIndex: number, rules: WordRules): void {
    this.current = this.phaseScript(phaseIndex, rules);
  }

  word(phase: Phase, spawned: number, liveStarts: ReadonlySet<string>): string {
    const { words } = this.current;
    const taken = this.setup.seeded ? NO_STARTS : liveStarts;
    if (phase.kind === 'warmup') return words.singleLetter(taken);
    return words.stagedWord(spawned / phase.count, taken);
  }

  angle(): number {
    return spawnAngle(this.current.arc);
  }

  bossAngle(): number {
    return spawnAngle(this.current.arc, BOSS_ARC);
  }

  nextIndex(): number {
    const index = this.spawns;
    this.spawns += 1;
    return index;
  }

  private phaseScript(phaseIndex: number, rules: WordRules): PhaseScript {
    const { language, random, weights } = this.setup;
    return {
      words: new WordSource(
        language,
        rules,
        weights,
        random.stream(WORDS_STREAM, phaseIndex),
        this.recent,
      ),
      arc: random.stream(ARC_STREAM, phaseIndex),
    };
  }
}

export function spawnAngle(random: RandomSource, { from, span } = SPAWN_ARC): number {
  const sides = span - BEHIND_HERO_GAP;
  const turn = random.next() * sides;
  return from + turn + (turn > sides / 2 ? BEHIND_HERO_GAP : 0);
}

function halfCircleWith(margin: number): SpawnArc {
  return { from: Math.PI - margin, span: Math.PI + margin * 2 };
}

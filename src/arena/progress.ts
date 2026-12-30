import type { RunCoins } from '../course/coins';
import { creditRun, type RunTotals } from '../course/progress';
import type { Profile } from '../profiles/Profile';
import type { ArenaDifficulty } from './difficulty';
import { arenaPayout } from './economy';
import type { KeySet } from './keySets';
import { medalFor, type Medal } from './medals';
import {
  arenaKey,
  isNewBestWave,
  paidMedal,
  withEndlessRun,
  type ArenaRecord,
  type EndlessRun,
} from './record';

const NOT_A_LEVEL = { perfect: false, wpm: 0 } as const;

export interface EndlessAttempt extends RunTotals, RunCoins {
  readonly keySet: KeySet;
  readonly difficulty: ArenaDifficulty;
  readonly wavesCleared: number;
  readonly accuracy: number;
  readonly date: string;
}

export interface ArenaRunTotals extends RunTotals {
  readonly coins: number;
  readonly arena: ArenaRecord;
}

export interface EndlessOutcome {
  readonly profile: Profile;
  readonly medal: Medal;
  readonly newBestWave: boolean;
  readonly coins: number;
}

export function recordEndlessRun(profile: Profile, attempt: EndlessAttempt): EndlessOutcome {
  const run = endlessRunOf(attempt);
  const newBestWave = isNewBestWave(profile.arena, run);
  const coins = arenaPayout({
    runCoins: attempt.runCoins,
    coinBoost: attempt.coinBoost,
    paidMedal: paidMedal(profile.arena, run.key),
    medal: run.medal,
    newBestWave,
  });
  const updated = withArenaRun(profile, {
    ...attempt,
    coins,
    arena: withEndlessRun(profile.arena, run),
  });
  return { profile: updated, medal: run.medal, newBestWave, coins };
}

export function withArenaRun(profile: Profile, run: ArenaRunTotals): Profile {
  return creditRun({ ...profile, arena: run.arena }, run, { ...NOT_A_LEVEL, coins: run.coins });
}

function endlessRunOf(attempt: EndlessAttempt): EndlessRun {
  const { keySet, difficulty, wavesCleared, score, accuracy, date } = attempt;
  return {
    key: arenaKey(keySet.id, difficulty.id),
    wavesCleared,
    score,
    accuracy,
    medal: medalFor({ wavesCleared, accuracy }),
    date,
  };
}

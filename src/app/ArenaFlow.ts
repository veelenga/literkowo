import { triesLeft } from '../arena/daily';
import { dailyPlan, type DailyChoice } from '../arena/dailyPlan';
import { payFamilyChest, recordDailyRun, type DailyAttempt } from '../arena/dailyProgress';
import { endlessPlan, type ArenaChoice } from '../arena/endlessPlan';
import { formatOn, type DailyFormat } from '../arena/formats';
import type { KeySet } from '../arena/keySets';
import { recordEndlessRun, type EndlessAttempt, type EndlessOutcome } from '../arena/progress';
import { systemClock, todayOf, type Clock } from '../arena/week';
import type { GameResult } from '../game/Game';
import type { Profile } from '../profiles/Profile';
import { arenaResult, type ArenaRunSummary } from '../ui/arena/ArenaResult';
import { dailyResult } from '../ui/arena/DailyResult';
import type { GameMode } from '../ui/home/modes';
import type { ShopTab } from '../ui/ShopPanel';
import { earnedOf } from './earned';
import { visitShop, type FlowHost } from './flowHost';
import { runCoinsOf, runTotalsOf } from './runTotals';

export interface ArenaHost extends FlowHost {
  profiles(): readonly Profile[];
}

export interface DailyStart {
  readonly keySet: KeySet;
  readonly format?: DailyFormat;
  readonly previous?: ArenaChoice;
}

export class ArenaFlow {
  constructor(
    private readonly host: ArenaHost,
    private readonly clock: Clock = systemClock,
  ) {}

  collectFamilyChest(profile: Profile): Profile {
    const paid = payFamilyChest(profile, this.familyOf(profile), todayOf(this.clock));
    return paid.coins > 0 ? this.host.save(paid.profile) : profile;
  }

  start(profile: Profile, choice: ArenaChoice): void {
    this.host.startRun(profile, {
      level: choice.keySet.bossLevel,
      plan: endlessPlan(choice),
      rotateHint: false,
      canEnd: true,
      onFinished: (result) => this.finish(profile, choice, result),
      restart: () => this.start(profile, choice),
    });
  }

  startDaily(profile: Profile, start: DailyStart): void {
    const day = todayOf(this.clock);
    if (triesLeft(profile.arena.daily, day) === 0) return this.showMode('daily', start.previous);
    const choice = { keySet: start.keySet, format: start.format ?? formatOn(day), day };
    this.host.startRun(profile, {
      level: start.keySet.bossLevel,
      plan: dailyPlan(choice),
      rotateHint: false,
      canEnd: false,
      onFinished: (result) => this.finishDaily(profile, start, choice, result),
      restart: () => this.startDaily(profile, start),
    });
  }

  private finish(profile: Profile, choice: ArenaChoice, result: GameResult): void {
    const outcome = recordEndlessRun(profile, endlessAttemptOf(choice, result));
    const updated = this.host.save(outcome.profile);
    this.host.openOverlay(
      arenaResult(summaryOf(profile, updated, result, outcome), {
        onBack: this.host.dismissThen(() => this.showMode('endless', choice)),
        onRetry: this.host.dismissThen(() => this.start(updated, choice)),
        onShop: (tab) => this.host.dismissThen(() => this.openShop('endless', choice, tab))(),
      }),
    );
  }

  private finishDaily(
    profile: Profile,
    start: DailyStart,
    choice: DailyChoice,
    result: GameResult,
  ): void {
    const outcome = recordDailyRun(profile, dailyAttemptOf(choice, result), this.familyOf(profile));
    const updated = this.host.save(outcome.profile);
    const earned = earnedOf(profile, updated, result.xp, outcome.payout.total);
    const { previous } = start;
    this.host.openOverlay(
      dailyResult(
        { result, format: choice.format, outcome, earned },
        {
          onBack: this.host.dismissThen(() => this.showMode('daily', previous)),
          onRetry: this.host.dismissThen(() => this.startDaily(updated, start)),
          onShop: (tab) => this.host.dismissThen(() => this.openShop('daily', previous, tab))(),
        },
      ),
    );
  }

  private showMode(panel: GameMode, choice?: ArenaChoice): void {
    this.host.showHome({ panel, choice });
  }

  private openShop(panel: GameMode, choice?: ArenaChoice, tab?: ShopTab): void {
    visitShop(this.host, () => this.showMode(panel, choice), tab);
  }

  private familyOf(profile: Profile): Profile[] {
    const others = this.host.profiles().filter((member) => member.id !== profile.id);
    return [...others, profile];
  }
}

function summaryOf(
  before: Profile,
  after: Profile,
  result: GameResult,
  outcome: EndlessOutcome,
): ArenaRunSummary {
  return {
    result,
    wavesCleared: result.phasesCleared,
    medal: outcome.medal,
    newRecord: outcome.newBestWave,
    earned: earnedOf(before, after, result.xp, outcome.coins),
  };
}

function endlessAttemptOf(choice: ArenaChoice, result: GameResult): EndlessAttempt {
  return {
    ...runTotalsOf(result),
    ...runCoinsOf(result),
    ...choice,
    wavesCleared: result.phasesCleared,
    accuracy: result.accuracy,
    date: todayOf(),
  };
}

function dailyAttemptOf(choice: DailyChoice, result: GameResult): DailyAttempt {
  return {
    ...runTotalsOf(result),
    ...runCoinsOf(result),
    choice,
    completed: result.won,
    seconds: result.seconds,
    accuracy: result.accuracy,
    wpm: result.wpm,
  };
}

import {
  placementOutcome,
  placementStages,
  type PlacementOutcome,
  type PlacementStage,
} from '../arena/placement';
import { placementLevel, placementPlan } from '../arena/placementPlan';
import {
  FINGERS_CARD_ID,
  recordPlacement,
  showsFingersCard,
  skippedKeys,
  startRegion,
  type PlacementAttempt,
} from '../arena/placementProgress';
import { todayOf } from '../arena/week';
import type { Region } from '../course/catalog';
import { markStorySeen } from '../course/progress';
import type { GameResult } from '../game/Game';
import type { Profile } from '../profiles/Profile';
import { fingersCard } from '../ui/placement/FingersCard';
import { placementIntro } from '../ui/placement/PlacementIntro';
import { placementResult } from '../ui/placement/PlacementResult';
import { earnedOf } from './earned';
import { visitShopFromMap, type FlowHost, type Leave } from './flowHost';
import { runCoinsOf, runTotalsOf } from './runTotals';

export interface PlacementHost extends FlowHost {
  showArena(profile: Profile): void;
}

export class PlacementFlow {
  constructor(private readonly host: PlacementHost) {}

  offer(profile: Profile, onClose: () => void): void {
    const stages = placementStages(profile.wordLanguage);
    this.host.openOverlay(
      placementIntro(regionsOf(stages), {
        onStart: this.host.dismissThen(() => this.start(profile)),
        onClose: this.host.dismissThen(onClose),
      }),
    );
  }

  start(profile: Profile): void {
    const stages = placementStages(profile.wordLanguage);
    this.host.startRun(profile, {
      level: placementLevel(stages),
      plan: placementPlan(stages),
      rotateHint: false,
      canEnd: false,
      onFinished: (result) => this.finish(profile, stages, result),
      restart: () => this.start(profile),
    });
  }

  private finish(profile: Profile, stages: readonly PlacementStage[], result: GameResult): void {
    const outcome = placementOutcome(stages, result.phases);
    const record = recordPlacement(profile, attemptOf(outcome, result));
    const updated = this.host.save(record.profile);
    const earned = earnedOf(profile, updated, result.xp, record.coins);
    const leave = (then: Leave) => this.host.dismissThen(() => this.afterResult(updated, then));
    const start = startRegion(updated);
    this.host.openOverlay(
      placementResult(
        { outcome, regions: regionsOf(stages), start, earned },
        {
          onMap: leave((current) => this.host.showMap(current)),
          onArena: start ? leave((current) => this.host.showArena(current)) : undefined,
          onShop: (tab) => this.host.dismissThen(() => visitShopFromMap(this.host, updated, tab))(),
        },
      ),
    );
  }

  private afterResult(profile: Profile, then: Leave): void {
    if (!showsFingersCard(profile)) return then(profile);
    const seen = this.host.save(markStorySeen(profile, FINGERS_CARD_ID));
    const next = this.host.dismissThen(() => then(seen));
    this.host.openOverlay(fingersCard(skippedKeys(seen), { onStart: next, onClose: next }));
  }
}

function regionsOf(stages: readonly PlacementStage[]): Region[] {
  return stages.map((stage) => stage.keySet.region);
}

function attemptOf(outcome: PlacementOutcome, result: GameResult): PlacementAttempt {
  return {
    ...runTotalsOf(result),
    ...runCoinsOf(result),
    outcome,
    date: todayOf(),
  };
}

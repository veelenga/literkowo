import { levelCoins } from '../course/coins';
import { starsFor } from '../course/scoring';
import type { GameResult } from '../game/Game';
import { phraseLevel, phrasePlan } from '../game/phrasePlan';
import type { Profile } from '../profiles/Profile';
import { levelResult } from '../ui/LevelResult';
import { phraseCard } from '../ui/PhraseCard';
import { earnedOf } from './earned';
import { visitShop, type FlowHost } from './flowHost';
import { runCoinsOf } from './runTotals';

export class PhrasesFlow {
  constructor(private readonly host: FlowHost) {}

  open(profile: Profile): void {
    this.host.openOverlay(
      phraseCard({
        onStart: this.host.dismissThen(() => this.start(profile)),
        onClose: this.host.dismissThen(() => this.host.showMap(profile)),
      }),
    );
  }

  start(profile: Profile): void {
    this.host.startRun(profile, {
      level: phraseLevel(profile.wordLanguage),
      plan: phrasePlan(profile.wordLanguage),
      rotateHint: false,
      canEnd: false,
      typesSpaces: true,
      onFinished: (result) => this.finish(profile, result),
      restart: () => this.start(profile),
    });
  }

  private finish(profile: Profile, result: GameResult): void {
    const stars = starsFor(result.accuracy, result.won);
    const coins = levelCoins({ ...runCoinsOf(result), won: result.won, stars });
    this.host.openOverlay(
      levelResult(result, stars, earnedOf(profile, profile, result.xp, coins), {
        onRetry: this.host.dismissThen(() => this.start(profile)),
        onMap: this.host.dismissThen(() => this.host.showMap(profile)),
        onShop: (tab) =>
          this.host.dismissThen(() =>
            visitShop(this.host, (current) => this.host.showMap(current), tab),
          )(),
      }),
    );
  }
}

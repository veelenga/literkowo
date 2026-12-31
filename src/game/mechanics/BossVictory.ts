import * as THREE from 'three';
import '../../ui/bossVictory.css';
import { i18n } from '../../i18n/i18n';
import { prefersReducedMotion } from '../../ui/motionPreference';
import { Boss } from '../Boss';
import { HeldClaim } from '../claims/HeldClaim';
import { disposeObject } from '../disposal';
import type { Enemy } from '../Enemy';
import { BossFall } from './bossVictory/BossFall';
import { Confetti } from './bossVictory/Confetti';
import { FreedLetters, LETTER_STAGGER_SECONDS } from './bossVictory/FreedLetters';
import type { Mechanic, MechanicContext } from './Mechanic';

export const BOSS_BEATEN_CLASS = 'is-boss-beaten';
export const PARTY_SECONDS = 4.4;
export const MINI_PARTY_SECONDS = 1.8;

const LAST_HIT = 1;
const VICTORY_ACCENT = '#ffcf3f';
const ZOOM_SECONDS = 1.3;
const BREAK_SHAKE = { strength: 0.6, seconds: 0.6 };
const BREAK_IMPACT = 1;
const LETTER_CHIMES = [72, 74, 76, 79, 81, 84, 86, 88, 91];
const CHIME_DECAY = 0.5;

export class BossVictory implements Mechanic {
  private readonly root = new THREE.Group();
  private readonly hiddenKeyboard = new HeldClaim(() =>
    this.context.claimPageClass(BOSS_BEATEN_CLASS),
  );
  private readonly party: (FreedLetters | Confetti)[] = [];
  private fall: BossFall | undefined;
  private bossFell = false;
  private partyDue = false;

  constructor(private readonly context: MechanicContext) {
    context.scene.add(this.root);
  }

  update(delta: number): void {
    this.party.forEach((item) => item.update(delta));
    if (!this.fall) return;
    if (this.fall.update(delta)) this.onBreak(this.fall.center);
    if (this.fall.isOver) this.clearFall();
  }

  onWordComplete(enemy: Enemy): void {
    if (!(enemy instanceof Boss) || enemy.hitsLeft > LAST_HIT) return;
    this.clearFall();
    this.fall = new BossFall(enemy.debris(), enemy.burstPosition);
    this.root.add(this.fall.object);
    this.bossFell = true;
  }

  onPhaseChange(): void {
    this.bossFell = false;
  }

  onRunEnd(won: boolean): void {
    if (!won || !this.bossFell) return;
    const isMini = this.context.phase.miniBoss === true;
    this.partyDue = !isMini;
    this.context.holdResult(isMini ? MINI_PARTY_SECONDS : PARTY_SECONDS);
    this.context.player.cheer();
  }

  dispose(): void {
    this.hiddenKeyboard.release();
    disposeObject(this.root);
  }

  private onBreak(center: THREE.Vector3): void {
    this.context.sfx.impact(BREAK_IMPACT);
    this.context.shakeCamera(BREAK_SHAKE.strength, BREAK_SHAKE.seconds);
    if (this.partyDue) this.startParty(center);
  }

  private startParty(center: THREE.Vector3): void {
    const { context } = this;
    this.hiddenKeyboard.hold();
    this.sendEnemiesAway();
    this.freeLetters(context.level.focusKeys, center);
    this.join(new Confetti());
    context.announce(i18n.t.features.bossVictory[context.theme.id], 'victory', VICTORY_ACCENT);
    if (!prefersReducedMotion()) context.zoomToHero(ZOOM_SECONDS);
  }

  private sendEnemiesAway(): void {
    const { enemies, particles, removeEnemy } = this.context;
    for (const enemy of [...enemies]) {
      particles.burst(enemy.burstPosition, enemy.color);
      removeEnemy(enemy);
    }
  }

  private freeLetters(keys: string, center: THREE.Vector3): void {
    const chimes = LETTER_CHIMES.slice(0, keys.length);
    this.context.sfx.chimes(chimes, LETTER_STAGGER_SECONDS, CHIME_DECAY);
    this.join(new FreedLetters(keys, center));
  }

  private join(item: FreedLetters | Confetti): void {
    this.party.push(item);
    this.root.add(item.object);
  }

  private clearFall(): void {
    if (this.fall) disposeObject(this.fall.object);
    this.fall = undefined;
  }
}
